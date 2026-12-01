import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Target, Calendar, Plus, Check, XCircle, Pencil, Trash2, X, MoreHorizontal, Medal } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useFinance } from "../../context/FinanceContext";
import type { Goal } from "../../types";
import { formatCurrency, formatDate, daysUntil, formatPercent, todayLocalISO, isoToLocalDate, intlLocale } from "../../utils/format";
import { getAchievementIcon, getGoalIcon } from "../../utils/categoryIcons";
import { EmptyState, LoadingSpinner } from "./shared/UiHelpers";
import { ScreenHeader } from "./shared/ScreenHeader";
import { MoneyInput } from "./shared/MoneyInput";
import GoalFormModal from "./GoalFormModal";
import AchievementToast from "./AchievementToast";
import { checkAchievements, type Achievement } from "../../services/achievementService";

const GOAL_NAME_KEYS = ["emergencyFund", "vacationBali", "newLaptop", "investmentPortfolio"];

function getGoalDisplayName(name: string, t: (key: string) => string) {
  if (GOAL_NAME_KEYS.includes(name)) return t(`goals.${name}`);
  return name;
}

/** Ícone da meta em traço, no lugar do emoji gravado em goal.icon */
function GoalIcon({ goal, size = "md" }: { goal: Goal; size?: "md" | "lg" }) {
  const Icon = getGoalIcon(goal.category);
  return (
    <span
      className={`ff-cat-icon ${size === "lg" ? "w-11 h-11" : ""}`}
      style={{ ["--ff-cat" as string]: "var(--ff-cyan)" }}
      aria-hidden="true"
    >
      <Icon className="w-5 h-5" />
    </span>
  );
}

interface AddFundsModalProps {
  goal: Goal;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}

function AddFundsModal({ goal, onClose, onConfirm }: AddFundsModalProps) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) {
      setError(t("validation.amountInvalid"));
      return;
    }
    onConfirm(value);
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div className="absolute inset-0" style={{ backgroundColor: "var(--ff-overlay)" }} onClick={onClose} />
      <motion.div
        className="ff-sheet relative w-full max-w-md p-6 space-y-5"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 34 }}
        role="dialog"
        aria-modal="true"
        aria-label={t("goals.addFunds")}
      >
        <div className="flex items-center justify-between">
          <h3 className="ff-heading text-lg">{t("goals.addFunds")}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full ff-btn-secondary flex items-center justify-center"
            aria-label={t("common.close")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <GoalIcon goal={goal} />
          <div className="min-w-0">
            <p className="ff-text text-sm font-medium truncate">{getGoalDisplayName(goal.name, t)}</p>
            <p className="ff-text-muted text-xs ff-num">
              {formatCurrency(goal.currentAmount)} {t("goals.of")} {formatCurrency(goal.targetAmount)}
            </p>
          </div>
        </div>

        <div>
          <label className="ff-text-muted mb-2 block">{t("goals.addFundsPrompt")}</label>
          <MoneyInput
            value={amount}
            onChange={(v) => {
              setAmount(v);
              setError("");
            }}
            className="ff-input px-4 py-3 text-xl font-semibold"
            autoFocus
          />
          {error && (
            <p className="text-xs mt-1.5" style={{ color: "var(--ff-expense)" }}>
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 ff-btn-secondary py-3 text-sm">
            {t("common.cancel")}
          </button>
          <button type="button" onClick={handleConfirm} className="flex-1 ff-btn-primary py-3 text-sm">
            {t("common.save")}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function FinancialGoalsScreen() {
  const { t, locale } = useLanguage();
  const { goals, isLoading, updateGoal, deleteGoal } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [activeTab, setActiveTab] = useState<"active" | "completed" | "closed">("active");
  const [addFundsGoal, setAddFundsGoal] = useState<Goal | null>(null);
  const [menuGoalId, setMenuGoalId] = useState<string | null>(null);
  const [currentAchievement, setCurrentAchievement] = useState<Achievement | null>(null);
  const [lastAchievement, setLastAchievement] = useState<Achievement | null>(null);
  const achievementTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevGoalsRef = useRef<Goal[]>(goals);

  const showAchievementNotification = (achievement: Achievement) => {
    if (achievementTimer.current) clearTimeout(achievementTimer.current);
    setCurrentAchievement(achievement);
    setLastAchievement(achievement);
    achievementTimer.current = setTimeout(() => setCurrentAchievement(null), 4000);
  };

  const triggerAchievements = (updatedGoal?: Goal) => {
    const unlocked = checkAchievements(prevGoalsRef.current, goals, updatedGoal);
    prevGoalsRef.current = [...goals];
    if (unlocked.length > 0) showAchievementNotification(unlocked[0]);
  };

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");
  const closedGoals = goals.filter((g) => g.status === "closed");

  const displayedGoals =
    activeTab === "active" ? activeGoals : activeTab === "completed" ? completedGoals : closedGoals;

  const totalTarget = activeGoals.reduce((s, g) => s + g.targetAmount, 0);
  const totalCurrent = activeGoals.reduce((s, g) => s + Math.min(g.currentAmount, g.targetAmount), 0);
  const totalProgress = totalTarget ? (totalCurrent / totalTarget) * 100 : 0;

  const handleAddFunds = (goal: Goal, amount: number) => {
    const newCurrent = goal.currentAmount + amount;
    const status = newCurrent >= goal.targetAmount ? "completed" : goal.status;
    const updatedGoal = { ...goal, currentAmount: newCurrent, status } as Goal;
    updateGoal(goal.id, { currentAmount: newCurrent, status });
    triggerAchievements(updatedGoal);
  };

  const handleComplete = (goal: Goal) => {
    const updatedGoal = { ...goal, status: "completed", currentAmount: goal.targetAmount } as Goal;
    updateGoal(goal.id, { status: "completed", currentAmount: goal.targetAmount });
    triggerAchievements(updatedGoal);
  };

  const handleClose = (goal: Goal) => {
    updateGoal(goal.id, { status: "closed" });
  };

  const handleDelete = (goal: Goal) => {
    if (window.confirm(t("goals.confirmDelete"))) deleteGoal(goal.id);
  };

  if (isLoading) {
    return (
      <div className="ff-page">
        <LoadingSpinner label={t("common.loading")} />
      </div>
    );
  }

  const LastAchievementIcon = lastAchievement ? getAchievementIcon(lastAchievement.id) : Medal;

  return (
    <div className="ff-page">
      <AchievementToast achievement={currentAchievement} onClose={() => setCurrentAchievement(null)} />

      <div className="p-6 lg:px-10 lg:pt-10">
        <ScreenHeader
          title={t("goals.title")}
          subtitle={t("goals.subtitle")}
          action={
            <motion.button
              type="button"
              onClick={() => {
                prevGoalsRef.current = goals;
                setEditingGoal(null);
                setShowForm(true);
              }}
              className="h-10 px-3 sm:px-4 rounded-xl ff-btn-primary flex items-center gap-1.5 text-sm"
              whileTap={{ scale: 0.96 }}
              aria-label={t("goals.create")}
            >
              <Plus className="w-4 h-4" strokeWidth={2.25} />
              <span className="hidden sm:inline">{t("goals.newShort")}</span>
            </motion.button>
          }
        />

        {/* Resumo: só faz sentido quando há metas ativas */}
        {activeGoals.length > 0 && (
          <div className="ff-card-lg p-5 mb-6">
            <p className="ff-text-muted text-sm">{t("goals.totalProgress")}</p>
            <div className="flex items-baseline justify-between gap-3 mt-1 mb-3">
              <p className="ff-heading ff-num text-2xl tracking-[-0.02em] min-w-0">
                {formatCurrency(totalCurrent)}
                <span className="block ff-text-muted text-sm font-normal mt-0.5" style={{ fontFamily: "var(--ff-font)" }}>
                  {t("goals.of")} {formatCurrency(totalTarget)}
                </span>
              </p>
              <span className="ff-num text-sm font-semibold" style={{ color: "var(--ff-cyan)" }}>
                {formatPercent(totalProgress, locale)}%
              </span>
            </div>
            <div className="ff-progress">
              <span style={{ width: `${Math.min(totalProgress, 100)}%` }} />
            </div>
          </div>
        )}

        <div className="ff-segmented mb-6" role="tablist">
          {(["active", "completed", "closed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {t(`goals.tabs.${tab}`)}
            </button>
          ))}
        </div>

        {displayedGoals.length === 0 ? (
          <EmptyState title={t(`goals.empty.${activeTab}`)} description={t("goals.emptyHint")} icon={Target} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {displayedGoals.map((goal, index) => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              const remaining = goal.targetAmount - goal.currentAmount;
              const days = daysUntil(goal.deadline);
              const lastMove = goal.history[goal.history.length - 1];
              const menuOpen = menuGoalId === goal.id;

              return (
                <motion.div
                  key={goal.id}
                  className="ff-card-lg p-5 relative"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <div className="flex items-start gap-3 mb-4">
                    <GoalIcon goal={goal} size="lg" />
                    <div className="flex-1 min-w-0">
                      <h3 className="ff-text font-semibold truncate" style={{ fontFamily: "var(--ff-font)" }}>
                        {getGoalDisplayName(goal.name, t)}
                      </h3>
                      <p className="ff-text-muted text-sm ff-num">
                        <span className="ff-text font-medium whitespace-nowrap">{formatCurrency(goal.currentAmount)}</span>{" "}
                        <span className="whitespace-nowrap">
                          {t("goals.of")} {formatCurrency(goal.targetAmount)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="ff-progress mb-3">
                    <span style={{ width: `${Math.min(progress, 100)}%` }} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 ff-text-muted text-xs mb-4">
                    <span className="ff-num whitespace-nowrap">
                      <b className="font-semibold" style={{ color: "var(--ff-cyan)" }}>
                        {formatPercent(progress, locale)}%
                      </b>{" "}
                      · {t("goals.remaining", { amount: formatCurrency(Math.max(0, remaining)) })}
                    </span>
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      <Calendar className="w-3.5 h-3.5" />
                      {days > 0 || goal.deadline >= todayLocalISO()
                        ? t("goals.daysLeft", { count: days })
                        : t("goals.deadlinePassed")}
                    </span>
                  </div>

                  {lastMove && (
                    <p className="ff-text-faint text-xs mb-4 truncate">
                      {t(`goals.historyActions.${lastMove.action}`)}
                      {lastMove.amount !== undefined && ` · ${formatCurrency(lastMove.amount)}`} ·{" "}
                      {formatDate(isoToLocalDate(lastMove.date), intlLocale(locale))}
                    </p>
                  )}

                  {goal.status === "active" ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setAddFundsGoal(goal)}
                        className="flex-1 ff-btn-primary py-2.5 text-sm"
                      >
                        {t("goals.addFunds")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuGoalId(menuOpen ? null : goal.id)}
                        className="ff-btn-secondary w-11 flex items-center justify-center"
                        aria-label={t("common.moreActions")}
                        aria-expanded={menuOpen}
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDelete(goal)}
                      className="w-full ff-btn-danger py-2.5 text-sm flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t("common.delete")}
                    </button>
                  )}

                  {/* Ações secundárias */}
                  <AnimatePresence>
                    {menuOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenuGoalId(null)} />
                        <motion.div
                          className="ff-card absolute right-5 bottom-16 z-20 min-w-[12rem] p-1.5"
                          style={{ boxShadow: "var(--ff-shadow-float)" }}
                          initial={{ opacity: 0, y: 6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.14 }}
                          role="menu"
                        >
                          {[
                            {
                              label: t("common.edit"),
                              icon: Pencil,
                              onClick: () => {
                                setEditingGoal(goal);
                                setShowForm(true);
                              },
                            },
                            { label: t("goals.markComplete"), icon: Check, onClick: () => handleComplete(goal) },
                            { label: t("goals.closeGoal"), icon: XCircle, onClick: () => handleClose(goal) },
                          ].map((item) => (
                            <button
                              key={item.label}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setMenuGoalId(null);
                                item.onClick();
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm ff-text hover:bg-[var(--ff-surface-hover)]"
                            >
                              <item.icon className="w-4 h-4 ff-text-muted" />
                              {item.label}
                            </button>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Conquistas */}
        {goals.length > 0 && (
          <div className="mt-6 mb-6 ff-card-lg p-5 flex items-start gap-3">
            <span className="ff-cat-icon w-11 h-11" style={{ ["--ff-cat" as string]: "var(--ff-warning)" }}>
              <LastAchievementIcon className="w-5 h-5" />
            </span>
            <AnimatePresence mode="wait">
              <motion.div
                key={lastAchievement?.id ?? "default"}
                className="min-w-0"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                {lastAchievement ? (
                  <>
                    <p className="ff-text-muted text-xs mb-0.5">{t("goals.achievementTitle")}</p>
                    <p className="ff-text font-semibold">{t(`achievements.${lastAchievement.id}.title`)}</p>
                    <p className="ff-text-muted text-sm mt-0.5">
                      {t(`achievements.${lastAchievement.id}.description`, lastAchievement.params)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="ff-text font-semibold">{t("goals.achievementsHeading")}</p>
                    <p className="ff-text-muted text-sm mt-0.5">{t("goals.achievementBody")}</p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <GoalFormModal
            goal={editingGoal}
            onClose={() => {
              setShowForm(false);
              setEditingGoal(null);
              triggerAchievements();
            }}
          />
        )}
        {addFundsGoal && (
          <AddFundsModal
            goal={addFundsGoal}
            onClose={() => setAddFundsGoal(null)}
            onConfirm={(amount) => handleAddFunds(addFundsGoal, amount)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
