import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { Achievement } from "../../services/achievementService";
import { getAchievementIcon } from "../../utils/categoryIcons";
import { useLanguage } from "../../i18n/LanguageContext";

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export default function AchievementToast({ achievement, onClose }: AchievementToastProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  const Icon = achievement ? getAchievementIcon(achievement.id) : null;

  return (
    <AnimatePresence>
      {achievement && Icon && (
        <motion.div
          className="fixed bottom-24 lg:bottom-8 z-50 px-4"
          style={{ left: 0, right: 0, maxWidth: "448px", margin: "0 auto" }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          onClick={onClose}
          role="status"
        >
          <div
            className="ff-card p-3.5 flex items-center gap-3"
            style={{ boxShadow: "var(--ff-shadow-float)" }}
          >
            <span className="ff-cat-icon" style={{ ["--ff-cat" as string]: "var(--ff-warning)" }}>
              <Icon className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="ff-text-muted text-xs">{t("goals.achievementTitle")}</p>
              <p className="ff-text text-sm font-semibold truncate">
                {t(`achievements.${achievement.id}.title`)}
              </p>
              <p className="ff-text-muted text-xs truncate">
                {t(`achievements.${achievement.id}.description`, achievement.params)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
