import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { X, ShoppingCart, SlidersHorizontal } from "lucide-react";
import type { TransactionType } from "../../types";
import { useLanguage } from "../../i18n/LanguageContext";
import { useFinance } from "../../context/FinanceContext";
import { formatCurrency, todayLocalISO } from "../../utils/format";
import {
  findLastByName,
  getFrequentEntries,
  getKnownNames,
  getLastPaymentMethod,
  parseAmount,
  rememberPaymentMethod,
  type EntrySuggestion,
} from "../../utils/quickEntry";
import { getCategoryIcon } from "../../utils/categoryIcons";
import { MoneyInput } from "./shared/MoneyInput";
import { CategoryChips, categoriesFor } from "./shared/CategoryChips";
import type { TransactionDraft } from "./TransactionFormModal";

interface QuickAddSheetProps {
  onClose: () => void;
  /** Abre o formulário completo já com o que foi digitado aqui */
  onMoreDetails: (draft: TransactionDraft) => void;
  onOpenShopping: () => void;
  /** Total da lista de compras em andamento, se houver */
  shoppingTotal: number | null;
}

/**
 * Lançamento rápido: valor, categoria e pronto.
 * Nome, data e forma de pagamento já vêm preenchidos (categoria, hoje e o último pagamento usado).
 */
export default function QuickAddSheet({ onClose, onMoreDetails, onOpenShopping, shoppingTotal }: QuickAddSheetProps) {
  const { t } = useLanguage();
  const { transactions, addTransaction } = useFinance();

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(getLastPaymentMethod());
  const [errors, setErrors] = useState<{ amount?: boolean; category?: boolean }>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const frequent = useMemo(() => getFrequentEntries(transactions, 6), [transactions]);
  const knownNames = useMemo(() => getKnownNames(transactions), [transactions]);

  const applySuggestion = (s: EntrySuggestion, withAmount: boolean) => {
    setType(s.type);
    setName(s.name);
    setCategory(s.category);
    if (s.paymentMethod) setPaymentMethod(s.paymentMethod);
    if (withAmount) setAmount(String(s.amount));
    setErrors({});
  };

  const handleNameChange = (value: string) => {
    setName(value);
    const last = findLastByName(transactions, value);
    if (last) applySuggestion({ ...last, name: value }, false);
  };

  const changeType = (next: TransactionType) => {
    setType(next);
    if (category && !categoriesFor(next).includes(category)) setCategory("");
  };

  const handleSave = async () => {
    const value = parseAmount(amount);
    const nextErrors = { amount: !(value > 0), category: !category };
    setErrors(nextErrors);
    if (nextErrors.amount || nextErrors.category) return;

    setSaving(true);
    setSaveError(false);
    try {
      await addTransaction({
        name: (name.trim() || t(`categories.${category}`)).slice(0, 100),
        amount: value,
        type,
        category,
        date: todayLocalISO(),
        ...(paymentMethod && type === "expense" ? { paymentMethod } : {}),
      });
      if (type === "expense") rememberPaymentMethod(paymentMethod);
      onClose();
    } catch (err) {
      console.error("Erro ao salvar lançamento rápido:", err);
      setSaveError(true);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-6">
      <motion.div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--ff-overlay)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="ff-sheet relative w-full max-w-md p-5 space-y-5"
        role="dialog"
        aria-modal="true"
        aria-label={t("quick.title")}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      >
        <div className="flex items-center justify-between">
          <h2 className="ff-heading text-lg">{t("quick.title")}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full ff-btn-secondary flex items-center justify-center"
            aria-label={t("common.close")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lista de compras: atalho para quando são vários itens de uma vez */}
        <button
          type="button"
          onClick={onOpenShopping}
          className="w-full ff-card-interactive px-4 py-3 flex items-center gap-3 text-left"
        >
          <span className="ff-cat-icon w-9 h-9 rounded-xl">
            <ShoppingCart className="w-[1.1rem] h-[1.1rem]" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block ff-text text-sm font-medium">
              {shoppingTotal !== null ? t("quick.continueShopping") : t("quick.shopping")}
            </span>
            {shoppingTotal !== null && (
              <span className="block ff-text-muted text-xs ff-num">{formatCurrency(shoppingTotal)}</span>
            )}
          </span>
        </button>

        <div className="ff-segmented" role="tablist">
          {(["expense", "income"] as const).map((tt) => (
            <button key={tt} type="button" role="tab" aria-selected={type === tt} onClick={() => changeType(tt)}>
              {t(`quick.${tt}`)}
            </button>
          ))}
        </div>

        <div>
          <MoneyInput
            value={amount}
            onChange={(v) => {
              setAmount(v);
              setErrors((e) => ({ ...e, amount: false }));
            }}
            className={`ff-input pr-4 py-3 text-2xl font-semibold ff-num ${errors.amount ? "ff-input-error" : ""}`}
            autoFocus
            aria-label={t("transactions.form.amount")}
          />
          {errors.amount && (
            <p className="text-xs mt-1.5" style={{ color: "var(--ff-expense)" }}>
              {t("quick.invalidAmount")}
            </p>
          )}
        </div>

        {frequent.length > 0 && (
          <div>
            <p className="ff-text-muted text-xs mb-2">{t("quick.frequent")}</p>
            <div className="ff-scroll-x py-0.5">
              {frequent.map((s) => {
                const Icon = getCategoryIcon(s.category, s.type);
                return (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => applySuggestion(s, !amount)}
                    className="ff-chip flex items-center gap-1.5"
                    aria-pressed={name === s.name}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p className="ff-text-muted text-xs mb-2">{t("quick.category")}</p>
          <CategoryChips
            type={type}
            value={category}
            onChange={(c) => {
              setCategory(c);
              setErrors((e) => ({ ...e, category: false }));
            }}
            hasError={errors.category}
          />
          {errors.category && (
            <p className="text-xs mt-2" style={{ color: "var(--ff-expense)" }}>
              {t("quick.chooseCategory")}
            </p>
          )}
        </div>

        <div>
          <input
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder={t("quick.namePlaceholder")}
            className="ff-input px-4 py-2.5"
            list="ff-quick-names"
            autoComplete="off"
            maxLength={100}
          />
          <datalist id="ff-quick-names">
            {knownNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </div>

        {saveError && (
          <p className="text-sm" style={{ color: "var(--ff-expense)" }} role="alert">
            {t("common.saveError")}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() =>
              onMoreDetails({ name, amount, type, category, paymentMethod: paymentMethod || undefined })
            }
            className="ff-btn-secondary px-4 py-3 text-sm flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {t("quick.more")}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 ff-btn-primary py-3 disabled:opacity-60"
          >
            {t("quick.save")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
