import type { TransactionType } from "../../../types";
import { getCategoryColor, getCategoryIcon } from "../../../utils/categoryIcons";
import { useLanguage } from "../../../i18n/LanguageContext";

const EXPENSE_CATEGORIES = ["food", "transport", "shopping", "bills", "entertainment", "health", "other"];
const INCOME_CATEGORIES = ["income", "savings", "other"];

export function categoriesFor(type: TransactionType): string[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

interface CategoryChipsProps {
  type: TransactionType;
  value: string;
  onChange: (category: string) => void;
  hasError?: boolean;
}

/** Categorias em botões com ícone: um toque escolhe, sem abrir lista */
export function CategoryChips({ type, value, onChange, hasError }: CategoryChipsProps) {
  const { t } = useLanguage();
  return (
    <div
      className="ff-scroll-x py-0.5"
      role="radiogroup"
      aria-label={t("quick.category")}
      style={hasError ? { outline: "1px solid var(--ff-expense)", outlineOffset: 4, borderRadius: 12 } : undefined}
    >
      {categoriesFor(type).map((cat) => {
        const Icon = getCategoryIcon(cat);
        const active = value === cat;
        return (
          <button
            key={cat}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(cat)}
            className="flex flex-col items-center gap-1.5 w-[4.75rem] px-1 py-2 rounded-xl border transition-colors"
            style={{
              borderColor: active ? "var(--ff-teal)" : "var(--ff-border)",
              background: active ? "var(--ff-accent-surface)" : "transparent",
            }}
          >
            <span className="ff-cat-icon w-9 h-9 rounded-xl" style={{ ["--ff-cat" as string]: getCategoryColor(cat) }}>
              <Icon className="w-[1.1rem] h-[1.1rem]" />
            </span>
            <span className={`text-[0.6875rem] leading-tight text-center ${active ? "ff-text font-medium" : "ff-text-muted"}`}>
              {t(`categories.${cat}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
