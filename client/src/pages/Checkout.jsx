import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, ChevronLeft, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import { formatCurrency } from "../utils/formatCurrency";

const paymentOptions = ["Cash on Delivery", "Demo Card", "Mobile Banking Demo"];
const SHIPPING_KEY = "novamart_shipping_info";

const steps = [
  { id: 1, label: "Shipping" },
  { id: 2, label: "Payment" },
  { id: 3, label: "Review" },
];

export default function Checkout() {
  const [step, setStep] = useState(1);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shippingInfo, setShippingInfo] = useState(() => {
    try {
      const saved = localStorage.getItem(SHIPPING_KEY);
      return saved
        ? JSON.parse(saved)
        : {
            fullName: "",
            phone: "",
            email: "",
            address: "",
            city: "",
            postalCode: "",
            country: "",
          };
    } catch {
      return {
        fullName: "",
        phone: "",
        email: "",
        address: "",
        city: "",
        postalCode: "",
        country: "",
      };
    }
  });
  const [paymentMethod, setPaymentMethod] = useState(paymentOptions[0]);

  const { items, clearCart } = useCart();

  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice > 250 ? 0 : 12;
  const taxPrice = itemsPrice * 0.05;
  const total = itemsPrice + shippingPrice + taxPrice;
  const shippingAddress = useMemo(
    () => ({
      address: shippingInfo.address,
      city: shippingInfo.city,
      postalCode: shippingInfo.postalCode,
      country: shippingInfo.country,
    }),
    [shippingInfo]
  );

  function validateShipping() {
    if (!shippingInfo.fullName.trim()) return "Full name is required.";
    if (!/^[0-9+\-\s()]{7,20}$/.test(shippingInfo.phone.trim())) return "Please enter a valid phone number.";
    if (!/^\S+@\S+\.\S+$/.test(shippingInfo.email.trim())) return "Please enter a valid email address.";
    if (!shippingInfo.address.trim()) return "Street address is required.";
    if (!shippingInfo.city.trim()) return "City is required.";
    if (!shippingInfo.postalCode.trim()) return "Postal code is required.";
    if (!shippingInfo.country.trim()) return "Country is required.";
    return "";
  }

  function handleNextStep() {
    if (step === 1) {
      const validationError = validateShipping();
      if (validationError) {
        setError(validationError);
        return;
      }
      localStorage.setItem(SHIPPING_KEY, JSON.stringify(shippingInfo));
    }
    setError("");
    setStep((current) => Math.min(current + 1, 3));
  }

  function handlePreviousStep() {
    setError("");
    setStep((current) => Math.max(current - 1, 1));
  }

  async function placeOrder() {
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (
      !shippingAddress.address ||
      !shippingAddress.city ||
      !shippingAddress.postalCode ||
      !shippingAddress.country
    ) {
      setError("Please complete the shipping address.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const orderItems = items.map((item) => ({ product: item._id, quantity: item.quantity }));
      const { data } = await api.post("/api/orders", {
        orderItems,
        shippingAddress,
        paymentMethod,
      });

      setPlacedOrder(data?.data || data);
      clearCart();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to place order.");
    } finally {
      setLoading(false);
    }
  }

  if (placedOrder) {
    return (
      <PageTransition>
        <section className="container-pad grid min-h-[calc(100vh-10rem)] place-items-center py-12 text-center">
          <div className="surface-card max-w-lg rounded-3xl p-10">
            <CheckCircle2 className="mx-auto text-emerald-500" size={56} />
            <h1 className="mt-5 font-display text-3xl font-bold text-slate-950 dark:text-white">
              Order Confirmed
            </h1>
            <p className="mt-2.5 text-sm text-slate-600 tabular-nums dark:text-slate-300">
              Reference ID: <strong>{placedOrder._id}</strong>
            </p>
            <Button as={Link} to="/orders" className="mt-6">
              View Order History
            </Button>
          </div>
        </section>
      </PageTransition>
    );
  }

  const inputClass =
    "h-12 w-full rounded-xl border bg-canvas px-4 text-sm text-slate-950 outline-none transition focus:border-brand-500 dark:text-white";

  return (
    <PageTransition>
      <section className="container-pad py-8 pb-16 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="surface-card rounded-3xl p-6 sm:p-8">
            <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
              Checkout
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Complete the three steps below to finalize your order.
            </p>

            {/* Stepper */}
            <div className="mt-6 grid grid-cols-3 gap-2 border-b pb-6">
              {steps.map((item) => {
                const done = step > item.id;
                const active = step === item.id;
                return (
                  <div key={item.id} className="text-center">
                    <div
                      className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-xs font-bold transition ${
                        done
                          ? "bg-emerald-600 text-white"
                          : active
                            ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                            : "bg-subtle text-slate-500"
                      }`}
                    >
                      {done ? <Check size={15} /> : item.id}
                    </div>
                    <p
                      className={`mt-2 text-xs font-bold ${
                        step >= item.id ? "text-slate-950 dark:text-white" : "text-slate-400"
                      }`}
                    >
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
              >
                {error}
              </p>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {step === 1 && (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="chk-name" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Full Name
                      </label>
                      <input
                        id="chk-name"
                        className={inputClass}
                        placeholder="Jane Doe"
                        value={shippingInfo.fullName}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-phone" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Phone Number
                      </label>
                      <input
                        id="chk-phone"
                        className={inputClass}
                        placeholder="+880 1XXX-XXXXXX"
                        value={shippingInfo.phone}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="chk-email" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Email Address
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        className={inputClass}
                        placeholder="you@example.com"
                        value={shippingInfo.email}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="chk-address" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Street Address
                      </label>
                      <input
                        id="chk-address"
                        className={inputClass}
                        placeholder="House, Road, Area"
                        value={shippingInfo.address}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, address: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-city" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        City
                      </label>
                      <input
                        id="chk-city"
                        className={inputClass}
                        placeholder="Dhaka"
                        value={shippingInfo.city}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, city: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-postal" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Postal Code
                      </label>
                      <input
                        id="chk-postal"
                        className={inputClass}
                        placeholder="1205"
                        value={shippingInfo.postalCode}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, postalCode: e.target.value }))}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="chk-country" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Country
                      </label>
                      <input
                        id="chk-country"
                        className={inputClass}
                        placeholder="Bangladesh"
                        value={shippingInfo.country}
                        onChange={(e) => setShippingInfo((prev) => ({ ...prev, country: e.target.value }))}
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="mt-6">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Select Payment Method
                    </p>
                    <div className="grid gap-2.5">
                      {paymentOptions.map((method) => (
                        <label
                          key={method}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                            paymentMethod === method
                              ? "border-brand-600 bg-brand-50/70 dark:border-brand-400 dark:bg-brand-500/10"
                              : "bg-canvas hover:border-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === method}
                            onChange={() => setPaymentMethod(method)}
                            className="accent-brand-600"
                          />
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {method}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-2xl border bg-canvas p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Shipping To
                      </p>
                      <p className="mt-1.5 font-bold text-slate-950 dark:text-white">
                        {shippingInfo.fullName}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {shippingInfo.phone} · {shippingInfo.email}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {shippingInfo.address}, {shippingInfo.city}, {shippingInfo.postalCode},{" "}
                        {shippingInfo.country}
                      </p>
                    </div>

                    <div className="rounded-2xl border bg-canvas p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Payment Method
                      </p>
                      <p className="mt-1 font-bold text-slate-950 dark:text-white">
                        {paymentMethod}
                      </p>
                    </div>

                    <div className="grid gap-2.5">
                      {items.map((item) => (
                        <div
                          key={item._id}
                          className="flex items-center justify-between gap-3 rounded-xl border bg-canvas p-3.5 text-sm"
                        >
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {item.name} × {item.quantity}
                          </span>
                          <strong className="font-bold tabular-nums text-slate-950 dark:text-white">
                            {formatCurrency(item.price * item.quantity)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex flex-col gap-3 border-t pt-6 sm:flex-row">
              {step > 1 && (
                <Button type="button" variant="secondary" onClick={handlePreviousStep}>
                  <ChevronLeft size={16} /> Back
                </Button>
              )}
              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleNextStep}
                  className="min-h-12 w-full justify-center sm:w-auto sm:px-8"
                >
                  Continue
                </Button>
              ) : (
                <Button
                  onClick={placeOrder}
                  className="min-h-12 w-full justify-center sm:w-auto sm:px-8"
                  disabled={loading || items.length === 0}
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : "Place Order"}
                </Button>
              )}
            </div>
          </div>

          <aside className="surface-card h-fit rounded-3xl p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Order Summary
            </h2>
            <div className="mt-5 grid gap-3 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Items</span>
                <strong className="text-slate-950 tabular-nums dark:text-white">
                  {formatCurrency(itemsPrice)}
                </strong>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Shipping</span>
                <strong className="text-slate-950 tabular-nums dark:text-white">
                  {shippingPrice === 0 ? "Free" : formatCurrency(shippingPrice)}
                </strong>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Estimated Tax (5%)</span>
                <strong className="text-slate-950 tabular-nums dark:text-white">
                  {formatCurrency(taxPrice)}
                </strong>
              </div>
              <div className="flex justify-between border-t pt-3.5 text-lg font-bold text-slate-950 dark:text-white">
                <span>Total</span>
                <span className="font-display text-2xl tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Free shipping automatically applies over {formatCurrency(250)}.
            </p>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
