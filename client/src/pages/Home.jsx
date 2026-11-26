import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Dumbbell,
  Gamepad2,
  Gem,
  Headphones,
  Home as HomeIcon,
  Mail,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Timer,
  Truck,
  Utensils,
  Watch,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import SectionHeader from "../components/common/SectionHeader";
import FlashSaleCountdown from "../components/home/FlashSaleCountdown";
import RecommendedShelf from "../components/home/RecommendedShelf";
import { sampleProducts } from "../data/sampleProducts";
import { formatCurrency } from "../utils/formatCurrency";

const categories = [
  { title: "Electronics", count: "Tech & Computing", icon: Smartphone },
  { title: "Audio & Studio", count: "Hi-Fi & Mics", icon: Headphones },
  { title: "Gaming", count: "Consoles & Peripherals", icon: Gamepad2 },
  { title: "Home", count: "Desk & Smart Living", icon: HomeIcon },
  { title: "Fashion", count: "Apparel & Footwear", icon: Shirt },
  { title: "Fitness", count: "Training & Wearables", icon: Dumbbell },
  { title: "Accessories", count: "Everyday Carry", icon: Watch },
  { title: "Beauty & Skincare", count: "Daily Formulas", icon: Sparkles },
  { title: "Kitchen & Gourmet", count: "Coffee & Cookware", icon: Utensils },
  { title: "Books & Stationery", count: "Notebooks & Pens", icon: BookOpen },
];

const reasons = [
  {
    title: "Express Dispatch",
    text: "Complimentary delivery on orders over ৳250 with live shipment tracking.",
    icon: Truck,
  },
  {
    title: "Protected Checkout",
    text: "Multi-step verification, encrypted sessions, and transparent pricing.",
    icon: ShieldCheck,
  },
  {
    title: "Curated Quality",
    text: "Every object is vetted for build finish, durability, and verified ratings.",
    icon: Gem,
  },
  {
    title: "24/7 AI & Care Support",
    text: "Instant answers, order lookup, and support tickets via NovaBot.",
    icon: Headphones,
  },
];

export default function Home() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === "#deals") {
      const target = document.getElementById("deals");
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth" }));
      }
    }
  }, [hash]);

  const spotlight = sampleProducts[0];

  function handleSubscribe(event) {
    event.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <PageTransition>
      {/* ── HERO: Full-bleed editorial image, type as design element ── */}
      {/* One orchestrated entrance — not scattered fade-ins per element */}
      <section className="relative overflow-hidden">
        {/* Full-bleed image */}
        <div className="relative h-[70vh] min-h-[520px] max-h-[780px]">
          <img
            src="https://images.unsplash.com/photo-1511385348-a52b4a160dc2?auto=format&fit=crop&w=1600&q=90"
            alt="Curated desk setup — precision audio, ergonomic tools, and essentials"
            className="absolute inset-0 h-full w-full object-cover"
            fetchpriority="high"
          />
          {/* Gradient overlay — left side dark for type legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#06060A]/90 via-[#06060A]/50 to-transparent" />
          {/* Bottom fade */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--bg-canvas)] to-transparent" />

          {/* Type overlay — the type IS the design, not just content delivery */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col justify-center"
          >
            <div className="container-pad">
              <h1 className="max-w-[14ch] font-display text-5xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Objects worth owning.
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/75 sm:text-base">
                Precision audio, workspace tools, kitchen craft, and everyday carry curated for quality, not volume.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button as={Link} to="/products" className="min-h-12 border-0 bg-white px-7 text-[#06060A] shadow-none hover:bg-white/90">
                  Browse catalog <ArrowRight size={16} />
                </Button>
                <Button as="a" href="#deals" variant="secondary" className="min-h-12 border-white/25 bg-transparent px-7 text-white hover:bg-white/10">
                  Flash deals
                </Button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats strip — below image, anchored to canvas color */}
        <div className="container-pad">
          <div className="relative -mt-px grid grid-cols-3 divide-x border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:w-fit sm:rounded-b-2xl sm:border-t-0 sm:shadow-soft">
            {[
              { n: "60+", label: "Vetted products" },
              { n: "30 days", label: "Free returns" },
              { n: "৳250+", label: "Free delivery" },
            ].map(({ n, label }) => (
              <div key={label} className="px-3 py-3.5 sm:px-8 sm:py-4">
                <p className="font-display text-base font-bold tabular-nums text-[var(--text-primary)] sm:text-lg">{n}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] sm:text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container-pad py-14 sm:py-16">
        <SectionHeader
          title="Shop by category"
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              View all <ArrowRight size={14} />
            </Link>
          }
        />

        {/* Category grid — icon + name, no identical-card SaaS treatment.
            Desktop: 5-col; each tile is minimal, border on hover only */}
        <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category.title}
              to={`/products?category=${encodeURIComponent(category.title)}`}
              className="group flex items-center gap-3 rounded-xl border border-transparent px-4 py-3.5 transition duration-150 hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:shadow-soft lg:flex-col lg:items-start lg:gap-3 lg:py-5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--bg-subtle)] text-[var(--text-primary)] transition duration-150 group-hover:bg-brand-600 group-hover:text-white dark:group-hover:bg-brand-500">
                <category.icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {category.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                  {category.count}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Personalized Recommendation Shelf */}
      <RecommendedShelf />

      {/* Architectural Value Grid */}
      <section className="container-pad py-8 sm:py-12">
        <div className="surface-card grid divide-y overflow-hidden rounded-2xl md:grid-cols-2 md:divide-x md:divide-y-0 lg:grid-cols-4">
          {reasons.map((reason) => (
            <div key={reason.title} className="p-6 sm:p-7">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-subtle text-slate-900 dark:text-white">
                <reason.icon size={20} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-950 dark:text-white">
                {reason.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {reason.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Flash Sale Banner */}
      <section id="deals" className="container-pad py-10 sm:py-14">
        {/* Deep ink background — not tinted-near-black (#111317) which is an AI tell.
            Using a genuine dark navy that reads as a deliberate brand choice. */}
        <div className="relative overflow-hidden rounded-2xl bg-[#060818] p-7 text-white sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bottom-0 h-48 w-48 rounded-full bg-ember-500/10 blur-3xl"
          />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_auto]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ember-500 px-3 py-1 text-xs font-bold text-white">
                <Timer size={14} /> Limited Flash Event
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Save up to 45% before midnight.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Seasonal markdowns across flagship audio, mechanical peripherals, and smart home essentials.
              </p>
              <div className="mt-6">
                <Button as={Link} to="/products?sort=price_asc" variant="ember">
                  Explore Marked-Down Items <ArrowRight size={16} />
                </Button>
              </div>
            </div>
            <FlashSaleCountdown />
          </div>
        </div>
      </section>

      {/* Newsletter Strip */}
      <section className="container-pad py-10 pb-16 sm:py-14">
        <div className="surface-card grid items-center gap-6 rounded-3xl p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-300">
              <Mail size={15} /> Weekly Dispatch
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
              Early access to new hardware drops.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Restock alerts, private bundle pricing, and seasonal lookbooks—never spam.
            </p>
          </div>

          <div>
            {subscribed ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                <CheckCircle2 size={20} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>You are on the list. Watch your inbox for our next curated drop.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-3 sm:flex-row">
                <label className="sr-only" htmlFor="newsletter-email">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="h-12 flex-1 rounded-xl border bg-canvas px-4 text-sm text-slate-950 outline-none transition focus:border-brand-500 dark:text-white"
                />
                <Button type="submit" className="h-12 shrink-0 px-6">
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
