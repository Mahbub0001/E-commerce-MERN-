import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Tag, Truck, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import CartItem from "../components/cart/CartItem";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/formatCurrency";

export default function Cart() {
  const { items, subtotal, shipping, total, clearCart } = useCart();
  const discount = subtotal >= 300 ? subtotal * 0.08 : 0;
  const finalTotal = Math.max(total - discount, 0);
  const amountForDiscount = Math.max(0, 300 - subtotal);

  if (items.length === 0) {
    return (
      <PageTransition>
        <section className="container-pad py-20">
          <div className="surface-card mx-auto max-w-xl rounded-3xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <ShoppingBag size={26} />
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold text-slate-950 dark:text-white">
              Your cart is empty
            </h1>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
              Explore our catalog and add items to begin your order.
            </p>
            <Button as={Link} to="/products" className="mt-6">
              Explore products
            </Button>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="container-pad grid gap-8 py-8 pb-16 sm:py-12 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-5">
            <div>
              <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
                Shopping Cart
              </h1>
              <p className="mt-1 text-sm text-slate-500 tabular-nums">
                {items.reduce((sum, i) => sum + i.quantity, 0)} items in bag
              </p>
            </div>
            <Button
              variant="ghost"
              className="min-h-10 border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
              onClick={clearCart}
            >
              <XCircle size={15} /> Clear cart
            </Button>
          </div>

          <div className="grid gap-3.5">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <CartItem item={item} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <aside className="surface-card h-fit rounded-3xl p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Order Summary
          </h2>

          <div className="mt-4 rounded-xl border bg-canvas p-3 text-xs text-slate-600 dark:text-slate-300">
            {amountForDiscount > 0 ? (
              <span>
                Add <strong className="text-brand-600 tabular-nums dark:text-brand-300">{formatCurrency(amountForDiscount)}</strong> more for an instant 8% order discount.
              </span>
            ) : (
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                8% order discount unlocked!
              </span>
            )}
          </div>

          <div className="mt-5 grid gap-3 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Tag size={14} /> Subtotal
              </span>
              <strong className="text-slate-950 tabular-nums dark:text-white">
                {formatCurrency(subtotal)}
              </strong>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Truck size={14} /> Estimated shipping
              </span>
              <strong className="text-slate-950 tabular-nums dark:text-white">
                {shipping === 0 ? "Free" : formatCurrency(shipping)}
              </strong>
            </div>
            {discount > 0 && (
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                <span className="inline-flex items-center gap-2">
                  <Tag size={14} /> 8% Order Discount
                </span>
                <strong className="tabular-nums">-{formatCurrency(discount)}</strong>
              </div>
            )}
            <div className="flex items-center justify-between border-t pt-3.5 text-lg font-bold text-slate-950 dark:text-white">
              <span>Total</span>
              <span className="font-display text-2xl tabular-nums">
                {formatCurrency(finalTotal)}
              </span>
            </div>
          </div>

          <Button as={Link} to="/checkout" className="mt-6 min-h-12 w-full justify-center">
            Proceed to Checkout <ArrowRight size={16} />
          </Button>
          <p className="mt-3 text-center text-xs text-slate-500">
            Taxes calculated at checkout · Free returns within 30 days
          </p>
        </aside>
      </section>
    </PageTransition>
  );
}
