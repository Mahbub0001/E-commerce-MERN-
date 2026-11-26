import { Loader2, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import api from "../services/api";
import { formatCurrency } from "../utils/formatCurrency";

const statusTones = {
  Delivered: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Shipped: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Cancelled: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  Processing: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchOrders() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/orders/my-orders");
      setOrders(data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <PageTransition>
      <section className="container-pad py-10 pb-16 sm:py-12">
        <div className="mb-8 border-b pb-5">
          <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            Order History
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Track status, totals, and placement dates for all your orders.
          </p>
        </div>

        {loading ? (
          <div className="surface-card rounded-3xl p-12 text-center">
            <Loader2 className="mx-auto animate-spin text-brand-600" size={26} />
            <p className="mt-3 text-sm font-medium text-slate-500">Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="surface-card rounded-3xl p-10 text-center">
            <h2 className="font-display text-2xl font-bold text-rose-600">
              Could not load orders
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
            <Button className="mt-5" onClick={fetchOrders}>
              Retry
            </Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="surface-card mx-auto max-w-xl rounded-3xl p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <Package size={26} />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-slate-950 dark:text-white">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your placed orders and live fulfillment statuses will appear here.
            </p>
            <Button as={Link} to="/products" className="mt-6">
              Start shopping
            </Button>
          </div>
        ) : (
          <div className="surface-card overflow-hidden rounded-2xl">
            <div className="hidden grid-cols-4 border-b bg-subtle/60 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 md:grid">
              <span>Order Reference</span>
              <span>Date Placed</span>
              <span>Total Amount</span>
              <span>Status</span>
            </div>
            <div className="divide-y">
              {orders.map((order) => {
                const status = order.status || "Processing";
                const tone = statusTones[status] || statusTones.Processing;
                return (
                  <div
                    key={order._id}
                    className="grid gap-3 px-5 py-4 transition hover:bg-canvas/60 md:grid-cols-4 md:items-center md:px-6"
                  >
                    <strong className="font-display text-sm font-bold text-slate-950 tabular-nums dark:text-white">
                      #{order._id.slice(-8).toUpperCase()}
                    </strong>
                    <span className="text-sm text-slate-600 tabular-nums dark:text-slate-400">
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">
                      {formatCurrency(order.totalPrice)}
                    </span>
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${tone}`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
