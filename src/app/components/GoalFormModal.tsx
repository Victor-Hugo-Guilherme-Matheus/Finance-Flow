import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useFinance } from "../../context/FinanceContext";
import type { Goal } from "../../types";
import { GOAL_CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from "../../utils/constants";
import { validateAmount, validateRequired } from "../../utils/validation";
import { AlertMessage, FormField, CustomSelect } from "./shared/UiHelpers";

/** Data local daqui a N dias, "AAAA-MM-DD" (toISOString usaria UTC e poderia cair no dia seguinte) */
function localDatePlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
import { MoneyInput } from "./shared/MoneyInput";

interface GoalFormModalProps {
  goal?: Goal | null;
  onClose: () => void;
}

export default function GoalFormModal({ goal, onClose }: GoalFormModalProps) {
  const { t } = useLanguage();
  const { addGoal, updateGoal } = useFinance();
  const isEditing = !!goal;

  const [name, setName] = useState(goal?.name ?? "");
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount?.toString() ?? "");
  const [currentAmount, setCurrentAmount] = useState(goal?.currentAmount?.toString() ?? "0");
  const [deadline, setDeadline] = useState(
    goal?.deadline ?? localDatePlusDays(90)
  );
  const [category, setCategory] = useState(goal?.category ?? "savings");
  const [error, setError] = useState("");

  const handleSave = () => {
    const nameError = validateRequired(name, "validation.nameRequired");
    const targetError = validateAmount(targetAmount);
    const currentVal = parseFloat(currentAmount);
    if (nameError || targetError || isNaN(currentVal) || currentVal < 0) {
      setError(t(nameError ?? targetError ?? "validation.amountInvalid"));
      return;
    }

    const data = {
      name: name.trim(),
      targetAmount: parseFloat(targetAmount),
      currentAmount: currentVal,
      deadline,
      category,
      icon: CATEGORY_ICONS[category] ?? "🎯",
      color: CATEGORY_COLORS[category] ?? "#079697",
    };

    if (isEditing && goal) {
      // Ao editar valores, a meta ativa que bateu o alvo vira concluída (e volta a ativa se baixar)
      const reached = data.currentAmount >= data.targetAmount;
      const status =
        goal.status === "closed" ? "closed" : reached ? "completed" : "active";
      updateGoal(goal.id, status === goal.status ? data : { ...data, status });
    } else {
      addGoal(data);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-6">
      <motion.div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--ff-overlay)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
      />
      <motion.div
        className="ff-sheet relative w-full max-w-md"
        role="dialog"
        aria-modal="true"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="ff-heading text-xl">
              {isEditing ? t("goals.edit") : t("goals.create")}
            </h2>
            <button type="button" onClick={onClose} className="w-9 h-9 rounded-full ff-btn-secondary flex items-center justify-center" aria-label={t("common.close")}>
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            <FormField label={t("goals.form.name")}>
              <input value={name} onChange={(e) => setName(e.target.value)} className="ff-input px-4 py-3" maxLength={100} />
            </FormField>

            <FormField label={t("goals.form.target")}>
              <MoneyInput
                value={targetAmount}
                onChange={setTargetAmount}
                className="ff-input px-4 py-3"
              />
            </FormField>

            <FormField label={t("goals.form.current")}>
              <MoneyInput
                value={currentAmount}
                onChange={setCurrentAmount}
                className="ff-input px-4 py-3"
              />
            </FormField>

            <FormField label={t("goals.form.deadline")}>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="ff-input px-4 py-3"
              />
            </FormField>

            <FormField label={t("goals.form.category")}>
              <CustomSelect
                value={category}
                onChange={setCategory}
                options={GOAL_CATEGORIES.map((cat) => ({
                  value: cat,
                  label: t(`goalCategories.${cat}`),
                }))}
              />
            </FormField>

            {error && <AlertMessage type="error" message={error} />}

            <motion.button
              type="button"
              onClick={handleSave}
              className="w-full ff-btn-primary py-3.5"
              whileTap={{ scale: 0.98 }}
            >
              {t("common.save")}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}