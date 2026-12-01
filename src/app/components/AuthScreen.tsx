import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { useAuth, type SocialProvider } from "../../context/AuthContext";
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateRequired,
} from "../../utils/validation";
import { AlertMessage, FormField } from "./shared/UiHelpers";
import { Logo } from "./shared/Logo";

/** Provedores exibidos. A Apple entra aqui quando o login com Apple estiver configurado no Firebase. */
const ENABLED_PROVIDERS: SocialProvider[] = ["google"];

/** "G" do Google nas cores oficiais (exigência da marca Google para botões de login) */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

type AuthView = "login" | "signup" | "forgot" | "reset";

interface AuthScreenProps {
  onAuthenticated: () => void;
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const { t } = useLanguage();
  const { login, register, requestPasswordReset, loginWithProvider, socialError, clearSocialError } =
    useAuth();
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null);
  const [view, setView] = useState<AuthView>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Falha no login com Google/Apple por redirecionamento: aparece quando a página volta
  useEffect(() => {
    if (socialError) {
      setError(t(socialError));
      clearSocialError();
    }
  }, [socialError, clearSocialError, t]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleLogin = async () => {
    clearMessages();
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    if (emailError || passwordError) {
      setError(t(emailError ?? passwordError!));
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      onAuthenticated();
    } else {
      setError(t(result.error ?? "auth.invalidCredentials"));
    }
  };

  const handleSignup = async () => {
    clearMessages();
    const nameError = validateRequired(fullName, "validation.nameRequired");
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmError = validateConfirmPassword(password, confirmPassword);

    if (nameError || emailError || passwordError || confirmError) {
      setError(t(nameError ?? emailError ?? passwordError ?? confirmError!));
      return;
    }

    setLoading(true);
    const result = await register({ fullName, email, password });
    setLoading(false);

    if (result.success) {
      onAuthenticated();
    } else {
      setError(t(result.error ?? "auth.registerFailed"));
    }
  };

  const handleSocialLogin = async (provider: SocialProvider) => {
    clearMessages();
    setSocialLoading(provider);
    const result = await loginWithProvider(provider);
    setSocialLoading(null);
    if (result.success) onAuthenticated();
    else if (result.error !== "auth.socialCancelled") setError(t(result.error ?? "auth.socialFailed"));
  };

  const handleForgotPassword = async () => {
    clearMessages();
    const emailError = validateEmail(email);
    if (emailError) {
      setError(t(emailError));
      return;
    }

    setLoading(true);
    // O Firebase envia um e-mail com o link para criar a nova senha
    const result = await requestPasswordReset(email);
    setLoading(false);

    if (result.success) {
      setSuccess(t("auth.resetEmailSent"));
    } else {
      setError(t(result.error ?? "auth.resetFailed"));
    }
  };

  const titles: Record<AuthView, string> = {
    login: t("login.title"),
    signup: t("auth.signUpTitle"),
    forgot: t("auth.forgotTitle"),
    reset: t("auth.resetTitle"),
  };

  const subtitles: Record<AuthView, string> = {
    login: t("login.subtitle"),
    signup: t("auth.signUpSubtitle"),
    forgot: t("auth.forgotSubtitle"),
    reset: t("auth.resetSubtitle"),
  };

  return (
    <div className="ff-page flex items-center justify-center px-6 py-10" style={{ paddingBottom: "2.5rem" }}>

      <motion.div
        className="relative z-10 w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {view !== "login" && (
          <button
            type="button"
            onClick={() => {
              clearMessages();
              setView(view === "reset" ? "forgot" : "login");
            }}
            className="flex items-center gap-2 mb-6 ff-text-muted text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            {t("common.back")}
          </button>
        )}

        <div className="text-center mb-8">
          <Logo size={44} className="mb-6" />
          <h1 className="text-[1.75rem] leading-tight ff-heading mb-1.5">{titles[view]}</h1>
          <p className="ff-text-muted text-[0.9375rem]">{subtitles[view]}</p>
        </div>

        <div className="space-y-4">
          {view === "signup" && (
            <FormField label={t("auth.fullName")}>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <User className="w-[1.15rem] h-[1.15rem] ff-text-faint" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t("auth.fullNamePlaceholder")}
                  className="ff-input px-11 py-3"
                  autoComplete="name"
                />
              </div>
            </FormField>
          )}

          {(view === "login" || view === "signup" || view === "forgot") && (
            <FormField label={t("login.email")}>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Mail className="w-[1.15rem] h-[1.15rem] ff-text-faint" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("login.email")}
                  className="ff-input px-11 py-3"
                  autoComplete="email"
                />
              </div>
            </FormField>
          )}

          {(view === "login" || view === "signup" || view === "reset") && (
            <FormField label={t("login.password")}>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Lock className="w-[1.15rem] h-[1.15rem] ff-text-faint" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("login.password")}
                  className="ff-input px-11 py-3"
                  autoComplete={view === "signup" ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 ff-text-faint hover:opacity-80 transition-colors"
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </FormField>
          )}

          {(view === "signup" || view === "reset") && (
            <FormField label={t("auth.confirmPassword")}>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Lock className="w-[1.15rem] h-[1.15rem] ff-text-faint" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t("auth.confirmPassword")}
                  className="ff-input px-11 py-3"
                  autoComplete="new-password"
                />
              </div>
            </FormField>
          )}

          {view === "login" && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setView("forgot");
                }}
                className="text-sm transition-colors"
                style={{ color: "var(--ff-cyan)" }}
              >
                {t("login.forgotPassword")}
              </button>
            </div>
          )}

          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AlertMessage type="error" message={error} />
              </motion.div>
            )}
            {success && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <AlertMessage type="success" message={success} />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={() => {
              if (view === "login") handleLogin();
              else if (view === "signup") handleSignup();
              else handleForgotPassword();
            }}
            disabled={loading}
            className="w-full ff-btn-primary px-6 py-3.5 disabled:opacity-60"
            whileTap={{ scale: 0.98 }}
          >
            {loading
              ? t("common.loading")
              : view === "login"
                ? t("login.signIn")
                : view === "signup"
                  ? t("auth.createAccount")
                  : view === "forgot"
                    ? t("auth.sendResetLink")
                    : t("auth.resetPassword")}
          </motion.button>

          {view === "login" && (
            <div className="text-center mt-6">
              <p className="ff-text-muted text-sm">
                {t("login.noAccount")}{" "}
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setView("signup");
                  }}
                  className="transition-colors"
                  style={{ color: "var(--ff-cyan)" }}
                >
                  {t("login.signUp")}
                </button>
              </p>
            </div>
          )}

          {view === "signup" && (
            <div className="text-center mt-6">
              <p className="ff-text-muted text-sm">
                {t("auth.hasAccount")}{" "}
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setView("login");
                  }}
                  className="transition-colors"
                  style={{ color: "var(--ff-cyan)" }}
                >
                  {t("login.signIn")}
                </button>
              </p>
            </div>
          )}
        </div>

        {view === "login" && (
          <>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex-1 h-px" style={{ backgroundColor: "var(--ff-border)" }} />
              <span className="ff-text-faint text-sm">{t("login.orContinue")}</span>
              <div className="flex-1 h-px" style={{ backgroundColor: "var(--ff-border)" }} />
            </div>
            <div className="mt-6 grid gap-3">
              {ENABLED_PROVIDERS.map((provider) => (
                <button
                  key={provider}
                  type="button"
                  className="ff-btn-secondary w-full py-3 flex items-center justify-center gap-2.5 disabled:opacity-60"
                  disabled={socialLoading !== null}
                  aria-busy={socialLoading === provider}
                  onClick={() => handleSocialLogin(provider)}
                >
                  {socialLoading === provider && (
                    <span
                      className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                      style={{ borderColor: "var(--ff-cyan)", borderTopColor: "transparent" }}
                      aria-hidden="true"
                    />
                  )}
                  {socialLoading !== provider && provider === "google" && <GoogleMark />}
                  {provider === "google" ? t("auth.continueWithGoogle") : "Apple"}
                </button>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
