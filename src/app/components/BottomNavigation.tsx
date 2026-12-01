import { motion } from "motion/react";
import { House, ReceiptText, Target, CircleUserRound, Plus } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { Logo } from "./shared/Logo";

interface BottomNavigationProps {
  activeScreen: string;
  onNavigate: (screen: string) => void;
  /** Abre o formulário de nova transação (botão central) */
  onAdd: () => void;
}

const navItems = [
  { id: "home", icon: House, labelKey: "nav.home" },
  { id: "transactions", icon: ReceiptText, labelKey: "nav.transactions" },
  { id: "goals", icon: Target, labelKey: "nav.goals" },
  { id: "profile", icon: CircleUserRound, labelKey: "nav.profile" },
] as const;

/**
 * Celular: barra inferior com o "+" no centro.
 * Computador (≥ 1024px): barra lateral fixa com a marca, as mesmas abas e o botão de nova transação.
 */
export default function BottomNavigation({ activeScreen, onNavigate, onAdd }: BottomNavigationProps) {
  const { t } = useLanguage();

  const tab = (item: (typeof navItems)[number], layout: "bar" | "rail") => {
    const Icon = item.icon;
    const isActive = activeScreen === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={isActive ? "page" : undefined}
        className={
          layout === "bar"
            ? "relative flex flex-col items-center gap-0.5 py-1.5 min-w-[4rem]"
            : "relative flex items-center gap-3 w-full px-3 py-2.5 rounded-xl"
        }
        style={{ color: isActive ? "var(--ff-cyan)" : "var(--ff-text-muted)" }}
      >
        {isActive && layout === "rail" && (
          <motion.span
            layoutId="ff-rail-active"
            className="absolute inset-0 rounded-xl"
            style={{ background: "var(--ff-accent-surface)" }}
            transition={{ type: "spring", stiffness: 400, damping: 34 }}
          />
        )}
        <Icon className="relative w-[1.4rem] h-[1.4rem]" strokeWidth={isActive ? 2.1 : 1.75} />
        <span className={`relative ${layout === "bar" ? "text-[0.6875rem]" : "text-sm"} font-medium`}>
          {t(item.labelKey)}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* Celular e tablet */}
      <nav
        className="ff-nav fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 lg:hidden"
        aria-label={t("nav.main")}
      >
        <div className="grid grid-cols-5 items-center px-2 pt-1.5 pb-2">
          {tab(navItems[0], "bar")}
          {tab(navItems[1], "bar")}
          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={onAdd}
              className="ff-fab w-12 h-12 rounded-2xl flex items-center justify-center"
              whileTap={{ scale: 0.92 }}
              aria-label={t("transactions.add")}
            >
              <Plus className="w-6 h-6" strokeWidth={2.25} />
            </motion.button>
          </div>
          {tab(navItems[2], "bar")}
          {tab(navItems[3], "bar")}
        </div>
      </nav>

      {/* Computador */}
      <nav
        className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col gap-1 px-4 py-6 z-40"
        style={{ background: "var(--ff-bg)", borderRight: "1px solid var(--ff-border)" }}
        aria-label={t("nav.main")}
      >
        <Logo size={30} withWordmark className="px-2 mb-8" />
        {navItems.map((item) => tab(item, "rail"))}
        <button
          type="button"
          onClick={onAdd}
          className="ff-btn-primary mt-6 py-3 flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={2.25} />
          {t("transactions.add")}
        </button>
      </nav>
    </>
  );
}
