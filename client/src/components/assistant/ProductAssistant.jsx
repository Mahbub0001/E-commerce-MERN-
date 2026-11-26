import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  ChevronRight,
  LifeBuoy,
  MessageCircle,
  Minus,
  Package,
  Search,
  Send,
  ShoppingCart,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { sampleProducts } from "../../data/sampleProducts";
import api from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";
import { normalizeProduct } from "../../utils/normalizeProduct";

const starterPrompts = [
  "Lowest price product",
  "Top picks under ৳500",
  "Gift for coffee lover",
  "Skincare routine items",
  "Track my order",
  "Report issue or refund",
];

const needMap = [
  { keys: ["game", "gaming", "console", "play"], category: "Gaming" },
  { keys: ["fitness", "gym", "health", "watch", "workout"], category: "Fitness" },
  { keys: ["home", "room", "desk", "kitchen", "lamp", "coffee", "tea"], category: "Home" },
  { keys: ["fashion", "wear", "jacket", "style", "clothes"], category: "Fashion" },
  { keys: ["headphone", "audio", "music", "focus", "travel"], category: "Electronics" },
  { keys: ["laptop", "study", "student", "creator", "work"], category: "Electronics" },
  { keys: ["dock", "usb", "setup", "workspace", "accessory"], category: "Accessories" },
];

const fillerWords = new Set([
  "some",
  "product",
  "products",
  "suggest",
  "recommend",
  "need",
  "want",
  "best",
  "good",
  "under",
  "below",
  "budget",
  "price",
  "with",
  "for",
  "here",
  "now",
]);

function getUsableProducts(products) {
  const usable = products.filter(
    (product) => Number(product.price) > 0 && Number(product.stock ?? product.countInStock ?? 1) > 0
  );
  return usable.length ? usable : products.filter((product) => Number(product.price) > 0);
}

function getRecommendationPool(products) {
  const retailProducts = products.filter((product) => product.category && product.category !== "General");
  return retailProducts.length >= 3 ? retailProducts : products;
}

function getQueryWords(query) {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !fillerWords.has(word) && !/^\d+$/.test(word));
}

function productScore(product, query, maxPrice, matchedCategory) {
  const haystack = [
    product.name,
    product.brand,
    product.category,
    product.description,
    ...(product.tags || []),
    ...(product.features || []),
  ]
    .join(" ")
    .toLowerCase();

  const words = getQueryWords(query);
  const textScore = words.reduce((sum, word) => sum + (haystack.includes(word) ? 8 : 0), 0);
  const categoryScore = matchedCategory && product.category === matchedCategory ? 22 : 0;
  const budgetScore = maxPrice && product.price <= maxPrice ? 18 + (1 - product.price / maxPrice) * 6 : 0;
  const ratingScore = (Number(product.rating) || 0) * 5;
  const reviewScore = Math.min(Number(product.reviews) || 0, 300) / 30;
  const discountScore = Math.max(0, (product.oldPrice || product.price) - product.price) / 15;
  const stockScore = Number(product.stock ?? product.countInStock ?? 0) > 0 ? 4 : -20;
  const catalogQualityScore = product.category === "General" ? -35 : 8;

  return (
    textScore +
    categoryScore +
    budgetScore +
    ratingScore +
    reviewScore +
    discountScore +
    stockScore +
    catalogQualityScore
  );
}

function extractBudget(text) {
  const match =
    text.match(/(?:under|below|less than|within|max|budget|price|cost|\$)\D*(\d+)/i) ||
    text.match(/(\d+)\s*(?:taka|tk|dollars|usd)/i) ||
    text.match(/\b(\d{2,})\b/);
  return match ? Number(match[1]) : null;
}

function getMatchedCategory(text) {
  const lower = text.toLowerCase();
  return needMap.find((need) => need.keys.some((key) => lower.includes(key)))?.category || null;
}

function sortByValue(products) {
  return [...products].sort((a, b) => {
    const aDiscount = (a.oldPrice || a.price) - a.price;
    const bDiscount = (b.oldPrice || b.price) - b.price;
    return b.rating - a.rating || bDiscount - aDiscount || a.price - b.price;
  });
}

function summarizePicks(products, budget) {
  if (!products.length) return "";
  const names = products.map((product) => `${product.name} (${formatCurrency(product.price)})`).join(", ");
  return budget ? `Best options under ${formatCurrency(budget)}: ${names}.` : `Best matching options: ${names}.`;
}

function getRecommendationText(picks, budget, matchedCategory) {
  const lead = picks[0];
  if (!lead) return "No matching products found. Try a higher budget or another category.";

  const scope = matchedCategory ? `${matchedCategory.toLowerCase()} ` : "";
  const budgetText = budget ? ` within ${formatCurrency(budget)}` : "";
  const reason = lead.rating > 0 ? `${lead.rating} stars` : "best available value";
  return `I found ${scope}picks${budgetText}. Start with ${lead.name}: ${formatCurrency(lead.price)}, ${reason}. ${summarizePicks(
    picks,
    budget
  )}`;
}

function getAuthorityReply(text) {
  const lower = text.toLowerCase();
  const asksOwner =
    /(who|what).*(discover|invented|made|created|built|developed|owner|authority|founder)/i.test(lower) ||
    /(owner|creator|developer|founder|authority).*(bot|website|site|novabot|nova mart|novamart)/i.test(lower);
  const asksSiteName =
    /(what|which).*(name).*(website|site|shop|store)/i.test(lower) || /(website|site).*(name)/i.test(lower);

  if (asksOwner) {
    return {
      text: "Mahbub Ul Alam Bhuiyan created me and owns this website. He is an EdTech engineer from UFTB.",
      products: [],
    };
  }

  if (asksSiteName) {
    return {
      text: "The website name is NovaMart.",
      products: [],
    };
  }

  return null;
}

function ProductMiniCard({ product, onAddToCart }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-surface shadow-sm">
      <div className="flex gap-3 p-3">
        <img
          src={product.image}
          alt={product.name}
          className="h-16 w-16 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 font-display text-sm font-bold text-slate-950 dark:text-white">
            {product.name}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {product.category}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-sm font-bold text-brand-600 tabular-nums dark:text-brand-300">
              {formatCurrency(product.price)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500 tabular-nums">
              <Star size={12} fill="currentColor" /> {product.rating}
            </span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 border-t text-xs font-bold">
        <Link
          to={`/products/${product._id}`}
          className="inline-flex h-9 items-center justify-center gap-1 text-slate-700 transition hover:bg-subtle dark:text-slate-200"
        >
          View <ChevronRight size={13} />
        </Link>
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 border-l text-brand-600 transition hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-500/15"
        >
          <ShoppingCart size={13} /> Add
        </button>
      </div>
    </div>
  );
}

function TicketMiniCard({ ticket }) {
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-emerald-500/25 bg-emerald-50/70 p-3.5 text-slate-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-100">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-600 text-white">
            <LifeBuoy size={14} />
          </span>
          <div>
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
              Support Ticket #{ticket.ticketId}
            </span>
            <p className="text-[11px] font-medium text-emerald-700/80 dark:text-emerald-300/80">
              Category: {ticket.category}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300">
          {ticket.status || "Open"}
        </span>
      </div>
      <p className="mt-2 text-xs text-emerald-900/80 dark:text-emerald-200/80">
        Support ID <strong className="font-bold">{ticket.ticketId}</strong> has been assigned to our care team.
      </p>
    </div>
  );
}

function OrderMiniCard({ order }) {
  const shortId = order._id?.toString().slice(-8).toUpperCase() || order._id;
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-sky-500/25 bg-sky-50/70 p-3.5 text-slate-800 dark:border-sky-500/30 dark:bg-sky-950/40 dark:text-sky-100">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-600 text-white">
            <Package size={14} />
          </span>
          <div>
            <span className="text-xs font-bold text-sky-900 dark:text-sky-200">
              Order #{shortId}
            </span>
            <p className="text-[11px] font-medium text-sky-700/80 tabular-nums dark:text-sky-300/80">
              Total: {formatCurrency(order.totalPrice || 0)}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-sky-600/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-700 dark:bg-sky-400/20 dark:text-sky-300">
          {order.status || "Processing"}
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-[11px] text-sky-800/80 dark:text-sky-200/80">
          Track real-time shipment
        </span>
        <Link
          to={`/orders/${order._id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline dark:text-sky-300"
        >
          Details <ChevronRight size={13} />
        </Link>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 rounded-xl border bg-surface px-3 py-2.5">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          animate={{ opacity: [0.35, 1, 0.35], y: [0, -2, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: index * 0.12 }}
          className="h-1.5 w-1.5 rounded-full bg-slate-500 dark:bg-slate-400"
        />
      ))}
    </div>
  );
}

export default function ProductAssistant() {
  const { addToCart } = useCart();
  const [open, setOpen] = useState(false);
  const [catalog, setCatalog] = useState(sampleProducts.map(normalizeProduct));
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "bot",
      text: "Hi, I'm NovaBot — your store & shopping assistant. Ask for product recommendations, shipping info, order status, or support.",
      products: sortByValue(sampleProducts.map(normalizeProduct)).slice(0, 2),
    },
  ]);
  const scrollRef = useRef(null);
  const sendMessageRef = useRef(null);

  useEffect(() => {
    function handleOpenNovaBot(e) {
      setOpen(true);
      if (e.detail?.prompt) {
        sendMessageRef.current?.(e.detail.prompt);
      }
    }
    window.addEventListener("open-novabot", handleOpenNovaBot);
    return () => window.removeEventListener("open-novabot", handleOpenNovaBot);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const { data } = await api.get("/api/products", {
          params: { limit: 100, sort: "newest" },
        });
        const products = (data?.data?.products || []).map(normalizeProduct);
        if (active && products.length > 0) setCatalog(products);
      } catch {
        if (active) setCatalog(sampleProducts.map(normalizeProduct));
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  const catalogFacts = useMemo(() => {
    const usableCatalog = getUsableProducts(catalog);
    const cheapest = [...usableCatalog].sort((a, b) => a.price - b.price)[0];
    const highest = [...usableCatalog].sort((a, b) => b.price - a.price)[0];
    const bestRated = [...usableCatalog].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)[0];
    const categories = [...new Set(usableCatalog.map((product) => product.category).filter(Boolean))];
    return { cheapest, highest, bestRated, categories, usableCatalog };
  }, [catalog]);

  function buildReply(rawText) {
    const text = rawText.trim();
    const lower = text.toLowerCase();
    const authorityReply = getAuthorityReply(text);
    const budget = extractBudget(text);
    const matchedCategory = getMatchedCategory(text);
    const usableCatalog = catalogFacts.usableCatalog;
    const recommendationPool = getRecommendationPool(usableCatalog);
    const wantsFree = /\b(free|zero|0)\b/i.test(text);
    const wantsRecommendation =
      /(suggest|recommend|need|want|looking|best|good|pick|option|buy|for|under|below|budget)/i.test(text);
    const wantsCheapest = /(lowest|cheapest|low price|least expensive)/i.test(text);

    if (authorityReply) return authorityReply;

    if (!usableCatalog.length && !wantsFree) {
      return {
        text: "Catalog items are loading or currently have no valid stock.",
        products: [],
      };
    }

    if (wantsFree) {
      const freeProducts = catalog.filter((product) => Number(product.price) === 0).slice(0, 3);
      return {
        text: freeProducts.length
          ? `Free products found: ${freeProducts.map((product) => product.name).join(", ")}.`
          : "No free products found.",
        products: freeProducts,
      };
    }

    if (wantsCheapest && !wantsRecommendation && catalogFacts.cheapest) {
      return {
        text: `${catalogFacts.cheapest.name} is our lowest-priced in-stock product at ${formatCurrency(
          catalogFacts.cheapest.price
        )}.`,
        products: [catalogFacts.cheapest],
      };
    }

    if (/(highest|expensive|premium|costliest)/i.test(text) && catalogFacts.highest) {
      return {
        text: `${catalogFacts.highest.name} is our flagship premium pick at ${formatCurrency(
          catalogFacts.highest.price
        )}.`,
        products: [catalogFacts.highest],
      };
    }

    if (/(best rated|top rated|rating|reviews|popular)/i.test(text) && catalogFacts.bestRated) {
      const picks = sortByValue(recommendationPool).slice(0, 3);
      return {
        text: `${picks[0].name} leads our customer ratings at ${picks[0].rating} stars (${picks[0].reviews} reviews).`,
        products: picks,
      };
    }

    if (/(category|categories|what.*sell|available)/i.test(text) && !wantsRecommendation) {
      return {
        text: `NovaMart stocks ${catalogFacts.categories.join(", ")}. Share a use case or budget and I'll narrow it down.`,
        products: sortByValue(usableCatalog).slice(0, 3),
      };
    }

    let candidates = recommendationPool;
    if (matchedCategory) candidates = candidates.filter((product) => product.category === matchedCategory);
    if (budget) candidates = candidates.filter((product) => product.price <= budget);

    if (budget && candidates.length === 0) {
      const nearest = [...recommendationPool].sort((a, b) => a.price - b.price).slice(0, 3);
      return {
        text: `No in-stock products found under ${formatCurrency(budget)}. Closest options start at ${formatCurrency(
          nearest[0]?.price
        )}.`,
        products: nearest,
      };
    }

    const ranked = candidates
      .map((product) => ({ product, score: productScore(product, text, budget, matchedCategory) }))
      .sort((a, b) => b.score - a.score)
      .map(({ product }) => product)
      .slice(0, 3);

    const picks = ranked.length ? ranked : sortByValue(recommendationPool).slice(0, 3);
    const lead = picks[0];

    if (budget || matchedCategory || wantsRecommendation || lower.includes("compare")) {
      return {
        text: getRecommendationText(picks, budget, matchedCategory),
        products: picks,
      };
    }

    return {
      text: lead
        ? `I'd start with ${lead.name} at ${formatCurrency(lead.price)} (${lead.rating} stars). Here are top related picks:`
        : "Try asking by product type, budget, or category.",
      products: picks,
    };
  }

  async function sendMessage(text = input) {
    const cleanText = text.trim();
    if (!cleanText || loading) return;

    setInput("");
    const userMsg = { id: crypto.randomUUID(), role: "user", text: cleanText };
    setMessages((current) => [...current, userMsg]);
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const { data } = await api.post("/api/assistant/chat", {
        message: cleanText,
        history,
      });

      if (data?.success && data?.data?.reply) {
        const botData = data.data;
        const normalizedProds = (botData.products || []).map(normalizeProduct);
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "bot",
            text: botData.reply,
            products: normalizedProds,
            ticket: botData.ticket || null,
            order: botData.order || null,
            tips: botData.tips || [],
          },
        ]);
        setLoading(false);
        return;
      }
      throw new Error("Assistant API response invalid");
    } catch {
      const reply = buildReply(cleanText);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: reply.text,
          products: reply.products,
          tips: [],
        },
      ]);
      setLoading(false);
    }
  }

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  });

  function deleteMessage(messageId) {
    setMessages((current) => current.filter((message) => message.id !== messageId));
  }

  return (
    <div className="fixed bottom-5 right-4 z-[110] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="surface-card mb-3 flex h-[min(660px,calc(100vh-7.5rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl shadow-premium sm:w-[400px]"
            aria-label="NovaBot Shopping Assistant"
          >
            <div className="flex items-center justify-between gap-3 border-b bg-[#060818] px-4 py-3.5 text-white">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
                  <Bot size={20} />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-white">NovaBot</p>
                  <p className="line-clamp-1 text-xs text-slate-300">
                    Shopping & Store Agent
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Minimize NovaBot"
              >
                <Minus size={17} />
              </button>
            </div>

            <div className="border-b bg-subtle/70 px-3.5 py-2.5">
              <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="shrink-0 cursor-pointer rounded-full border bg-surface px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-500 hover:text-brand-600 dark:text-slate-200 dark:hover:text-brand-300"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-canvas/70 p-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`group/message relative max-w-[88%] ${
                      message.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    {message.id !== "welcome" && (
                      <button
                        type="button"
                        onClick={() => deleteMessage(message.id)}
                        className={`absolute -top-2 z-10 grid h-6 w-6 place-items-center rounded-full border bg-surface text-slate-500 opacity-0 shadow-sm transition hover:text-rose-600 focus:opacity-100 group-hover/message:opacity-100 ${
                          message.role === "user" ? "-left-2" : "-right-2"
                        }`}
                        aria-label="Delete message"
                      >
                        <X size={12} />
                      </button>
                    )}

                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        message.role === "user"
                          ? "bg-brand-600 text-white dark:bg-brand-500"
                          : "border bg-surface text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {message.text}
                    </div>

                    {message.products?.length > 0 && (
                      <div className="mt-2.5 grid gap-2">
                        {message.products.map((product) => (
                          <ProductMiniCard
                            key={`${message.id}-${product._id}`}
                            product={product}
                            onAddToCart={addToCart}
                          />
                        ))}
                      </div>
                    )}

                    {message.tips?.length > 0 && (
                      <div className="mt-2.5 rounded-xl border border-amber-500/25 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-400/25 dark:bg-amber-950/35 dark:text-amber-200">
                        <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                          <Sparkles size={13} />
                          <span>Shopping Tip</span>
                        </div>
                        <ul className="mt-1 list-disc space-y-1 pl-4">
                          {message.tips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {message.ticket && <TicketMiniCard ticket={message.ticket} />}
                    {message.order && <OrderMiniCard order={message.order} />}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <TypingDots />
                </div>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="border-t bg-surface p-3"
            >
              <label className="flex min-h-11 items-center gap-2 rounded-xl border bg-canvas px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/25">
                <Search size={16} className="shrink-0 text-slate-400" />
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask: gift under ৳200, return policy..."
                  aria-label="Message NovaBot"
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
                />
                <button
                  type="submit"
                  className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg bg-brand-600 text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-brand-500"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                >
                  <Send size={15} />
                </button>
              </label>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((current) => !current)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        className="group relative ml-auto flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl bg-slate-950 text-white shadow-premium transition hover:bg-brand-600 dark:bg-white dark:text-slate-950 dark:hover:bg-brand-500 dark:hover:text-white"
        aria-label={open ? "Close NovaBot assistant" : "Open NovaBot assistant"}
      >
        <span className="pointer-events-none absolute -left-32 top-1/2 hidden -translate-y-1/2 rounded-xl border bg-surface px-3 py-1.5 text-xs font-bold text-slate-800 opacity-0 shadow-soft transition group-hover:opacity-100 dark:text-slate-100 sm:block">
          Ask NovaBot
        </span>
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && (
          <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white ring-2 ring-canvas dark:bg-brand-500">
            <Sparkles size={11} />
          </span>
        )}
      </motion.button>
    </div>
  );
}
