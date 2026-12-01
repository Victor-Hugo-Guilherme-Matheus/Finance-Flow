import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, SlidersHorizontal, ReceiptText } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useFinance } from "../../context/FinanceContext";
import type { Transaction, TransactionType } from "../../types";
import { formatCurrency, formatDayLabel, intlLocale, normalizeText } from "../../utils/format";
import { EmptyState, LoadingSpinner } from "./shared/UiHelpers";
import { ScreenHeader } from "./shared/ScreenHeader";
import { TransactionRow } from "./shared/TransactionRow";
import TransactionFormModal from "./TransactionFormModal";
import TransactionDetailModal from "./TransactionDetailModal";

type FilterType = "all" | TransactionType;

export default function TransactionsScreen() {
  const { t, locale } = useLanguage();
  const { transactions, isLoading, deleteTransaction } = useFinance();
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPeriodStart, setFilterPeriodStart] = useState("");
  const [filterPeriodEnd, setFilterPeriodEnd] = useState("");
  const [filterMinAmount, setFilterMinAmount] = useState("");
  const [filterMaxAmount, setFilterMaxAmount] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const categories = useMemo(() => {
    const keys = new Set(transactions.map((tx) => tx.category));
    return Array.from(keys);
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      // Busca sem diferenciar maiúsculas e acentos, também pelo nome da categoria no idioma atual
      const query = normalizeText(search.trim());
      const matchesSearch =
        !query ||
        [tx.name, t(`categories.${tx.category}`), tx.description, tx.notes].some(
          (field) => !!field && normalizeText(field).includes(query)
        );

      const matchesType = filterType === "all" || tx.type === filterType;
      const matchesCategory = filterCategory === "all" || tx.category === filterCategory;
      const matchesStart = !filterPeriodStart || tx.date >= filterPeriodStart;
      const matchesEnd = !filterPeriodEnd || tx.date <= filterPeriodEnd;
      const min = filterMinAmount ? parseFloat(filterMinAmount) : null;
      const max = filterMaxAmount ? parseFloat(filterMaxAmount) : null;
      const matchesMin = min === null || tx.amount >= min;
      const matchesMax = max === null || tx.amount <= max;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesStart &&
        matchesEnd &&
        matchesMin &&
        matchesMax
      );
    });
  }, [
    transactions,
    search,
    filterType,
    filterCategory,
    filterPeriodStart,
    filterPeriodEnd,
    filterMinAmount,
    filterMaxAmount,
    t,
  ]);

  const grouped = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filtered.forEach((tx) => {
      const key = tx.date;
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    });
    return Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, txs]) => ({
        date,
        txs,
        // saldo do dia (transferências não entram)
        net: txs.reduce(
          (sum, tx) =>
            tx.type === "income" ? sum + tx.amount : tx.type === "expense" ? sum - tx.amount : sum,
          0
        ),
      }));
  }, [filtered]);

  const activeFilterCount = [
    filterCategory !== "all",
    filterPeriodStart,
    filterPeriodEnd,
    filterMinAmount,
    filterMaxAmount,
  ].filter(Boolean).length;

  const listTotals = filtered.reduce(
    (acc, tx) => {
      if (tx.type === "income") acc.income += tx.amount;
      else if (tx.type === "expense") acc.expenses += tx.amount;
      return acc;
    },
    { income: 0, expenses: 0 }
  );

  const handleDelete = (id: string) => {
    if (window.confirm(t("transactions.confirmDelete"))) {
      deleteTransaction(id);
      setSelectedTx(null);
    }
  };

  if (isLoading) {
    return (
      <div className="ff-page">
        <LoadingSpinner label={t("common.loading")} />
      </div>
    );
  }

  return (
    <div className="ff-page">
      <div className="p-6 lg:px-10 lg:pt-10">
        <ScreenHeader
          title={t("nav.transactions")}
          subtitle={t("transactions.subtitle")}
        />

        {/* Busca + botão de filtros avançados */}
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[1.15rem] h-[1.15rem] ff-text-faint" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("transactions.searchPlaceholder")}
              className="ff-input pl-11 pr-3 py-2.5"
              aria-label={t("transactions.searchPlaceholder")}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            aria-label={t("transactions.filters")}
            className="relative w-12 rounded-xl ff-btn-secondary flex items-center justify-center"
            style={showFilters || activeFilterCount ? { borderColor: "var(--ff-teal)", color: "var(--ff-cyan)" } : undefined}
          >
            <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
            {activeFilterCount > 0 && (
              <span className="ff-num absolute -top-1.5 -right-1.5 text-[0.6875rem] min-w-5 h-5 px-1 rounded-full grid place-items-center ff-fab">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Tipo */}
        <div className="ff-scroll-x mb-4 py-0.5" role="toolbar" aria-label={t("transactions.filters")}>
          {(["all", "income", "expense", "transfer"] as FilterType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              aria-pressed={filterType === type}
              className="ff-chip"
            >
              {t(`transactions.type.${type}`)}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="ff-card-lg p-4 mb-4 space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ff-text-muted text-xs">{t("transactions.periodStart")}</label>
                  <input
                    type="date"
                    value={filterPeriodStart}
                    onChange={(e) => setFilterPeriodStart(e.target.value)}
                    className="ff-input px-3 py-2 text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="ff-text-muted text-xs">{t("transactions.periodEnd")}</label>
                  <input
                    type="date"
                    value={filterPeriodEnd}
                    onChange={(e) => setFilterPeriodEnd(e.target.value)}
                    className="ff-input px-3 py-2 text-sm mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="ff-text-muted text-xs">{t("transactions.category")}</label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="ff-input px-3 py-2 text-sm mt-1"
                >
                  <option value="all">{t("transactions.allCategories")}</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`categories.${cat}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="ff-text-muted text-xs">{t("transactions.minAmount")}</label>
                  <input
                    type="number"
                    value={filterMinAmount}
                    onChange={(e) => setFilterMinAmount(e.target.value)}
                    className="ff-input px-3 py-2 text-sm mt-1"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="ff-text-muted text-xs">{t("transactions.maxAmount")}</label>
                  <input
                    type="number"
                    value={filterMaxAmount}
                    onChange={(e) => setFilterMaxAmount(e.target.value)}
                    className="ff-input px-3 py-2 text-sm mt-1"
                    placeholder="9999"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFilterCategory("all");
                  setFilterPeriodStart("");
                  setFilterPeriodEnd("");
                  setFilterMinAmount("");
                  setFilterMaxAmount("");
                }}
                className="text-sm w-full py-2"
                style={{ color: "var(--ff-cyan)" }}
              >
                {t("transactions.clearFilters")}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Total do que está na lista (respeita busca e filtros) */}
        {filtered.length > 0 && (
          <div className="ff-card px-4 py-3 mb-4 grid grid-cols-2 gap-3">
            <div>
              <p className="ff-text-muted text-xs">{t("home.income")}</p>
              <p className="ff-num font-semibold text-[0.9375rem]" style={{ color: "var(--ff-success)" }}>
                +{formatCurrency(listTotals.income)}
              </p>
            </div>
            <div>
              <p className="ff-text-muted text-xs">{t("home.expenses")}</p>
              <p className="ff-num font-semibold text-[0.9375rem] ff-text">
                −{formatCurrency(listTotals.expenses)}
              </p>
            </div>
          </div>
        )}

        {/* Listagem */}
        {filtered.length === 0 ? (
          <EmptyState
            title={t("transactions.empty")}
            description={
              search.trim() || filterType !== "all" || activeFilterCount > 0
                ? t("transactions.noResultsHint")
                : t("transactions.emptyHint")
            }
            icon={ReceiptText}
          />
        ) : (
          <div className="space-y-2">
            {grouped.map(({ date, txs, net }) => (
              <section key={date} aria-label={formatDayLabel(date, t, intlLocale(locale))}>
                <div className="ff-day-header">
                  <h2 className="ff-text-muted text-sm font-medium">{formatDayLabel(date, t, intlLocale(locale))}</h2>
                  {net !== 0 && (
                    <span className="ff-num ff-text-faint text-xs">
                      {net > 0 ? "+" : "−"}
                      {formatCurrency(Math.abs(net))}
                    </span>
                  )}
                </div>
                <div className="ff-group">
                  {txs.map((tx) => (
                    <TransactionRow key={tx.id} transaction={tx} onSelect={setSelectedTx} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <TransactionFormModal
            transaction={editingTx}
            onClose={() => {
              setShowForm(false);
              setEditingTx(null);
            }}
          />
        )}
        {selectedTx && (
          <TransactionDetailModal
            transaction={selectedTx}
            onClose={() => setSelectedTx(null)}
            onEdit={() => {
              setEditingTx(selectedTx);
              setSelectedTx(null);
              setShowForm(true);
            }}
            onDelete={() => handleDelete(selectedTx.id)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
