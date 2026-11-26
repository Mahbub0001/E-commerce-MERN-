import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { formatCurrency } from "../utils/formatCurrency";

export default function Wishlist() {
  const { items, toggleWishlist, isWishlisted } = useWishlist();
  const { addToCart } = useCart();

  function moveToCart(product) {
    addToCart(product, 1);
    if (isWishlisted(product._id)) toggleWishlist(product);
  }

  return (
    <PageTransition>
      <section className="container-pad py-10 pb-16 sm:py-12">
        <div className="mb-8 border-b pb-5">
          <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            Wishlist
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 tabular-nums">
            {items.length} saved {items.length === 1 ? "item" : "items"}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="surface-card mx-auto max-w-xl rounded-3xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
              <Heart size={26} />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-slate-950 dark:text-white">
              Your wishlist is empty
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
              Save favorite items while browsing to compare or move to cart anytime.
            </p>
            <Button as={Link} to="/products" className="mt-6">
              Browse catalog
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {items.map((product) => (
                <motion.article
                  key={product._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="surface-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <div className="group relative aspect-[4/3] overflow-hidden bg-subtle">
                    <Link to={`/products/${product._id}`} className="block h-full w-full">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="absolute right-3 top-3 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-rose-500 bg-rose-500 text-white shadow-sm transition hover:bg-rose-600"
                      aria-label={`Remove ${product.name} from wishlist`}
                    >
                      <Heart size={16} fill="currentColor" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {product.category}
                      {product.brand ? ` · ${product.brand}` : ""}
                    </p>
                    <Link
                      to={`/products/${product._id}`}
                      className="mt-1.5 font-display text-lg font-bold text-slate-950 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-3 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
                      {formatCurrency(product.price)}
                    </p>

                    <div className="mt-auto grid gap-2 pt-5 sm:grid-cols-2">
                      <Button className="w-full justify-center" onClick={() => moveToCart(product)}>
                        <ShoppingCart size={15} /> Move to cart
                      </Button>
                      <Button
                        variant="secondary"
                        className="w-full justify-center"
                        onClick={() => toggleWishlist(product)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
