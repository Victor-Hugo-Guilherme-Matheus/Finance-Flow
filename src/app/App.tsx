import { useState, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import SplashScreen from "./components/SplashScreen";
import AuthScreen from "./components/AuthScreen";
import HomeDashboard from "./components/HomeDashboard";
import TransactionsScreen from "./components/TransactionsScreen";
import TransactionFormModal from "./components/TransactionFormModal";
import FinancialGoalsScreen from "./components/FinancialGoalsScreen";
import ProfileScreen from "./components/ProfileScreen";
import BottomNavigation from "./components/BottomNavigation";
import { useAuth } from "../context/AuthContext";

function AppContent() {
  const { user, logout, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<"splash" | "auth" | "app">("splash");
  const [activeScreen, setActiveScreen] = useState("home");
  const [showAddTransaction, setShowAddTransaction] = useState(false);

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
    setShowAddTransaction(false);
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
        onAdd={() => setShowAddTransaction(true)}
      />

      <AnimatePresence>
        {showAddTransaction && (
          <TransactionFormModal onClose={() => setShowAddTransaction(false)} />
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

export default function App() {
  return <AppContent />;
}
