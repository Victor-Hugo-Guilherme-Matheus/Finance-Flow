import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatCurrency, formatPercent } from "../../utils/format";
import { useLanguage } from "../../i18n/LanguageContext";

interface BalanceHeroProps {
  balance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  incomeChangePercent: number;
  expenseChangePercent: number;
}

/** Separa "R$", parte inteira e centavos para dar hierarquia ao número */
function splitCurrency(value: number) {
  const parts = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).formatToParts(
    value
  );
  const symbol = parts.find((p) => p.type === "currency")?.value ?? "R$";
  const sign = parts.find((p) => p.type === "minusSign")?.value ?? "";
  const integer = parts
    .filter((p) => p.type === "integer" || p.type === "group")
    .map((p) => p.value)
    .join("");
  const fraction = parts.find((p) => p.type === "fraction")?.value ?? "00";
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? ",";
  return { symbol, sign: sign ? "−" : "", integer, cents: `${decimal}${fraction}` };
}

/** Variação em relação ao mês anterior; some quando não há mês anterior para comparar */
function Change({ value, goodWhenUp }: { value: number; goodWhenUp: boolean }) {
  const { t, locale } = useLanguage();
  if (!value) return null;
  const good = (value > 0) === goodWhenUp;
  return (
    <span
      className="ff-num text-xs font-medium block mt-0.5"
      style={{ color: good ? "var(--ff-success)" : "var(--ff-expense)" }}
      title={t("home.fromLastMonth")}
    >
      {value > 0 ? "+" : "−"}
      {formatPercent(Math.abs(value), locale)}% <span className="ff-text-faint font-normal hidden sm:inline">{t("home.vsLastMonth")}</span>
    </span>
  );
}

/**
 * Saldo em destaque direto sobre o fundo, com as entradas e saídas do mês logo abaixo.
 * Sem cartão colorido nem gráfico decorativo: o número é o centro da tela.
 */
export default function BalanceHero({
  balance,
  monthlyIncome,
  monthlyExpenses,
  incomeChangePercent,
  expenseChangePercent,
}: BalanceHeroProps) {
  const { t } = useLanguage();
  const { symbol, sign, integer, cents } = splitCurrency(balance);

  const cells = [
    {
      label: t("home.income"),
      value: monthlyIncome,
      change: incomeChangePercent,
      goodWhenUp: true,
      icon: ArrowDownLeft,
      color: "var(--ff-success)",
    },
    {
      label: t("home.expenses"),
      value: monthlyExpenses,
      change: expenseChangePercent,
      goodWhenUp: false,
      icon: ArrowUpRight,
      color: "var(--ff-expense)",
    },
  ];

  return (
    <section className="ff-hero mb-7" aria-label={t("home.totalBalance")}>
      <div className="ff-hero-content">
        <p className="ff-text-muted text-sm">{t("home.totalBalance")}</p>
        <p className="ff-num mt-1 flex items-baseline gap-1.5" style={{ fontFamily: "var(--ff-font-display)" }}>
          <span className="text-xl font-semibold ff-text-muted">
            {sign}
            {symbol}
          </span>
          <span className="text-[2.75rem] leading-none font-bold tracking-[-0.035em] ff-text">{integer}</span>
          <span className="text-xl font-semibold ff-text-muted">{cents}</span>
        </p>
      </div>

      <p className="ff-text-muted text-xs mt-5 mb-2">{t("home.thisMonth")}</p>
      <div className="grid grid-cols-2 gap-3">
        {cells.map(({ label, value, change, goodWhenUp, icon: Icon, color }) => (
          <div key={label} className="ff-card p-3.5">
            <span className="flex items-center gap-1.5 ff-text-muted text-xs">
              <Icon className="w-3.5 h-3.5" style={{ color }} strokeWidth={2.25} aria-hidden="true" />
              {label}
            </span>
            <p className="ff-num ff-text font-semibold text-[1.0625rem] mt-1 tracking-[-0.01em] truncate">
              {formatCurrency(value)}
            </p>
            <Change value={change} goodWhenUp={goodWhenUp} />
          </div>
        ))}
      </div>
    </section>
  );
}
