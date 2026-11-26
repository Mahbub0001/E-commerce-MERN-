import { motion } from "framer-motion";
import { TrendingDown, TrendingUp } from "lucide-react";

const toneStyles = {
  brand: {
    iconBg: "bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-300",
    border: "hover:border-brand-500/40",
  },
  green: {
    iconBg: "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    border: "hover:border-emerald-500/40",
  },
  sky: {
    iconBg: "bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400",
    border: "hover:border-sky-500/40",
  },
  amber: {
    iconBg: "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400",
    border: "hover:border-amber-500/40",
  },
};

export default function AdminKpiCard({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  tone = "brand",
  subtitle,
}) {
  const currentTone = toneStyles[tone] || toneStyles.brand;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`surface-card group flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-premium sm:p-6 ${currentTone.border}`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
            {title}
          </p>
          {Icon && (
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${currentTone.iconBg}`}
            >
              <Icon size={18} />
            </div>
          )}
        </div>

        <div className="mt-3 truncate font-display text-2xl font-bold tracking-tight text-slate-950 tabular-nums lg:text-3xl dark:text-white">
          {value}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
        {change !== undefined && (
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
              isPositive
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
            }`}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {change}
          </span>
        )}

        {subtitle && (
          <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
            {subtitle}
          </span>
        )}
      </div>
    </motion.div>
  );
}
