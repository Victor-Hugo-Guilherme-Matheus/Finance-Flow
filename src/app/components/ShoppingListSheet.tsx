import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useFinance } from "../../context/FinanceContext";
import { formatCurrency, todayLocalISO } from "../../utils/format";
import { getLastPaymentMethod, parseAmount, rememberPaymentMethod } from "../../utils/quickEntry";
import {
  loadShoppingDraft,
  saveShoppingDraft,
  shoppingTotal,
  type ShoppingDraft,
} from "../../utils/shoppingDraft";
import { MoneyInput } from "./shared/MoneyInput";
import { CategoryChips } from "./shared/CategoryChips";

const PAYMENT_METHODS = ["creditCard", "debitCard", "cash", "digitalWallet"];
const NOTES_LIMIT = 1000; // limite do campo "observações" nas regras do Firestore

interface ShoppingListSheetProps {
  onClose: () => void;
}

/** Monta as observações da transação com os itens da compra, dentro do limite do banco */
function itemsToNotes(draft: ShoppingDraft, header: string): string {
  const lines = [...draft.items]
    .reverse()
    .map((i) => `- ${i.name || "Item"}: ${formatCurrency(i.amount)}`);
  let notes = header;
  for (const line of lines) {
    if ((notes + "\n" + line).length > NOTES_LIMIT - 4) {
      notes += "\n...";
      break;
    }
    notes += "\n" + line;
  }
  return notes;
}

/**
 * Lista de compras: digita o valor de cada item e vê o total na hora.
 * Tudo fica salvo no aparelho (até sem internet) e vira uma única despesa ao finalizar.
 */
export default function ShoppingListSheet({ onClose }: ShoppingListSheetProps) {
  const { t } = useLanguage();
  const { addTransaction } = useFinance();
  const amountRef = useRef<HTMLInputElement>(null);

  const [draft, setDraft] = useState<ShoppingDraft>(
    () =>
      loadShoppingDraft() ?? {
        store: t("shopping.defaultStore"),
        category: "food",
        paymentMethod: getLastPaymentMethod(),
        items: [],
      }
  );
  const [amount, setAmount] = useState("");
  const [itemName, setItemName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  // Guarda a cada mudança: fechar o app no meio da compra não perde nada
  useEffect(() => {
    saveShoppingDraft(draft);
  }, [draft]);

  const total = shoppingTotal(draft.items);
  const count = draft.items.length;

  const addItem = () => {
    const value = parseAmount(amount);
    if (!(value > 0)) {
      amountRef.current?.focus();
      return;
    }
    setDraft((d) => ({
      ...d,
      items: [{ id: `${Date.now()}`, name: itemName.trim().slice(0, 60), amount: value }, ...d.items],
    }));
    setAmount("");
    setItemName("");
    amountRef.current?.focus();
  };

  const removeItem = (id: string) => setDraft((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }));

  const discard = () => {
    if (count > 0 && !window.confirm(t("shopping.confirmDiscard"))) return;
    saveShoppingDraft(null);
    onClose();
  };

  const finish = async () => {
    if (count === 0) return;
    setSaving(true);
    setSaveError(false);
    try {
      await addTransaction({
        name: (draft.store.trim() || t("shopping.defaultStore")).slice(0, 100),
        amount: total,
        type: "expense",
        category: draft.category || "food",
        date: todayLocalISO(),
        ...(draft.paymentMethod ? { paymentMethod: draft.paymentMethod } : {}),
        notes: itemsToNotes(draft, count === 1 ? t("shopping.oneItem") : t("shopping.items", { count })),
      });
      rememberPaymentMethod(draft.paymentMethod);
      saveShoppingDraft(null);
      onClose();
    } catch (err) {
      console.error("Erro ao finalizar compra:", err);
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
        className="ff-sheet relative w-full max-w-md flex flex-col"
        style={{ height: "92dvh", padding: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={t("shopping.title")}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      >
        {/* Cabeçalho com o total sempre à vista */}
        <div className="px-5 pt-5 pb-4" style={{ borderBottom: "1px solid var(--ff-border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="ff-heading text-lg flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" style={{ color: "var(--ff-cyan)" }} />
              {t("shopping.title")}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full ff-btn-secondary flex items-center justify-center"
              aria-label={t("common.close")}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="ff-text-muted text-xs">{t("shopping.total")}</p>
              <p className="ff-heading ff-num text-[2rem] leading-tight tracking-[-0.02em]" aria-live="polite">
                {formatCurrency(total)}
              </p>
            </div>
            <span className="ff-text-muted text-sm mb-1.5">
              {count === 1 ? t("shopping.oneItem") : t("shopping.items", { count })}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Adicionar item: valor primeiro, nome opcional; Enter também adiciona */}
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              addItem();
            }}
          >
            <div className="flex gap-2">
              <div className="flex-1">
                <MoneyInput
                  ref={amountRef}
                  value={amount}
                  onChange={setAmount}
                  className="ff-input pr-3 py-2.5 text-lg font-semibold ff-num"
                  autoFocus
                  aria-label={t("transactions.form.amount")}
                />
              </div>
              <button type="submit" className="ff-btn-primary px-4 flex items-center gap-1.5 text-sm">
                <Plus className="w-4 h-4" strokeWidth={2.25} />
                {t("shopping.add")}
              </button>
            </div>
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={t("shopping.itemName")}
              className="ff-input px-4 py-2.5 text-sm"
              maxLength={60}
              enterKeyHint="done"
            />
          </form>

          {count === 0 ? (
            <p className="ff-text-muted text-sm text-center px-4 py-6">{t("shopping.empty")}</p>
          ) : (
            <ul className="ff-group">
              <AnimatePresence initial={false}>
                {draft.items.map((item, i) => (
                  <motion.li
                    key={item.id}
                    className="ff-row"
                    style={{ padding: "0.625rem 0.5rem 0.625rem 1rem" }}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <span className="ff-text-faint text-xs ff-num w-5">{count - i}</span>
                    <span className={`flex-1 min-w-0 text-sm truncate ${item.name ? "ff-text" : "ff-text-faint"}`}>{item.name || "Item"}</span>
                    <span className="ff-num ff-text font-medium text-sm">{formatCurrency(item.amount)}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center ff-text-faint hover:bg-[var(--ff-surface-hover)]"
                      aria-label={t("shopping.remove")}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          <div>
            <label className="ff-text-muted text-xs mb-1.5 block" htmlFor="ff-shopping-store">
              {t("shopping.storeName")}
            </label>
            <input
              id="ff-shopping-store"
              value={draft.store}
              onChange={(e) => setDraft((d) => ({ ...d, store: e.target.value }))}
              className="ff-input px-4 py-2.5 text-sm"
              maxLength={100}
            />
          </div>

          <div>
            <p className="ff-text-muted text-xs mb-2">{t("quick.category")}</p>
            <CategoryChips
              type="expense"
              value={draft.category}
              onChange={(category) => setDraft((d) => ({ ...d, category }))}
            />
          </div>

          <div>
            <p className="ff-text-muted text-xs mb-2">{t("shopping.payment")}</p>
            <div className="ff-scroll-x py-0.5">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className="ff-chip"
                  aria-pressed={draft.paymentMethod === m}
                  onClick={() => setDraft((d) => ({ ...d, paymentMethod: d.paymentMethod === m ? "" : m }))}
                >
                  {t(`payment.${m}`)}
                </button>
              ))}
            </div>
          </div>

          {saveError && (
            <p className="text-sm" style={{ color: "var(--ff-expense)" }} role="alert">
              {t("common.saveError")}
            </p>
          )}
          <p className="ff-text-faint text-xs">{t("shopping.keptHint")}</p>
        </div>

        <div
          className="px-5 pt-3 flex gap-3"
          style={{
            borderTop: "1px solid var(--ff-border)",
            paddingBottom: "calc(1rem + env(safe-area-inset-bottom, 0px))",
          }}
        >
          <button
            type="button"
            onClick={discard}
            className="ff-btn-danger px-4 py-3 flex items-center justify-center"
            aria-label={t("shopping.discard")}
            title={t("shopping.discard")}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={finish}
            disabled={count === 0 || saving}
            className="flex-1 ff-btn-primary py-3 disabled:opacity-50"
          >
            {t("shopping.finish")} · {formatCurrency(total)}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
