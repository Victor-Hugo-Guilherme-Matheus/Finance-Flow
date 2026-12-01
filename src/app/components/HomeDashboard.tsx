import { useState } from "react";
import { Target, ArrowUpRight, ChartLine, ChartPie, ReceiptText } from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useLanguage } from "../../i18n/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { useFinance } from "../../context/FinanceContext";
import { formatCurrency, formatRelativeDate, intlLocale } from "../../utils/format";
import { getCategoryColor, getCategoryIcon } from "../../utils/categoryIcons";
import { LoadingSpinner, EmptyState } from "./shared/UiHelpers";
import { ScreenHeader } from "./shared/ScreenHeader";
import { TransactionRow } from "./shared/TransactionRow";
import BalanceHero from "./BalanceHero";

const GOAL_NAME_KEYS = ["emergencyFund", "vacationBali", "newLaptop", "investmentPortfolio"];
const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function getGoalDisplayName(name: string, t: (key: string) => string) {
  if (GOAL_NAME_KEYS.includes(name)) return t(`goals.${name}`);
  return name;
}

/** Tooltip dos gráficos no estilo do app (o padrão do Recharts é branco) */
const tooltipProps = {
  cursor: { stroke: "var(--ff-border-strong)", fill: "var(--ff-surface-2)" },
  contentStyle: {
    background: "var(--ff-surface)",
    border: "1px solid var(--ff-border-strong)",
    borderRadius: 12,
    color: "var(--ff-text)",
    fontSize: 12,
    fontVariantNumeric: "tabular-nums",
    boxShadow: "var(--ff-shadow-float)",
  },
  labelStyle: { color: "var(--ff-text-muted)", marginBottom: 4 },
  formatter: (v: number) => formatCurrency(v),
};

const axisProps = {
  stroke: "var(--ff-chart-axis)",
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 11, fill: "var(--ff-text-muted)" },
  dy: 6,
};

type ChartTab = "result" | "inOut" | "categories";

interface HomeDashboardProps {
  onSeeAllTransactions?: () => void;
}

export default function HomeDashboard({ onSeeAllTransactions }: HomeDashboardProps) {
  const { t, locale } = useLanguage();
  const { user } = useAuth();
  const { transactions, dashboardStats, categoryBreakdown, monthlyComparison, highlights, isLoading } =
    useFinance();
  const [chartTab, setChartTab] = useState<ChartTab>("result");

  const recentTransactions = transactions.slice(0, 5);
  const firstName = (user?.fullName ?? "").split(" ")[0];

  const monthLabel = (monthKey: string) => {
    const [, month] = monthKey.split("-");
    return t(`months.${MONTH_KEYS[parseInt(month, 10) - 1] ?? "jan"}`);
  };

  // Resultado de cada mês (receitas − despesas)
  const lineData = monthlyComparison.map((m) => ({
    month: monthLabel(m.monthKey),
    net: m.income - m.expenses,
  }));

  const barData = monthlyComparison.map((m) => ({
    month: monthLabel(m.monthKey),
    income: m.income,
    expenses: m.expenses,
  }));

  const pieData = categoryBreakdown.map((cat) => ({
    name: t(`categories.${cat.key}`),
    value: cat.amount,
    color: cat.color,
  }));
  const pieTotal = pieData.reduce((s, d) => s + d.value, 0);

  if (isLoading) {
    return (
      <div className="ff-page">
        <LoadingSpinner label={t("common.loading")} />
      </div>
    );
  }

  const hasData = transactions.length > 0;
  const tabs: { id: ChartTab; label: string }[] = [
    { id: "result", label: t("home.monthResult") },
    { id: "inOut", label: t("home.inOut") },
    { id: "categories", label: t("home.categoriesTab") },
  ];
  const TopCategoryIcon = highlights.topCategory ? getCategoryIcon(highlights.topCategory) : null;

  return (
    <div className="ff-page">
      <div className="p-6 lg:px-10 lg:pt-10">
        <ScreenHeader
          overline={t("home.welcomeBack")}
          title={firstName || user?.fullName || ""}
          action={
            <div className="w-11 h-11 rounded-full ff-avatar flex items-center justify-center font-semibold text-sm overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                user?.avatarInitials ?? "?"
              )}
            </div>
          }
        />

        <BalanceHero
          balance={dashboardStats.totalBalance}
          monthlyIncome={dashboardStats.monthlyIncome}
          monthlyExpenses={dashboardStats.monthlyExpenses}
          incomeChangePercent={dashboardStats.incomeChangePercent}
          expenseChangePercent={dashboardStats.expenseChangePercent}
        />

        {!hasData ? (
          // Conta nova: uma orientação no lugar de gráficos zerados
          <EmptyState title={t("home.startTitle")} description={t("home.startHint")} icon={ReceiptText} />
        ) : (
          <div className="lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-6 lg:items-start">
            <div>
              {/* Gráficos: um cartão só, com abas */}
              <section className="ff-card-lg p-4 mb-6">
                <h2 className="ff-section-title mb-3">{t("home.chartsTitle")}</h2>
                <div className="ff-segmented mb-4" role="tablist">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={chartTab === tab.id}
                      onClick={() => setChartTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {chartTab === "result" && (
                  <div className="h-44 -mx-1">
                    {lineData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={lineData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                          <defs>
                            <linearGradient id="ff-area" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--ff-chart-main)" stopOpacity={0.18} />
                              <stop offset="100%" stopColor="var(--ff-chart-main)" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid vertical={false} stroke="var(--ff-chart-grid)" />
                          <XAxis dataKey="month" {...axisProps} />
                          <Tooltip {...tooltipProps} />
                          <Area
                            type="monotone"
                            dataKey="net"
                            stroke="var(--ff-chart-main)"
                            strokeWidth={2}
                            fill="url(#ff-area)"
                            dot={false}
                            activeDot={{ r: 4, strokeWidth: 0, fill: "var(--ff-chart-main)" }}
                            name={t("home.monthResult")}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState title={t("common.noData")} icon={ChartLine} bare />
                    )}
                  </div>
                )}

                {chartTab === "inOut" && (
                  <>
                    <div className="flex items-center gap-4 text-xs ff-text-muted mb-1">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ background: "var(--ff-chart-income)" }} />
                        {t("home.income")}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ background: "var(--ff-chart-expense)" }} />
                        {t("home.expenses")}
                      </span>
                    </div>
                    <div className="h-40 -mx-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData} barGap={3} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                          <CartesianGrid vertical={false} stroke="var(--ff-chart-grid)" />
                          <XAxis dataKey="month" {...axisProps} />
                          <Tooltip {...tooltipProps} />
                          <Bar
                            dataKey="income"
                            fill="var(--ff-chart-income)"
                            name={t("home.income")}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={12}
                          />
                          <Bar
                            dataKey="expenses"
                            fill="var(--ff-chart-expense)"
                            name={t("home.expenses")}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={12}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}

                {chartTab === "categories" &&
                  (pieData.length > 0 ? (
                    <div className="flex items-center gap-5">
                      <div className="relative w-32 h-32 flex-shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius="72%"
                              outerRadius="100%"
                              paddingAngle={2}
                              cornerRadius={3}
                              stroke="none"
                            >
                              {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="ff-text-muted text-[0.6875rem]">{t("home.expenses")}</span>
                          <span className="ff-text ff-num font-semibold text-xs">{formatCurrency(pieTotal)}</span>
                        </div>
                      </div>
                      <ul className="flex-1 min-w-0 space-y-2.5">
                        {categoryBreakdown.slice(0, 5).map((cat) => (
                          <li key={cat.key}>
                            <div className="flex items-center justify-between text-xs gap-2">
                              <span className="flex items-center gap-1.5 ff-text truncate">
                                <span
                                  className="w-2 h-2 rounded-full flex-shrink-0"
                                  style={{ background: cat.color }}
                                />
                                {t(`categories.${cat.key}`)}
                              </span>
                              <span className="ff-num ff-text-muted">{cat.percent}%</span>
                            </div>
                            <div className="ff-progress mt-1" style={{ height: "0.25rem" }}>
                              <span style={{ width: `${cat.percent}%`, background: cat.color }} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <EmptyState title={t("common.noData")} icon={ChartPie} bare />
                  ))}
              </section>

              {/* Destaques do mês, num único grupo */}
              {(highlights.biggestExpense || highlights.topCategory || highlights.closestGoal) && (
                <div className="ff-group mb-6">
                  {highlights.biggestExpense && (
                    <div className="ff-row">
                      <span className="ff-cat-icon" style={{ ["--ff-cat" as string]: "var(--ff-expense)" }}>
                        <ArrowUpRight className="w-[1.15rem] h-[1.15rem]" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block ff-text-muted text-xs">{t("home.biggestExpense")}</span>
                        <span className="block ff-text font-medium truncate">
                          {highlights.biggestExpense.name}
                        </span>
                      </span>
                      <span className="ff-num font-semibold ff-text">
                        −{formatCurrency(highlights.biggestExpense.amount)}
                      </span>
                    </div>
                  )}
                  {highlights.topCategory && TopCategoryIcon && (
                    <div className="ff-row">
                      <span
                        className="ff-cat-icon"
                        style={{ ["--ff-cat" as string]: getCategoryColor(highlights.topCategory) }}
                      >
                        <TopCategoryIcon className="w-[1.15rem] h-[1.15rem]" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block ff-text-muted text-xs">{t("home.topCategory")}</span>
                        <span className="block ff-text font-medium">
                          {t(`categories.${highlights.topCategory}`)}
                        </span>
                      </span>
                    </div>
                  )}
                  {highlights.closestGoal && (
                    <div className="ff-row">
                      <span className="ff-cat-icon" style={{ ["--ff-cat" as string]: "var(--ff-blue)" }}>
                        <Target className="w-[1.15rem] h-[1.15rem]" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block ff-text-muted text-xs">{t("home.closestGoal")}</span>
                        <span className="block ff-text font-medium truncate">
                          {getGoalDisplayName(highlights.closestGoal.goal.name, t)}
                        </span>
                        <span className="ff-progress block mt-2" style={{ height: "0.25rem" }}>
                          <span style={{ width: `${Math.min(100, highlights.closestGoal.progress * 100)}%` }} />
                        </span>
                      </span>
                      <span className="ff-num font-semibold" style={{ color: "var(--ff-cyan)" }}>
                        {(highlights.closestGoal.progress * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Transações recentes */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="ff-section-title">{t("home.recentTransactions")}</h2>
                {onSeeAllTransactions && (
                  <button
                    type="button"
                    onClick={onSeeAllTransactions}
                    className="text-sm font-medium"
                    style={{ color: "var(--ff-cyan)" }}
                  >
                    {t("home.seeAll")}
                  </button>
                )}
              </div>
              <div className="ff-group">
                {recentTransactions.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    meta={formatRelativeDate(transaction.date, t, intlLocale(locale))}
                  />
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
