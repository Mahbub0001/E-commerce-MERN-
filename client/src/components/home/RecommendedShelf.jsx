import { motion } from "framer-motion";
import { Flame, Sparkles, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../services/api";
import { normalizeProduct } from "../../utils/normalizeProduct";
import SectionHeader from "../common/SectionHeader";
import ProductCard from "../product/ProductCard";

const tabs = [
  { id: "forYou", label: "For You", Icon: Sparkles },
  { id: "trending", label: "Trending", Icon: Flame },
  { id: "flashDeals", label: "Top Deals", Icon: Zap },
];

export default function RecommendedShelf() {
  const [activeTab, setActiveTab] = useState("forYou");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    forYou: [],
    trending: [],
    flashDeals: [],
  });

  useEffect(() => {
    let isMounted = true;
    async function loadRecommendations() {
      try {
        const res = await api.get("/api/products/recommendations/personalized");
        const payload = res.data?.data || {};
        if (isMounted) {
          setData({
            forYou: (payload.forYou || []).map(normalizeProduct),
            trending: (payload.trending || []).map(normalizeProduct),
            flashDeals: (payload.flashDeals || []).map(normalizeProduct),
          });
        }
      } catch (err) {
        console.warn("Failed to load recommendations shelf:", err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadRecommendations();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeList = data[activeTab] || [];

  return (
    <section className="container-pad py-14 sm:py-16">
      <SectionHeader
        eyebrow="Curated Selection"
        title="Recommended for You"
        text="Picks ranked by category affinity, customer ratings, and active seasonal offers."
        action={
          <div
            role="tablist"
            aria-label="Recommendation categories"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border bg-surface p-1 shadow-soft"
          >
            {tabs.map(({ id, label, Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition ${
                    selected
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              );
            })}
          </div>
        }
      />

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border bg-surface"
              />
            ))}
          </div>
        ) : activeList.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
            No recommendations available in this lane right now.
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {activeList.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
