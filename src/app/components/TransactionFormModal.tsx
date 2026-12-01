import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useFinance } from "../../context/FinanceContext";
import type { Transaction, TransactionType } from "../../types";
import { AlertMessage, FormField, CustomSelect } from "./shared/UiHelpers";
import { MoneyInput } from "./shared/MoneyInput";
import { todayLocalISO } from "../../utils/format";
import { findLastByName, getKnownNames, getLastPaymentMethod, rememberPaymentMethod } from "../../utils/quickEntry";

const CATEGORIES = ["food", "transport", "shopping", "bills", "entertainment", "health", "income", "savings", "other"];
const PAYMENT_METHODS = ["creditCard", "debitCard", "cash", "digitalWallet"];

/** Dados para já abrir o formulário preenchido (vindo do lançamento rápido) */
export interface TransactionDraft {
  name?: string;
  amount?: string;
  type?: TransactionType;
  category?: string;
  paymentMethod?: string;
}

interface TransactionFormModalProps {
  transaction?: Transaction | null;
  defaultType?: TransactionType;
  initialData?: TransactionDraft;
  onClose: () => void;
}

export default function TransactionFormModal({
  transaction,
  defaultType = "expense",
  initialData,
  onClose,
}: TransactionFormModalProps) {
  const { t } = useLanguage();
  const { addTransaction, updateTransaction, transactions } = useFinance();
  const isEditing = !!transaction;

  const [name, setName] = useState(transaction?.name ?? initialData?.name ?? "");
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [amount, setAmount] = useState(transaction?.amount?.toString() ?? initialData?.amount ?? "");
  const [type, setType] = useState<TransactionType>(transaction?.type ?? initialData?.type ?? defaultType);
  const [category, setCategory] = useState(transaction?.category ?? initialData?.category ?? "");
  const [date, setDate] = useState(
    transaction?.date ?? todayLocalISO()
  );
  const [paymentMethod, setPaymentMethod] = useState(
    transaction ? transaction.paymentMethod ?? "" : initialData?.paymentMethod ?? getLastPaymentMethod()
  );
  const [notes, setNotes] = useState(transaction?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const knownNames = getKnownNames(transactions);

  /** Nome que já existe no histórico: completa categoria e pagamento que ainda estiverem vazios */
  const applyHistory = (value: string) => {
    if (isEditing) return;
    const last = findLastByName(transactions, value);
    if (!last) return;
    if (!category) setCategory(last.category);
    if (!paymentMethod && last.paymentMethod) setPaymentMethod(last.paymentMethod);
    if (type !== last.type) setType(last.type);
  };

  const categoryOptions = CATEGORIES.map((cat) => ({
    value: cat,
    label: t(`categories.${cat}`),
  }));

  const paymentOptions = PAYMENT_METHODS.map((m) => ({
    value: m,
    label: t(`payment.${m}`),
  }));

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = t("validation.nameRequired");
    if (!amount || parseFloat(amount) <= 0) newErrors.amount = t("validation.amountInvalid");
    if (!category) newErrors.category = t("validation.categoryRequired");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const data = {
      name: name.trim(),
      description: description.trim() || undefined,
      amount: parseFloat(amount),
      type,
      category,
      date,
      paymentMethod: paymentMethod || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      if (isEditing && transaction) {
        await updateTransaction(transaction.id, data);
      } else {
        await addTransaction(data);
        rememberPaymentMethod(data.paymentMethod);
      }
      onClose();
    } catch (err) {
      console.error("Erro ao salvar transação:", err);
      setErrors({ name: t("common.saveError") });
    }
  };

  const inputClass = (field: string) =>
    `ff-input px-4 py-3 ${errors[field] ? "ff-input-error" : ""}`;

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
              {isEditing ? t("transactions.edit") : t("transactions.add")}
            </h2>
            <button type="button" onClick={onClose} className="w-9 h-9 rounded-full ff-btn-secondary flex items-center justify-center" aria-label={t("common.close")}>
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            <FormField label={t("transactions.form.type")}>
              <div className="ff-segmented">
                {(["income", "expense", "transfer"] as TransactionType[]).map((tType) => (
                  <button
                    key={tType}
                    type="button"
                    onClick={() => setType(tType)}
                    aria-pressed={type === tType}
                  >
                    {t(`transactions.type.${tType}`)}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label={<span>{t("transactions.form.name")} <span style={{ color: "var(--ff-expense)" }}>*</span></span>}>
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); applyHistory(e.target.value); }}
                maxLength={100}
                list="ff-known-names"
                autoComplete="off"
                className={inputClass("name")}
                placeholder={t("transactions.form.namePlaceholder")}
              />
              <datalist id="ff-known-names">
                {knownNames.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
              {errors.name && <p className="text-xs mt-1.5" style={{ color: "var(--ff-expense)" }}>{errors.name}</p>}
            </FormField>

            <FormField label={<span>{t("transactions.form.amount")} <span style={{ color: "var(--ff-expense)" }}>*</span></span>}>
              <MoneyInput
                value={amount}
                onChange={(v) => { setAmount(v); setErrors((p) => ({ ...p, amount: "" })); }}
                className={inputClass("amount")}
              />
              {errors.amount && <p className="text-xs mt-1.5" style={{ color: "var(--ff-expense)" }}>{errors.amount}</p>}
            </FormField>

            <FormField label={<span>{t("transactions.form.category")} <span style={{ color: "var(--ff-expense)" }}>*</span></span>}>
              <CustomSelect
                value={category}
                onChange={(v) => { setCategory(v); setErrors((p) => ({ ...p, category: "" })); }}
                options={categoryOptions}
                placeholder={t("transactions.form.selectCategory")}
                hasError={!!errors.category}
              />
              {errors.category && <p className="text-xs mt-1.5" style={{ color: "var(--ff-expense)" }}>{errors.category}</p>}
            </FormField>

            <FormField label={t("transactions.form.date")}>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="ff-input px-4 py-3"
              />
            </FormField>

            <FormField label={`${t("transactions.form.description")} (${t("common.optional")})`}>
              <input
                value={description}
                maxLength={300}
                onChange={(e) => setDescription(e.target.value)}
                className="ff-input px-4 py-3"
              />
            </FormField>

            <FormField label={`${t("addExpense.paymentMethod")} (${t("common.optional")})`}>
              <CustomSelect
                value={paymentMethod}
                onChange={setPaymentMethod}
                options={paymentOptions}
                placeholder={t("transactions.form.optional")}
              />
            </FormField>

            <FormField label={`${t("transactions.form.notes")} (${t("common.optional")})`}>
              <textarea
                value={notes}
                maxLength={1000}
                onChange={(e) => setNotes(e.target.value)}
                className="ff-input px-4 py-3 min-h-[80px] resize-none"
                rows={3}
              />
            </FormField>

            <motion.button
              type="button"
              onClick={handleSave}
              className="w-full ff-btn-primary py-3.5"
              whileTap={{ scale: 0.98 }}
            >
              {t("addExpense.save")}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}