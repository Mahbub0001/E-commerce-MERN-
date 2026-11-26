import { AnimatePresence, motion } from "framer-motion";
import { Filter, Search, ShoppingCart, SlidersHorizontal, Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import Pagination from "../components/common/Pagination";
import ProductCard from "../components/product/ProductCard";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import { formatCurrency } from "../utils/formatCurrency";
import { normalizeProduct } from "../utils/normalizeProduct";

const sortOptions = [
  { label: "Newest Arrivals", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Top Rated", value: "rating_desc" },
];

const ratingOptions = [4.5, 4, 3.5, 3];
const fallbackCategories = [
  "All",
  "Electronics",
  "Fashion",
  "Fitness",
  "Gaming",
  "Home",
  "Accessories",
  "Beauty & Skincare",
  "Audio & Studio",
  "Kitchen & Gourmet",
  "Books & Stationery",
];
const DEFAULT_MAX_PRICE = 3000;

function SkeletonGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="surface-card overflow-hidden rounded-2xl">
          <div className="aspect-[4/3] animate-pulse bg-subtle" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-24 animate-pulse rounded-full bg-subtle" />
            <div className="h-5 w-3/4 animate-pulse rounded-full bg-subtle" />
            <div className="h-4 w-28 animate-pulse rounded-full bg-subtle" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-subtle" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FilterPanel({
  filters,
  setFilters,
  onCategoryChange,
  setPagination,
  clearFilters,
  categories,
  maxPrice,
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Category
        </p>
        <div className="grid gap-1.5">
          {categories.map((category) => {
            const isSelected =
              (filters.category || "All").trim().toLowerCase() === category.trim().toLowerCase();
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  isSelected
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-700 hover:bg-subtle dark:text-slate-300"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t pt-5">
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor="price-range-slider"
            className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Max Price
          </label>
          <span className="text-sm font-bold text-slate-950 tabular-nums dark:text-white">
            {formatCurrency(filters.priceRange)}
          </span>
        </div>
        <input
          id="price-range-slider"
          type="range"
          min="0"
          max={maxPrice}
          step="25"
          value={filters.priceRange}
          onChange={(event) => {
            const priceRange = Number(event.target.value);
            setFilters((current) => ({ ...current, priceRange }));
            setPagination((prev) => ({ ...prev, page: 1 }));
          }}
          className="w-full cursor-pointer accent-brand-600"
        />
        <div className="mt-1.5 flex justify-between text-xs font-medium text-slate-500 tabular-nums">
          <span>{formatCurrency(0)}</span>
          <span>{formatCurrency(maxPrice)}</span>
        </div>
      </div>

      <div className="border-t pt-5">
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Customer Rating
        </p>
        <div className="grid gap-1.5">
          <button
            type="button"
            onClick={() => {
              setFilters((current) => ({ ...current, rating: 0 }));
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            className={`cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
              filters.rating === 0
                ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-700 hover:bg-subtle dark:text-slate-300"
            }`}
          >
            All ratings
          </button>
          {ratingOptions.map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => {
                setFilters((current) => ({ ...current, rating }));
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                filters.rating === rating
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-700 hover:bg-subtle dark:text-slate-300"
              }`}
            >
              <Star size={14} fill="currentColor" className="text-amber-500" />
              <span className="tabular-nums">{rating}+ stars</span>
            </button>
          ))}
        </div>
      </div>

      <Button variant="secondary" onClick={clearFilters} className="w-full">
        Reset all filters
      </Button>
    </div>
  );
}

export default function Products() {
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("q") || "";
  const categoryFromUrl = searchParams.get("category") || "All";
  const sortFromUrl = searchParams.get("sort") || "newest";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [products, setProducts] = useState([]);
  const [availableCategories, setAvailableCategories] = useState(fallbackCategories);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 12 });
  const [filters, setFilters] = useState({
    search: queryFromUrl,
    category: categoryFromUrl,
    priceRange: DEFAULT_MAX_PRICE,
    rating: 0,
    sort: sortFromUrl,
  });

  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const { data } = await api.get("/api/products/categories");
        if (isMounted && Array.isArray(data?.data) && data.data.length > 0) {
          const map = new Map();
          map.set("all", "All");
          data.data.forEach((c) => {
            if (c) map.set(c.toLowerCase(), c);
          });
          fallbackCategories.forEach((c) => {
            if (c && !map.has(c.toLowerCase())) {
              map.set(c.toLowerCase(), c);
            }
          });
          setAvailableCategories(Array.from(map.values()));
        }
      } catch {
        // Fallback categories remain active
      }
    }
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        setQuickView(null);
        setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function fetchProducts() {
    setLoading(true);
    setError("");
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        sort: filters.sort,
      };

      if (filters.search && filters.search.trim()) {
        params.keyword = filters.search.trim();
      }
      if (filters.category && filters.category.trim().toLowerCase() !== "all") {
        params.category = filters.category.trim();
      }
      if (filters.priceRange > 0 && filters.priceRange < DEFAULT_MAX_PRICE) {
        params.maxPrice = filters.priceRange;
      }
      if (filters.rating > 0) {
        params.rating = filters.rating;
      }

      const { data } = await api.get("/api/products", { params });
      const payload = data?.data || {};
      const rows = (payload.products || []).map(normalizeProduct);
      setProducts(rows);

      const serverPagination = payload.pagination || {
        page: 1,
        pages: 1,
        total: rows.length,
        limit: pagination.limit,
      };
      setPagination((prev) => ({ ...prev, ...serverPagination }));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, [
    pagination.page,
    pagination.limit,
    filters.search,
    filters.category,
    filters.priceRange,
    filters.rating,
    filters.sort,
  ]);

  useEffect(() => {
    setFilters((current) => ({
      ...current,
      search: queryFromUrl,
      category: categoryFromUrl || "All",
      sort: sortFromUrl || "newest",
    }));
    setPagination((current) => ({ ...current, page: 1 }));
  }, [queryFromUrl, categoryFromUrl, sortFromUrl]);

  function handleCategoryChange(category) {
    setFilters((current) => ({ ...current, category }));
    setPagination((prev) => ({ ...prev, page: 1 }));
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!category || category === "All") {
        next.delete("category");
      } else {
        next.set("category", category);
      }
      return next;
    });
  }

  function handleSearchChange(next) {
    setFilters((current) => ({ ...current, search: next }));
    setPagination((prev) => ({ ...prev, page: 1 }));
    setSearchParams((prev) => {
      const nextParams = new URLSearchParams(prev);
      if (next.trim()) {
        nextParams.set("q", next.trim());
      } else {
        nextParams.delete("q");
      }
      return nextParams;
    });
  }

  function clearFilters() {
    setFilters({
      search: "",
      category: "All",
      priceRange: DEFAULT_MAX_PRICE,
      rating: 0,
      sort: "newest",
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
    setSearchParams({});
  }

  const hasActiveFilters =
    filters.category !== "All" ||
    Boolean(filters.search.trim()) ||
    filters.priceRange < DEFAULT_MAX_PRICE ||
    filters.rating > 0;

  return (
    <PageTransition>
      <section className="container-pad py-8 pb-16 sm:py-10">
        {/* Storefront Catalog Header */}
        <div className="mb-8 flex flex-col gap-5 border-b pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-600 dark:text-brand-300">
              NovaMart Catalog
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold text-slate-950 dark:text-white sm:text-5xl">
              {filters.category !== "All" ? filters.category : "All Products"}
            </h1>
            <p className="mt-2 text-sm text-slate-600 tabular-nums dark:text-slate-400">
              {loading
                ? "Updating catalog..."
                : `${pagination.total || products.length} curated products available`}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] lg:min-w-[500px]">
            <label className="relative block">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                value={filters.search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Filter by product or brand..."
                aria-label="Search products"
                className="h-12 w-full rounded-xl border bg-surface pl-10 pr-4 text-sm text-slate-950 outline-none transition focus:border-brand-500 dark:text-white"
              />
            </label>
            <select
              value={filters.sort}
              aria-label="Sort products"
              onChange={(event) => {
                const nextSort = event.target.value;
                setFilters((current) => ({ ...current, sort: nextSort }));
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="h-12 cursor-pointer rounded-xl border bg-surface px-4 text-sm font-semibold text-slate-900 outline-none focus:border-brand-500 dark:text-white"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Pill Bar */}
        {hasActiveFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Active filters:</span>
            {filters.category !== "All" && (
              <button
                type="button"
                onClick={() => handleCategoryChange("All")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-surface px-3 py-1 text-xs font-semibold text-slate-800 hover:border-rose-300 dark:text-slate-200"
              >
                {filters.category} <X size={12} />
              </button>
            )}
            {filters.search.trim() && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-surface px-3 py-1 text-xs font-semibold text-slate-800 hover:border-rose-300 dark:text-slate-200"
              >
                "{filters.search.trim()}" <X size={12} />
              </button>
            )}
            {filters.priceRange < DEFAULT_MAX_PRICE && (
              <button
                type="button"
                onClick={() => setFilters((c) => ({ ...c, priceRange: DEFAULT_MAX_PRICE }))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-surface px-3 py-1 text-xs font-semibold text-slate-800 hover:border-rose-300 dark:text-slate-200"
              >
                Max {formatCurrency(filters.priceRange)} <X size={12} />
              </button>
            )}
            {filters.rating > 0 && (
              <button
                type="button"
                onClick={() => setFilters((c) => ({ ...c, rating: 0 }))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border bg-surface px-3 py-1 text-xs font-semibold text-slate-800 hover:border-rose-300 dark:text-slate-200"
              >
                {filters.rating}+ stars <X size={12} />
              </button>
            )}
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 cursor-pointer text-xs font-bold text-brand-600 hover:underline dark:text-brand-300"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Mobile Filter Trigger */}
        <div className="mb-5 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white dark:bg-white dark:text-slate-950"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <span className="text-sm font-semibold text-slate-500 tabular-nums">
            {pagination.total || products.length} results
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="surface-card sticky top-24 rounded-2xl p-5">
              <div className="mb-5 flex items-center gap-2.5 border-b pb-4">
                <Filter size={17} className="text-brand-600 dark:text-brand-300" />
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Filters
                </h2>
              </div>
              <FilterPanel
                filters={filters}
                setFilters={setFilters}
                onCategoryChange={handleCategoryChange}
                setPagination={setPagination}
                clearFilters={clearFilters}
                categories={availableCategories}
                maxPrice={DEFAULT_MAX_PRICE}
              />
            </div>
          </aside>

          {/* Product Results Grid */}
          <div>
            {loading ? (
              <SkeletonGrid />
            ) : error ? (
              <div className="surface-card rounded-2xl p-10 text-center">
                <h2 className="font-display text-2xl font-bold text-rose-600">
                  Failed to load products
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
                <Button className="mt-5" onClick={fetchProducts}>
                  Retry
                </Button>
              </div>
            ) : products.length === 0 ? (
              <div className="surface-card rounded-2xl p-12 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <Search size={24} />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-slate-950 dark:text-white">
                  No matching products
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                  Try widening your price limit, switching categories, or clearing the search term.
                </p>
                <Button onClick={clearFilters} className="mt-6">
                  Reset filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onQuickView={setQuickView}
                    />
                  ))}
                </div>

                <Pagination
                  className="mt-8 border-t pt-6"
                  currentPage={pagination.page}
                  totalPages={pagination.pages || 1}
                  totalItems={pagination.total}
                  pageSize={pagination.limit}
                  onPageChange={(nextPage) => {
                    setPagination((prev) => ({ ...prev, page: nextPage }));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-[110] bg-slate-950/55 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              className="fixed inset-x-0 bottom-0 z-[120] max-h-[86vh] overflow-y-auto rounded-t-3xl border-t bg-surface p-5 shadow-premium lg:hidden"
              aria-label="Filter products drawer"
            >
              <div className="mb-5 flex items-center justify-between border-b pb-4">
                <h2 className="font-display text-xl font-bold">Filters</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                  className="grid h-10 w-10 place-items-center rounded-full bg-subtle text-slate-700 dark:text-slate-200"
                >
                  <X size={18} />
                </button>
              </div>
              <FilterPanel
                filters={filters}
                setFilters={setFilters}
                onCategoryChange={handleCategoryChange}
                setPagination={setPagination}
                clearFilters={clearFilters}
                categories={availableCategories}
                maxPrice={DEFAULT_MAX_PRICE}
              />
              <Button onClick={() => setDrawerOpen(false)} className="mt-5 w-full">
                View {pagination.total || products.length} results
              </Button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Enhanced Quick View Modal */}
      <AnimatePresence>
        {quickView && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={() => setQuickView(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${quickView.name}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ duration: 0.18 }}
              onClick={(event) => event.stopPropagation()}
              className="surface-card w-full max-w-3xl overflow-hidden rounded-3xl"
            >
              <div className="grid md:grid-cols-2">
                <div className="bg-subtle">
                  <img
                    src={quickView.image}
                    alt={quickView.name}
                    className="h-full min-h-72 w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-brand-600 dark:text-brand-300">
                          {quickView.category}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
                          {quickView.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuickView(null)}
                        aria-label="Close quick view"
                        className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-subtle text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-sm">
                      <Star size={16} fill="currentColor" className="text-amber-500" />
                      <span className="font-bold tabular-nums">{quickView.rating}</span>
                      <span className="text-slate-500 tabular-nums">
                        ({quickView.reviews ?? quickView.numReviews ?? 0} reviews)
                      </span>
                    </div>

                    <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {quickView.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t pt-5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-3xl font-bold text-slate-950 tabular-nums dark:text-white">
                        {formatCurrency(quickView.price)}
                      </span>
                      {quickView.oldPrice > quickView.price && (
                        <span className="text-base text-slate-400 line-through tabular-nums">
                          {formatCurrency(quickView.oldPrice)}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      <Button
                        type="button"
                        onClick={() => {
                          addToCart(quickView, 1);
                          setQuickView(null);
                        }}
                        className="w-full"
                      >
                        <ShoppingCart size={16} /> Add to cart
                      </Button>
                      <Button
                        as={Link}
                        to={`/products/${quickView._id}`}
                        variant="secondary"
                        onClick={() => setQuickView(null)}
                        className="w-full"
                      >
                        Full Details
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
