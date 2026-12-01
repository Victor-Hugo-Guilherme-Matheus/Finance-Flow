import { useState } from "react";
import { ScreenHeader } from "./shared/ScreenHeader";
import { removeProfilePhoto, uploadProfilePhoto } from "../../services/profilePhotoService";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  Bell,
  Moon,
  Lock,
  CreditCard,
  FileText,
  HelpCircle,
  LogOut,
  ChevronRight,
  Languages,
  ArrowLeftRight,
  Camera,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useTheme } from "../../theme/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useFinance } from "../../context/FinanceContext";
import type { Locale } from "../../i18n/translations";
import { formatCurrencyCompact } from "../../utils/format";
import ProfileSubScreens, { type ProfileSubView } from "./ProfileSubScreens";
import CurrencyConverter from "./CurrencyConverter";
import { Logo } from "./shared/Logo";

interface ProfileScreenProps {
  onLogout: () => void;
}

type MenuId = Exclude<ProfileSubView, null> | "converter";

/** Itens do perfil agrupados por assunto, como nas configurações do sistema */
const sections: { titleKey: string; items: { id: MenuId; icon: typeof User; labelKey: string }[] }[] = [
  {
    titleKey: "profile.sectionAccount",
    items: [
      { id: "personal", icon: User, labelKey: "profile.personalInfo" },
      { id: "security", icon: Lock, labelKey: "profile.security" },
      { id: "payment", icon: CreditCard, labelKey: "profile.paymentMethods" },
    ],
  },
  {
    titleKey: "profile.sectionTools",
    items: [
      { id: "converter", icon: ArrowLeftRight, labelKey: "profile.currencyConverter" },
      { id: "export", icon: FileText, labelKey: "profile.exportReport" },
    ],
  },
  {
    titleKey: "profile.sectionSupport",
    items: [
      { id: "notifications", icon: Bell, labelKey: "profile.notifications" },
      { id: "help", icon: HelpCircle, labelKey: "profile.help" },
    ],
  },
];

function RowIcon({ icon: Icon }: { icon: typeof User }) {
  return (
    <span className="ff-cat-icon w-9 h-9 rounded-xl" style={{ ["--ff-cat" as string]: "var(--ff-text-muted)" }}>
      <Icon className="w-[1.1rem] h-[1.1rem]" />
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="ff-text-muted text-xs font-medium px-1 mb-2">{children}</h2>;
}

function LanguageToggle() {
  const { locale, setLocale, t } = useLanguage();
  const options: { value: Locale; label: string }[] = [
    { value: "pt", label: "PT" },
    { value: "en", label: "EN" },
  ];

  return (
    <div className="ff-row">
      <RowIcon icon={Languages} />
      <span className="flex-1 ff-text">{t("profile.language")}</span>
      <div className="ff-segmented" style={{ padding: "0.1875rem" }}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={locale === option.value}
            style={{ flex: "none", minHeight: "1.875rem", padding: "0.125rem 0.75rem", fontSize: "0.75rem" }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function DarkModeToggle() {
  const { t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  return (
    <button type="button" onClick={toggleTheme} className="ff-row" role="switch" aria-checked={isDark}>
      <RowIcon icon={Moon} />
      <span className="flex-1 ff-text">{t("profile.darkMode")}</span>
      <span
        className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
          isDark ? "ff-toggle-track-on" : "ff-toggle-track-off"
        }`}
      >
        <motion.span
          className="block w-5 h-5 rounded-full bg-white shadow"
          animate={{ x: isDark ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </span>
    </button>
  );
}

export default function ProfileScreen({ onLogout }: ProfileScreenProps) {
  const { t } = useLanguage();
  const { user, refreshUser } = useAuth();
  const { goals, dashboardStats } = useFinance();
  const [subView, setSubView] = useState<ProfileSubView | "converter">(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);

  const activeGoals = goals.filter((g) => g.status === "active");
  const avgProgress =
    activeGoals.length > 0
      ? activeGoals.reduce((s, g) => s + Math.min(100, (g.currentAmount / g.targetAmount) * 100), 0) /
        activeGoals.length
      : 0;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingPhoto(true);
    try {
      await uploadProfilePhoto(user.id, file);
      await refreshUser();
    } catch {
      alert(t("profile.photoError"));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!user) return;
    try {
      await removeProfilePhoto(user.id);
      await refreshUser();
      setShowRemoveModal(false);
    } catch {
      alert(t("profile.photoError"));
    }
  };

  if (subView === "converter") {
    return (
      <div className="ff-page">
        <div className="p-6 lg:px-10 lg:pt-10">
          <button
            type="button"
            onClick={() => setSubView(null)}
            className="flex items-center gap-1.5 mb-6 ff-text-muted text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            {t("common.back")}
          </button>
          <CurrencyConverter />
        </div>
      </div>
    );
  }

  if (subView) {
    return <ProfileSubScreens view={subView} onBack={() => setSubView(null)} />;
  }

  return (
    <div className="ff-page">
      <div className="p-6 lg:px-10 lg:pt-10 lg:max-w-2xl">
        <ScreenHeader title={t("profile.title")} />

        {/* Identificação */}
        <div className="flex items-center gap-4 mb-6">
          <label className="relative cursor-pointer flex-shrink-0" aria-label={t("profile.changePhoto")}>
            <div className="w-[4.5rem] h-[4.5rem] rounded-full ff-avatar flex items-center justify-center text-xl font-bold overflow-hidden">
              {uploadingPhoto ? (
                <div
                  className="w-6 h-6 border-2 rounded-full animate-spin"
                  style={{ borderColor: "var(--ff-cyan)", borderTopColor: "transparent" }}
                />
              ) : user?.photoURL ? (
                <img src={user.photoURL} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                user?.avatarInitials ?? "?"
              )}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full flex items-center justify-center ff-fab"
              style={{ border: "2px solid var(--ff-bg)" }}
            >
              <Camera className="w-3.5 h-3.5" />
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          </label>
          <div className="flex-1 min-w-0">
            <p className="ff-heading text-xl truncate">{user?.fullName ?? ""}</p>
            <p className="ff-text-muted text-sm truncate" title={user?.email ?? ""}>
              {user?.email ?? ""}
            </p>
          </div>
        </div>

        {/* Resumo em uma faixa só; valores grandes viram "R$ 12,3 mil" */}
        <div className="ff-card grid grid-cols-3 mb-7">
          {[
            { value: String(activeGoals.length), label: t("profile.statGoals") },
            { value: formatCurrencyCompact(dashboardStats.accumulatedSavings), label: t("profile.statSaved") },
            { value: `${avgProgress.toFixed(0)}%`, label: t("profile.statProgress") },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="px-2 py-3.5 text-center min-w-0"
              style={i > 0 ? { borderLeft: "1px solid var(--ff-border)" } : undefined}
            >
              <p className="ff-text ff-num font-semibold text-base whitespace-nowrap truncate">{stat.value}</p>
              <p className="ff-text-muted text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <section className="mb-6">
          <SectionTitle>{t("profile.sectionPreferences")}</SectionTitle>
          <div className="ff-group">
            <LanguageToggle />
            <DarkModeToggle />
          </div>
        </section>

        {sections.map((section) => (
          <section key={section.titleKey} className="mb-6">
            <SectionTitle>{t(section.titleKey)}</SectionTitle>
            <div className="ff-group">
              {section.items.map((item) => (
                <button key={item.id} type="button" onClick={() => setSubView(item.id)} className="ff-row">
                  <RowIcon icon={item.icon} />
                  <span className="flex-1 ff-text">{t(item.labelKey)}</span>
                  <ChevronRight className="w-4 h-4 ff-text-faint" />
                </button>
              ))}
              {section.titleKey === "profile.sectionAccount" && user?.photoURL && (
                <button type="button" onClick={() => setShowRemoveModal(true)} className="ff-row">
                  <span className="ff-cat-icon w-9 h-9 rounded-xl" style={{ ["--ff-cat" as string]: "var(--ff-expense)" }}>
                    <Trash2 className="w-[1.1rem] h-[1.1rem]" />
                  </span>
                  <span className="flex-1" style={{ color: "var(--ff-expense)" }}>
                    {t("profile.removePhoto")}
                  </span>
                </button>
              )}
            </div>
          </section>
        ))}

        <button
          type="button"
          onClick={onLogout}
          className="w-full ff-btn-danger py-3 flex items-center justify-center gap-2"
        >
          <LogOut className="w-[1.1rem] h-[1.1rem]" />
          {t("profile.logOut")}
        </button>

        <div className="mt-6 text-center">
          <Logo size={20} className="mb-2 opacity-80" />
          <p className="ff-text-faint text-xs">FinanceFlow v{__APP_VERSION__}</p>
          <p className="ff-text-faint text-xs mt-1">{t("profile.rights")}</p>
        </div>
      </div>

      {/* Modal remover foto */}
      <AnimatePresence>
        {showRemoveModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ backgroundColor: "var(--ff-overlay)" }}
              onClick={() => setShowRemoveModal(false)}
            />
            <motion.div
              className="relative w-full max-w-sm ff-card-lg p-6 space-y-4"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="flex justify-center mb-2">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "color-mix(in srgb, var(--ff-expense) 20%, transparent)" }}
                >
                  <Trash2 className="w-7 h-7" style={{ color: "var(--ff-expense)" }} />
                </div>
              </div>
              <h3 className="ff-heading text-lg text-center">{t("profile.removePhoto")}</h3>
              <p className="ff-text-muted text-sm text-center">
                {t("profile.removePhotoBody")}
              </p>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowRemoveModal(false)} className="flex-1 ff-btn-secondary py-3 text-sm">
                  {t("common.cancel")}
                </button>
                <button type="button" onClick={handleRemovePhoto} className="flex-1 ff-btn-danger py-3 text-sm">
                  {t("profile.remove")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
