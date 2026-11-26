import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatCurrency } from "../../utils/formatCurrency";

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const maxQty = item.stock ?? 99;

  return (
    <div className="surface-card grid gap-4 rounded-2xl p-4 sm:grid-cols-[110px_1fr_auto] sm:items-center">
      <Link to={`/products/${item._id}`} className="block overflow-hidden rounded-xl bg-subtle">
        <img
          src={item.image}
          alt={item.name}
          className="h-28 w-full object-cover transition hover:scale-105 sm:w-28"
        />
      </Link>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {item.category}
        </p>
        <Link
          to={`/products/${item._id}`}
          className="mt-1 block truncate font-display text-lg font-bold text-slate-950 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
        >
          {item.name}
        </Link>
        <p className="mt-1.5 text-sm font-bold text-slate-700 tabular-nums dark:text-slate-300">
          {formatCurrency(item.price)}{" "}
          <span className="text-xs font-normal text-slate-400">each</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="flex items-center rounded-xl border bg-canvas p-0.5">
          <button
            type="button"
            aria-label={`Decrease quantity of ${item.name}`}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-slate-700 transition hover:bg-surface dark:text-slate-200"
            onClick={() => updateQuantity(item._id, item.quantity - 1)}
          >
            <Minus size={15} />
          </button>
          <span className="min-w-9 text-center text-sm font-bold tabular-nums">
            {item.quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase quantity of ${item.name}`}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-slate-700 transition hover:bg-surface dark:text-slate-200"
            onClick={() => updateQuantity(item._id, Math.min(item.quantity + 1, maxQty))}
          >
            <Plus size={15} />
          </button>
        </div>

        <p className="hidden min-w-[72px] text-right font-display text-base font-bold text-slate-950 tabular-nums sm:block dark:text-white">
          {formatCurrency(item.price * item.quantity)}
        </p>

        <button
          type="button"
          aria-label={`Remove ${item.name} from cart`}
          onClick={() => removeFromCart(item._id)}
          className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-500/25"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
}
