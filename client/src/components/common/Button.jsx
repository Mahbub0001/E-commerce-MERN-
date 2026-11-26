import { motion } from "framer-motion";

const variants = {
  primary: "gradient-button",
  secondary:
    "border border-slate-300/90 bg-white text-slate-900 shadow-sm hover:border-slate-400 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-900 dark:text-white dark:hover:border-white/25 dark:hover:bg-slate-800",
  ghost:
    "bg-transparent text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-white/10",
  ember:
    "bg-ember-500 text-white shadow-sm hover:bg-ember-600",
};

export default function Button({
  children,
  className = "",
  variant = "primary",
  as: Component = "button",
  ...props
}) {
  return (
    <motion.div whileTap={{ scale: 0.985 }} className="inline-flex">
      <Component
        className={`btn-glow relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl px-5 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant] || variants.primary} ${className}`}
        {...props}
      >
        {children}
      </Component>
    </motion.div>
  );
}
