import { Edit3, Loader2, LogOut, Mail, PackageCheck, Shield, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { formatCurrency } from "../utils/formatCurrency";

export default function Profile() {
  const { user, logout, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [summary, setSummary] = useState({ orders: 0, spent: 0, processing: 0 });
  const [form, setForm] = useState({ name: "", email: "" });

  useEffect(() => {
    async function loadProfileData() {
      setBootLoading(true);
      setError("");
      try {
        const profile = await refreshProfile();
        setForm({ name: profile?.name || "", email: profile?.email || "" });

        const { data } = await api.get("/api/orders/my-orders");
        const orders = data?.data || [];
        const spent = orders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
        const processing = orders.filter((order) => order.status === "Processing").length;
        setSummary({ orders: orders.length, spent, processing });
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load profile.");
      } finally {
        setBootLoading(false);
      }
    }

    loadProfileData();
  }, []);

  async function handleSave(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setSaved(false);
    setError("");
    setLoading(true);
    try {
      const { data } = await api.put("/api/auth/profile", {
        name: form.name,
        email: form.email,
      });
      const updated = data?.data || data;
      await refreshProfile();
      setForm({ name: updated.name, email: updated.email });
      setIsEditing(false);
      setSaved(true);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  }

  const summaryCards = [
    { id: "orders", label: "Total Orders", value: String(summary.orders), icon: PackageCheck },
    { id: "spent", label: "Lifetime Spend", value: formatCurrency(summary.spent), icon: Shield },
    { id: "processing", label: "Active Processing", value: String(summary.processing), icon: User },
  ];

  return (
    <PageTransition>
      <section className="container-pad py-10 pb-16 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="surface-card rounded-3xl p-6 sm:p-8">
            {bootLoading ? (
              <div className="grid place-items-center py-20">
                <Loader2 className="animate-spin text-brand-600" size={26} />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">
                      <User size={24} />
                    </div>
                    <div className="min-w-0">
                      <h1 className="truncate font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                        {user?.name || form.name}
                      </h1>
                      <p className="truncate text-sm text-slate-600 dark:text-slate-400">
                        {user?.email || form.email}
                      </p>
                      <span className="mt-2 inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                        {user?.role || "member"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setIsEditing((prev) => !prev)}>
                      <Edit3 size={15} /> {isEditing ? "Cancel" : "Edit profile"}
                    </Button>
                    <Button
                      variant="ghost"
                      className="border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      onClick={logout}
                    >
                      <LogOut size={15} /> Sign out
                    </Button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
                  >
                    {error}
                  </p>
                )}

                <form onSubmit={handleSave} className="mt-6 grid gap-4">
                  <div>
                    <label htmlFor="profile-name" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Full Name
                    </label>
                    <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                      <User size={16} className="text-slate-400" />
                      <input
                        id="profile-name"
                        disabled={!isEditing}
                        className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none disabled:cursor-not-allowed disabled:opacity-65 dark:text-white"
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="profile-email" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                      <Mail size={16} className="text-slate-400" />
                      <input
                        id="profile-email"
                        type="email"
                        disabled={!isEditing}
                        className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none disabled:cursor-not-allowed disabled:opacity-65 dark:text-white"
                        value={form.email}
                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                  </div>
                  {isEditing && (
                    <Button type="submit" className="mt-2 min-h-12 w-full justify-center" disabled={loading}>
                      {loading ? <Loader2 size={18} className="animate-spin" /> : "Save changes"}
                    </Button>
                  )}
                  {saved && (
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      Profile updated successfully.
                    </p>
                  )}
                </form>
              </>
            )}
          </div>

          <aside className="surface-card h-fit rounded-3xl p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              Account Activity
            </h2>
            <div className="mt-5 grid gap-3">
              {summaryCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article key={card.id} className="rounded-2xl border bg-canvas p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {card.label}
                      </p>
                      <Icon size={16} className="text-brand-600 dark:text-brand-300" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
                      {card.value}
                    </p>
                  </article>
                );
              })}
            </div>
            <Button as={Link} to="/orders" className="mt-5 min-h-11 w-full justify-center">
              <PackageCheck size={16} /> View Order History
            </Button>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
