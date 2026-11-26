import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "./Button";

export default function EmptyState({ title, text, actionLabel = "Explore products", to = "/products" }) {
  return (
    <div className="surface-card mx-auto max-w-xl rounded-2xl p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        <ShoppingBag size={26} />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">{title}</h2>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
      <Button as={Link} to={to} className="mt-6">
        {actionLabel}
      </Button>
    </div>
  );
}
