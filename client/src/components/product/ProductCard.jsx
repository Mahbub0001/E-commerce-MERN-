import { Check, Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatCurrency } from "../../utils/formatCurrency";

export default function ProductCard({ product, onQuickView }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const wished = isWishlisted(product._id);
  const discount =
    product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const outOfStock = Number(product.stock ?? 1) <= 0;

  function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    if (outOfStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  }

  function handleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(product);
  }

  return (
    <article className="group surface-card flex h-full flex-col overflow-hidden rounded-2xl transition duration-200 hover:shadow-premium">
      {/* Image: tall aspect for fashion/product photography feel */}
      <div className="relative aspect-[3/2.8] overflow-hidden bg-[var(--bg-subtle)]">
        <Link to={`/products/${product._id}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-ember-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm tabular-nums">
              -{discount}%
            </span>
          )}
          {product.badge && (
            <span className="rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {product.badge}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 grid h-10 w-10 cursor-pointer place-items-center rounded-full border transition ${
            wished
              ? "border-rose-500 bg-rose-500 text-white shadow-sm"
              : "border-white/60 bg-white/90 text-slate-700 backdrop-blur-md hover:border-rose-300 hover:text-rose-500 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-200"
          }`}
        >
          <Heart size={16} fill={wished ? "currentColor" : "none"} />
        </button>

        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="absolute bottom-3 right-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-3 text-xs font-semibold text-slate-900 opacity-100 shadow-sm backdrop-blur-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 dark:border-white/10 dark:bg-slate-950/85 dark:text-white"
          >
            <Eye size={14} /> Quick view
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {product.category}
          {product.brand ? ` · ${product.brand}` : ""}
        </p>

        <Link
          to={`/products/${product._id}`}
          className="mt-1.5 line-clamp-1 font-display text-base font-bold text-slate-950 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300 sm:text-lg"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          <Star size={14} fill="currentColor" className="text-amber-500" />
          <span className="font-bold text-slate-900 tabular-nums dark:text-white">
            {Number(product.rating || 0).toFixed(1)}
          </span>
          <span className="text-slate-500 tabular-nums dark:text-slate-400">
            ({product.reviews ?? product.numReviews ?? 0})
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            <span className="text-xl font-bold text-slate-950 tabular-nums dark:text-white">
              {formatCurrency(product.price)}
            </span>
            {product.oldPrice > product.price && (
              <span className="ml-2 text-xs text-slate-400 line-through tabular-nums">
                {formatCurrency(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
            className={`inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
              justAdded
                ? "bg-emerald-600 text-white"
                : outOfStock
                  ? "cursor-not-allowed bg-subtle text-slate-400"
                  : "bg-slate-950 text-white hover:bg-brand-600 dark:bg-white dark:text-slate-950 dark:hover:bg-brand-500 dark:hover:text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check size={14} /> Added
              </>
            ) : outOfStock ? (
              "Sold out"
            ) : (
              <>
                <ShoppingCart size={14} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
