import { Check, Plus, ShoppingBag, Sparkles, Tag } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatCurrency } from "../../utils/formatCurrency";
import Button from "../common/Button";

export default function FrequentlyBoughtTogether({ bundle }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  if (!bundle || !bundle.bundleProduct) return null;

  const { mainProduct, bundleProduct, discountPercent, bundlePrice, originalTotal, savings } =
    bundle;

  function handleAddBoth() {
    addToCart(mainProduct, 1);
    addToCart(bundleProduct, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <section className="surface-card rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white dark:bg-brand-500">
            <Sparkles size={18} />
          </span>
          <div>
            <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Frequently Bought Together
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pair both items to unlock {discountPercent}% bundle savings
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-300">
          <Tag size={13} /> Save {formatCurrency(savings)}
        </span>
      </div>

      <div className="mt-6 grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr_auto]">
        <div className="flex items-center gap-4 rounded-2xl border bg-canvas p-4">
          <img
            src={mainProduct.image}
            alt={mainProduct.name}
            className="h-20 w-20 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500">Selected Item</span>
            <p className="truncate font-display text-sm font-bold text-slate-950 dark:text-white">
              {mainProduct.name}
            </p>
            <p className="mt-1 text-sm font-bold text-brand-600 tabular-nums dark:text-brand-300">
              {formatCurrency(mainProduct.price)}
            </p>
          </div>
        </div>

        <div className="mx-auto grid h-9 w-9 place-items-center rounded-full border bg-subtle text-slate-600 dark:text-slate-300">
          <Plus size={18} />
        </div>

        <Link
          to={`/products/${bundleProduct._id}`}
          className="group flex items-center gap-4 rounded-2xl border bg-canvas p-4 transition hover:border-brand-500/50"
        >
          <img
            src={bundleProduct.image}
            alt={bundleProduct.name}
            className="h-20 w-20 shrink-0 rounded-xl object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300">
              Recommended Companion
            </span>
            <p className="truncate font-display text-sm font-bold text-slate-950 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-300">
              {bundleProduct.name}
            </p>
            <p className="mt-1 text-sm font-bold text-brand-600 tabular-nums dark:text-brand-300">
              {formatCurrency(bundleProduct.price)}
            </p>
          </div>
        </Link>

        <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[#111317] p-5 text-white dark:bg-[#1B1E26] sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold tabular-nums">
                {formatCurrency(bundlePrice)}
              </span>
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatCurrency(originalTotal)}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-400">
              Includes {discountPercent}% bundle savings
            </p>
          </div>

          <Button
            type="button"
            onClick={handleAddBoth}
            className={`min-h-11 w-full justify-center ${
              added ? "!bg-emerald-600 hover:!bg-emerald-600" : ""
            }`}
          >
            {added ? (
              <>
                <Check size={16} /> Both Added
              </>
            ) : (
              <>
                <ShoppingBag size={16} /> Add Both
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
