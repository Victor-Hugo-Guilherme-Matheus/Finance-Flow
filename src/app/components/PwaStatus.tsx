import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RefreshCw, WifiOff, CircleCheck } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useLanguage } from "../../i18n/LanguageContext";

/** Procura versão nova a cada hora enquanto o app estiver aberto */
const UPDATE_CHECK_MS = 60 * 60 * 1000;

function useOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

/**
 * Avisos do app instalável:
 * - faixa no topo quando está sem internet;
 * - cartão "Nova versão disponível" quando sai um deploy novo (só recarrega se a pessoa tocar);
 * - aviso rápido na primeira vez que o app fica pronto para uso offline.
 */
export default function PwaStatus() {
  const { t } = useLanguage();
  const online = useOnline();

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      setInterval(() => {
        if (navigator.onLine) registration.update().catch(() => {});
      }, UPDATE_CHECK_MS);
    },
    onRegisterError(err) {
      console.error("Erro ao registrar o service worker:", err);
    },
  });

  useEffect(() => {
    if (!offlineReady) return;
    const timer = setTimeout(() => setOfflineReady(false), 3500);
    return () => clearTimeout(timer);
  }, [offlineReady, setOfflineReady]);

  return (
    <>
      <AnimatePresence>
        {!online && (
          <motion.div
            key="offline"
            role="status"
            className="fixed top-0 inset-x-0 z-[60] flex justify-center px-4"
            style={{ paddingTop: "max(env(safe-area-inset-top), 8px)" }}
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
          >
            <div
              className="max-w-md w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs"
              style={{
                background: "color-mix(in srgb, var(--ff-warning) 18%, var(--ff-bg))",
                border: "1px solid color-mix(in srgb, var(--ff-warning) 40%, transparent)",
                color: "var(--ff-text)",
                backdropFilter: "blur(8px)",
              }}
            >
              <WifiOff className="w-4 h-4 flex-shrink-0" style={{ color: "var(--ff-warning)" }} />
              <span>{t("pwa.offline")}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(needRefresh || offlineReady) && (
          <motion.div
            key={needRefresh ? "update" : "ready"}
            role="status"
            className="fixed bottom-24 inset-x-0 z-[60] flex justify-center px-4"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <div
              className="max-w-md w-full p-3 pl-4 rounded-2xl flex items-center gap-3"
              style={{
                background: "color-mix(in srgb, var(--ff-cyan) 10%, var(--ff-bg))",
                border: "1px solid color-mix(in srgb, var(--ff-cyan) 40%, transparent)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
              }}
            >
              <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ff-icon-chip">
                {needRefresh ? <RefreshCw className="w-4 h-4" /> : <CircleCheck className="w-4 h-4" />}
              </div>
              <p className="flex-1 ff-heading text-sm font-semibold">
                {needRefresh ? t("pwa.updateTitle") : t("pwa.offlineReady")}
              </p>
              {needRefresh && (
                <>
                  <button
                    type="button"
                    onClick={() => setNeedRefresh(false)}
                    className="ff-text-muted text-xs px-2 py-2"
                  >
                    {t("pwa.dismiss")}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateServiceWorker(true)}
                    className="text-white text-xs font-semibold px-3 py-2 rounded-full"
                    style={{ background: "var(--ff-gradient-card)" }}
                  >
                    {t("pwa.updateAction")}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
