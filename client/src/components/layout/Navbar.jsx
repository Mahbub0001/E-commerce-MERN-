import { AnimatePresence, motion } from "framer-motion";
import { Clock3, Heart, Menu, Moon, Search, ShoppingCart, Sun, User, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useTheme } from "../../context/ThemeContext";
import { useWishlist } from "../../context/WishlistContext";
import api from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";
import { normalizeProduct } from "../../utils/normalizeProduct";

const RECENT_SEARCH_KEY = "novamart_recent_searches";
const POPULAR_SEARCHES = ["headphones", "smartwatch", "skincare", "espresso", "gaming"];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCH_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { count } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const navItems = useMemo(() => {
    const base = [
      { label: "Home", to: "/" },
      { label: "Shop", to: "/products" },
      { label: "Deals", to: "/#deals" },
    ];
    if (user) base.push({ label: "Orders", to: "/orders" });
    if (isAdmin) base.push({ label: "Admin", to: "/admin" });
    return base;
  }, [user, isAdmin]);

  const trimmedQuery = searchText.trim();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const id = requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [searchOpen]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen || trimmedQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const { data } = await api.get("/api/products/search", { params: { keyword: trimmedQuery } });
        const rows = (data?.data || []).map(normalizeProduct).slice(0, 6);
        setSuggestions(rows);
      } catch {
        setSuggestions([]);
      } finally {
        setSearchLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [trimmedQuery, searchOpen]);

  function saveRecent(query) {
    const next = [query, ...recentSearches.filter((item) => item !== query)].slice(0, 6);
    setRecentSearches(next);
    localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
  }

  function clearRecent() {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCH_KEY);
  }

  function submitSearch(queryValue) {
    const query = queryValue.trim();
    setSearchOpen(false);
    if (!query) {
      navigate("/products");
      return;
    }
    saveRecent(query);
    navigate(`/products?q=${encodeURIComponent(query)}`);
  }

  const showEmptyState = useMemo(
    () => trimmedQuery.length >= 2 && !searchLoading && suggestions.length === 0,
    [trimmedQuery, searchLoading, suggestions.length]
  );

  const linkClass = ({ isActive }) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-[var(--text-primary)] text-[var(--bg-surface)]"
        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
    }`;

  function handleNavClick(event, item) {
    if (item.to === "/#deals") {
      event.preventDefault();
      setOpen(false);
      if (location.pathname === "/") {
        document.getElementById("deals")?.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/#deals");
      }
    }
  }

  return (
    <header
      className={`sticky top-0 z-[100] border-b bg-[var(--bg-canvas)]/90 backdrop-blur-xl transition-shadow duration-200 ${
        scrolled
          ? "shadow-soft border-[var(--border-subtle)]"
          : "border-transparent"
      }`}
    >
      <div className="container-pad flex h-16 items-center justify-between gap-3 sm:h-[72px]">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--text-primary)] font-display text-base font-bold text-[var(--bg-surface)]">
            N
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
            NovaMart
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            if (item.to === "/#deals") {
              const dealsActive = location.pathname === "/" && location.hash === "#deals";
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => handleNavClick(e, item)}
                  className={linkClass({ isActive: dealsActive })}
                >
                  {item.label}
                </Link>
              );
            }
            return (
              <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search products"
            className="hidden h-10 items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--text-secondary)]/30 hover:text-[var(--text-primary)] md:inline-flex"
          >
            <Search size={15} />
            <span>Search...</span>
            <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--text-secondary)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open search"
            className="grid h-11 w-11 place-items-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] md:hidden"
          >
            <Search size={20} />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="grid h-11 w-11 place-items-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistItems.length} items)`}
            className="relative grid h-11 w-11 place-items-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <Heart size={19} />
            {wishlistItems.length > 0 && (
              <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ember-500 px-1 text-[10px] font-bold text-white tabular-nums">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping cart (${count} items)`}
            className="relative grid h-11 w-11 place-items-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <ShoppingCart size={19} />
            {count > 0 && (
              <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white tabular-nums dark:bg-brand-500">
                {count}
              </span>
            )}
          </Link>

          <Link
            to={user ? "/profile" : "/login"}
            aria-label={user ? "Account profile" : "Sign in"}
            className="hidden h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:inline-flex"
          >
            <User size={19} />
            <span className="hidden xl:inline">{user ? user.name?.split(" ")[0] || "Account" : "Sign in"}</span>
          </Link>

          {user && (
            <button
              type="button"
              onClick={logout}
              className="hidden rounded-full px-3.5 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:inline-flex"
            >
              Sign out
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid h-11 w-11 place-items-center rounded-full text-slate-700 transition hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t bg-surface lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="container-pad grid gap-1.5 py-4">
              {[...navItems, { label: user ? "Profile" : "Sign in", to: user ? "/profile" : "/login" }].map(
                (item) => {
                  if (item.to === "/#deals") {
                    const dealsActive = location.pathname === "/" && location.hash === "#deals";
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={(e) => handleNavClick(e, item)}
                        className={linkClass({ isActive: dealsActive })}
                      >
                        {item.label}
                      </Link>
                    );
                  }
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setOpen(false)}
                      className={linkClass}
                    >
                      {item.label}
                    </NavLink>
                  );
                }
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="mt-1 rounded-full px-4 py-2 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  Sign out
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[120] grid place-items-start bg-slate-950/60 p-4 pt-20 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Search catalog"
          >
            <motion.div
              initial={{ y: -10, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -10, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              onClick={(event) => event.stopPropagation()}
              className="surface-card mx-auto w-full max-w-2xl overflow-hidden rounded-2xl p-4 sm:p-5"
            >
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submitSearch(searchText);
                }}
                className="flex items-center gap-2 border-b pb-3"
              >
                <Search size={18} className="shrink-0 text-slate-400" />
                <input
                  ref={searchInputRef}
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search headphones, espresso, skincare, mechanical keyboard..."
                  aria-label="Search query"
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm font-medium text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText("")}
                    aria-label="Clear search query"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-subtle hover:text-slate-700 dark:hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700 dark:bg-brand-500"
                >
                  Search
                </button>
              </form>

              <div className="mt-4 max-h-80 overflow-y-auto pr-1">
                {trimmedQuery.length < 2 ? (
                  <div className="space-y-4">
                    {recentSearches.length > 0 && (
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-500">Recent searches</span>
                          <button
                            type="button"
                            onClick={clearRecent}
                            className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          >
                            Clear
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {recentSearches.map((query) => (
                            <button
                              key={query}
                              type="button"
                              onClick={() => submitSearch(query)}
                              className="inline-flex items-center gap-1.5 rounded-full border bg-subtle px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 dark:text-slate-200"
                            >
                              <Clock3 size={12} /> {query}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="mb-2 block text-xs font-semibold text-slate-500">Popular searches</span>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_SEARCHES.map((query) => (
                          <button
                            key={query}
                            type="button"
                            onClick={() => submitSearch(query)}
                            className="rounded-full border bg-surface px-3.5 py-1.5 text-xs font-semibold capitalize text-slate-700 transition hover:border-brand-500 hover:text-brand-600 dark:text-slate-200 dark:hover:text-brand-300"
                          >
                            {query}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : searchLoading ? (
                  <div className="grid gap-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-14 animate-pulse rounded-xl bg-subtle" />
                    ))}
                  </div>
                ) : showEmptyState ? (
                  <div className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">
                    No matching products found for "{trimmedQuery}".
                  </div>
                ) : (
                  <div className="grid gap-1.5">
                    {suggestions.map((product) => (
                      <button
                        key={product._id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/products/${product._id}`);
                        }}
                        className="flex items-center justify-between gap-3 rounded-xl p-2 text-left transition hover:bg-subtle"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-11 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-950 dark:text-white">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">{product.category}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-bold text-brand-600 tabular-nums dark:text-brand-300">
                          {formatCurrency(product.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
