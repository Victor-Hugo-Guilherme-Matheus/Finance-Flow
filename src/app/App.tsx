import { useState, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import SplashScreen from "./components/SplashScreen";
import AuthScreen from "./components/AuthScreen";
import HomeDashboard from "./components/HomeDashboard";
import TransactionsScreen from "./components/TransactionsScreen";
import TransactionFormModal, { type TransactionDraft } from "./components/TransactionFormModal";
import QuickAddSheet from "./components/QuickAddSheet";
import ShoppingListSheet from "./components/ShoppingListSheet";
import { ShoppingCart } from "lucide-react";
import { useShoppingDraftTotal } from "../utils/shoppingDraft";
import { formatCurrency } from "../utils/format";
import { useLanguage } from "../i18n/LanguageContext";
import FinancialGoalsScreen from "./components/FinancialGoalsScreen";
import ProfileScreen from "./components/ProfileScreen";
import BottomNavigation from "./components/BottomNavigation";
import { useAuth } from "../context/AuthContext";

function AppContent() {
  const { user, logout, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<"splash" | "auth" | "app">("splash");
  const [activeScreen, setActiveScreen] = useState("home");
  // "+" abre o lançamento rápido; dele saem o formulário completo e a lista de compras
  const [sheet, setSheet] = useState<"quick" | "full" | "shopping" | null>(null);
  const [fullDraft, setFullDraft] = useState<TransactionDraft | undefined>(undefined);
  const shoppingTotal = useShoppingDraftTotal();
  const { t } = useLanguage();

  // A abertura fica só o tempo do símbolo se desenhar (~0,9 s) ou até a sessão carregar
  const [splashDone, setSplashDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (currentView === "splash" && splashDone && !isLoading) {
      setCurrentView(user ? "app" : "auth");
    }
  }, [currentView, splashDone, isLoading, user]);

  useEffect(() => {
    if (!isLoading && user && currentView === "auth") {
      setCurrentView("app");
    }
  }, [user, isLoading, currentView]);

  const handleAuthenticated = () => {
    setCurrentView("app");
  };

  const handleLogout = () => {
    logout();
    setSheet(null);
    setActiveScreen("home");
    setCurrentView("auth");
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case "home":
        return <HomeDashboard onSeeAllTransactions={() => setActiveScreen("transactions")} />;
      case "transactions":
        return <TransactionsScreen />;
      case "goals":
        return <FinancialGoalsScreen />;
      case "profile":
        return <ProfileScreen onLogout={handleLogout} />;
      default:
        return <HomeDashboard onSeeAllTransactions={() => setActiveScreen("transactions")} />;
    }
  };

  if (currentView === "splash") {
    return <SplashScreen />;
  }

  if (currentView === "auth" || !user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <MotionConfig reducedMotion="user">
    {/* No computador a barra lateral ocupa 15rem à esquerda */}
    <div className="ff-app-shell lg:pl-60">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeScreen}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      <BottomNavigation
        activeScreen={activeScreen}
        onNavigate={setActiveScreen}
        onAdd={() => setSheet("quick")}
      />

      {/* Compra em andamento: volta para a lista com um toque */}
      <AnimatePresence>
        {shoppingTotal !== null && sheet === null && (
          <motion.button
            type="button"
            onClick={() => setSheet("shopping")}
            className="fixed left-1/2 -translate-x-1/2 bottom-[5.5rem] lg:bottom-6 lg:left-[calc(50%+7.5rem)] z-40 ff-card flex items-center gap-2 pl-3 pr-4 py-2 text-sm whitespace-nowrap"
            style={{ boxShadow: "var(--ff-shadow-float)", borderColor: "var(--ff-teal)" }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <ShoppingCart className="w-4 h-4" style={{ color: "var(--ff-cyan)" }} />
            <span className="ff-text-muted">{t("shopping.inProgress")}</span>
            <span className="ff-text ff-num font-semibold">{formatCurrency(shoppingTotal)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sheet === "quick" && (
          <QuickAddSheet
            onClose={() => setSheet(null)}
            onMoreDetails={(draft) => {
              setFullDraft(draft);
              setSheet("full");
            }}
            onOpenShopping={() => setSheet("shopping")}
            shoppingTotal={shoppingTotal}
          />
        )}
        {sheet === "full" && (
          <TransactionFormModal initialData={fullDraft} onClose={() => setSheet(null)} />
        )}
        {sheet === "shopping" && <ShoppingListSheet onClose={() => setSheet(null)} />}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

export default function App() {
  return <AppContent />;
}
