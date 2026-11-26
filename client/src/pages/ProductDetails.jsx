import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  Lock,
  MessageSquare,
  Minus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import FrequentlyBoughtTogether from "../components/product/FrequentlyBoughtTogether";
import ProductCard from "../components/product/ProductCard";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import api from "../services/api";
import { formatCurrency } from "../utils/formatCurrency";
import { normalizeProduct } from "../utils/normalizeProduct";

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

function buildGallery(product) {
  if (product?.images?.length) return product.images;
  return [
    `${product.image}`,
    `${product.image}&sat=-15`,
    `${product.image}&hue=12`,
    `${product.image}&contrast=5`,
  ];
}

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [bundle, setBundle] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedPulse, setAddedPulse] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  async function fetchProduct() {
    setIsLoading(true);
    setError("");
    setBundle(null);

    try {
      let data;
      try {
        const byId = await api.get(`/api/products/${id}`);
        data = byId.data?.data;
      } catch {
        const bySlug = await api.get(`/api/products/slug/${id}`);
        data = bySlug.data?.data;
      }

      const normalized = normalizeProduct(data);
      setProduct(normalized);
      setQuantity(1);
      setActiveImage(0);

      try {
        const recRes = await api.get(`/api/products/${normalized._id}/recommendations`);
        const recData = recRes.data?.data;
        if (recData) {
          if (Array.isArray(recData.related)) {
            setRelated(recData.related.map(normalizeProduct));
          }
          if (recData.bundle) {
            setBundle(recData.bundle);
          }
        }
      } catch {
        const relatedRes = await api.get("/api/products", {
          params: { category: normalized.category, limit: 4, sort: "newest" },
        });
        const relatedRows = (relatedRes.data?.data?.products || [])
          .map(normalizeProduct)
          .filter((item) => item._id !== normalized._id)
          .slice(0, 4);
        setRelated(relatedRows);
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        setProduct(null);
      } else {
        setError(err?.response?.data?.message || "Failed to load product.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const gallery = product ? buildGallery(product) : [];
  const discountPercent =
    product && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const stockText =
    product?.stock > 25
      ? "In stock, ready to ship"
      : product?.stock > 0
        ? `Only ${product.stock} left in stock`
        : "Out of stock";

  const reviews = useMemo(() => product?.reviewsList || [], [product]);

  const ratingCounts = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const val = Math.min(5, Math.max(1, Math.round(r.rating || 0)));
      if (counts[val] !== undefined) counts[val]++;
    }
    return counts;
  }, [reviews]);

  const hasReviewed = useMemo(() => {
    if (!user || !reviews.length) return false;
    return reviews.some((r) => (r.user?._id || r.user)?.toString() === user._id?.toString());
  }, [user, reviews]);

  function onAddToCart() {
    if (!product || product.stock <= 0) return;
    addToCart(product, quantity);
    setAddedPulse(true);
    setTimeout(() => setAddedPulse(false), 1600);
  }

  function onBuyNow() {
    if (!product || product.stock <= 0) return;
    addToCart(product, quantity);
    navigate("/checkout");
  }

  function updateQuantity(next) {
    if (!product) return;
    setQuantity(Math.max(1, Math.min(product.stock, next)));
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!comment.trim()) {
      setReviewError("Please enter your review feedback.");
      return;
    }

    setIsSubmittingReview(true);
    setReviewError("");
    setReviewSuccess("");

    try {
      const res = await api.post(`/api/products/${product._id}/reviews`, {
        rating,
        comment: comment.trim(),
      });

      const updated = normalizeProduct(res.data?.data);
      setProduct(updated);
      setComment("");
      setReviewSuccess("Thank you! Your review has been published.");
    } catch (err) {
      setReviewError(err?.response?.data?.message || "Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  }

  if (isLoading) {
    return (
      <PageTransition>
        <section className="container-pad py-12">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="surface-card h-[480px] animate-pulse rounded-3xl" />
            <div className="surface-card h-[480px] animate-pulse rounded-3xl" />
          </div>
        </section>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <section className="container-pad py-20 text-center">
          <div className="surface-card mx-auto max-w-xl rounded-2xl p-10">
            <h1 className="font-display text-3xl font-bold text-rose-600">Failed to load product</h1>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{error}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={fetchProduct}>Retry</Button>
              <Button as={Link} variant="secondary" to="/products">
                Back to catalog
              </Button>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  if (!product) {
    return (
      <PageTransition>
        <section className="container-pad py-20">
          <div className="surface-card mx-auto max-w-xl rounded-2xl p-10 text-center">
            <p className="text-sm font-bold text-rose-500">404</p>
            <h1 className="mt-2 font-display text-3xl font-bold">Product not found</h1>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              The requested product is unavailable or has been removed from the catalog.
            </p>
            <Button as={Link} to="/products" className="mt-6">
              Browse products
            </Button>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="container-pad py-6 pb-12 sm:py-10">
        {/* Breadcrumb Trail */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-slate-950 dark:hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-slate-950 dark:hover:text-white">
            Shop
          </Link>
          <span>/</span>
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-slate-950 dark:hover:text-white"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-slate-900 dark:text-white">
            {product.name}
          </span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
          {/* Left Gallery & Details */}
          <div className="space-y-4">
            <div className="surface-card group relative overflow-hidden rounded-3xl p-2 sm:p-3">
              <img
                src={gallery[activeImage]}
                alt={product.name}
                className="aspect-square w-full rounded-2xl object-cover transition duration-500 ease-out group-hover:scale-105"
              />
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => setActiveImage((prev) => (prev === 0 ? gallery.length - 1 : prev - 1))}
                className="absolute left-5 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-white/90 text-slate-800 shadow-md transition hover:bg-white dark:border-white/15 dark:bg-slate-950/85 dark:text-white"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => setActiveImage((prev) => (prev === gallery.length - 1 ? 0 : prev + 1))}
                className="absolute right-5 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-white/90 text-slate-800 shadow-md transition hover:bg-white dark:border-white/15 dark:bg-slate-950/85 dark:text-white"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {gallery.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  aria-label={`View image ${index + 1}`}
                  onClick={() => setActiveImage(index)}
                  className={`cursor-pointer overflow-hidden rounded-xl border-2 bg-surface transition ${
                    activeImage === index
                      ? "border-brand-600 dark:border-brand-400"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="h-20 w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="surface-card rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Description
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {product.description}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Specifications & Highlights
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {(product.features?.length
                  ? product.features
                  : [
                      "Precision-crafted materials for everyday durability",
                      "Tested for performance, ergonomics, and reliability",
                      "Minimalist finish engineered to fit clean setups",
                      "Protected by NovaMart 30-day return coverage",
                    ]
                ).map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Purchase Console */}
          <aside className="lg:sticky lg:top-24">
            <div className="surface-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-300">
                  {product.category}
                </p>
                {product.brand && (
                  <span className="rounded-full bg-subtle px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {product.brand}
                  </span>
                )}
              </div>

              <h1 className="mt-2 font-display text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <Star fill="currentColor" size={16} className="text-amber-500" />
                <span className="font-bold text-slate-950 tabular-nums dark:text-white">
                  {(product.rating || 0).toFixed(1)}
                </span>
                <span className="text-slate-500 tabular-nums dark:text-slate-400">
                  ({product.numReviews || reviews.length || 0} reviews)
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y py-5">
                <span className="font-display text-4xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {formatCurrency(product.price)}
                </span>
                {product.oldPrice > product.price && (
                  <span className="text-lg text-slate-400 line-through tabular-nums">
                    {formatCurrency(product.oldPrice)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="rounded-full bg-ember-500 px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                    Save {discountPercent}%
                  </span>
                )}
              </div>

              <p
                className={`mt-4 text-sm font-semibold ${
                  product.stock > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-500"
                }`}
              >
                {stockText}
              </p>

              <div className="mt-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quantity
                </p>
                <div className="inline-flex items-center rounded-xl border bg-canvas p-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(quantity - 1)}
                    aria-label="Decrease quantity"
                    className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-slate-700 transition hover:bg-surface dark:text-slate-200"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(quantity + 1)}
                    aria-label="Increase quantity"
                    className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-slate-700 transition hover:bg-surface dark:text-slate-200"
                  >
                    <PlusIcon />
                  </button>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <Button
                  className="min-h-12 w-full justify-center"
                  onClick={onAddToCart}
                  disabled={product.stock <= 0}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {addedPulse ? (
                      <motion.span
                        key="added"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Sparkles size={16} /> Added to cart
                      </motion.span>
                    ) : (
                      <motion.span
                        key="default"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="inline-flex items-center gap-2"
                      >
                        <ShoppingCart size={16} /> Add to cart
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="secondary"
                    className="min-h-11 w-full justify-center"
                    onClick={onBuyNow}
                    disabled={product.stock <= 0}
                  >
                    Buy now
                  </Button>
                  <Button
                    variant="secondary"
                    className="min-h-11 w-full justify-center"
                    onClick={() => toggleWishlist(product)}
                  >
                    <Heart
                      size={16}
                      fill={isWishlisted(product._id) ? "currentColor" : "none"}
                      className={isWishlisted(product._id) ? "text-rose-500" : ""}
                    />
                    {isWishlisted(product._id) ? "Saved" : "Wishlist"}
                  </Button>
                </div>
              </div>

              <div className="mt-6 space-y-3 rounded-2xl border bg-canvas p-4 text-sm">
                <div className="flex items-start gap-3">
                  <Truck size={17} className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300" />
                  <div>
                    <p className="font-bold text-slate-950 dark:text-white">Free delivery over {formatCurrency(250)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Standard express shipping arrives in 3-5 business days.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border-t pt-3">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300" />
                  <div>
                    <p className="font-bold text-slate-950 dark:text-white">30-day guarantee</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Hassle-free returns with instant refund processing.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {bundle && (
        <div className="container-pad pb-12">
          <FrequentlyBoughtTogether bundle={bundle} />
        </div>
      )}

      {/* Customer Reviews Section */}
      <section className="container-pad pb-16">
        <div className="surface-card rounded-3xl p-6 sm:p-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Star size={20} fill="currentColor" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                Customer Reviews
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Verified feedback and ratings from NovaMart shoppers
              </p>
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
            <div className="h-fit rounded-2xl border bg-canvas p-6">
              <div className="border-b pb-6 text-center">
                <div className="font-display text-5xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {(product.rating || 0).toFixed(1)}
                </div>
                <div className="mt-2 flex items-center justify-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      fill={star <= Math.round(product.rating || 0) ? "currentColor" : "none"}
                      className={
                        star <= Math.round(product.rating || 0)
                          ? "text-amber-400"
                          : "text-slate-300 dark:text-slate-700"
                      }
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                  Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = ratingCounts[stars] || 0;
                  const percent = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                  return (
                    <div key={stars} className="flex items-center gap-3 text-xs">
                      <span className="flex w-10 items-center gap-1 font-bold text-slate-700 tabular-nums dark:text-slate-300">
                        <span>{stars}</span>
                        <Star size={12} fill="currentColor" className="text-amber-400" />
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-subtle">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-7 text-right font-medium text-slate-500 tabular-nums">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-8">
              <div className="rounded-2xl border bg-canvas p-6">
                {!isAuthenticated ? (
                  <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                        <Lock size={19} />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-slate-950 dark:text-white">
                          Own this product?
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Sign in to publish an authentic product review.
                        </p>
                      </div>
                    </div>
                    <Button as={Link} to="/login" className="shrink-0">
                      Sign in to review
                    </Button>
                  </div>
                ) : hasReviewed ? (
                  <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={22} className="shrink-0 text-emerald-500" />
                    <div>
                      <p className="text-sm font-bold">You have already reviewed this product</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Thank you for contributing to the NovaMart community.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit}>
                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      Write a Review
                    </h3>
                    <p className="mb-4 mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Share your experience with build quality and daily performance.
                    </p>

                    {reviewError && (
                      <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300">
                        <AlertCircle size={16} />
                        <span>{reviewError}</span>
                      </div>
                    )}

                    {reviewSuccess && (
                      <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 size={16} />
                        <span>{reviewSuccess}</span>
                      </div>
                    )}

                    <div className="mb-4">
                      <span className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Your Rating
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              aria-label={`Rate ${star} stars`}
                              onClick={() => setRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              className="cursor-pointer p-1 transition-transform hover:scale-110"
                            >
                              <Star
                                size={24}
                                fill={star <= (hoverRating || rating) ? "currentColor" : "none"}
                                className={
                                  star <= (hoverRating || rating)
                                    ? "text-amber-400"
                                    : "text-slate-300 dark:text-slate-700"
                                }
                              />
                            </button>
                          ))}
                        </div>
                        <span className="rounded-lg bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                          {RATING_LABELS[hoverRating || rating]}
                        </span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="review-comment" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Review Comments
                        </label>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {comment.length} / 1000
                        </span>
                      </div>
                      <textarea
                        id="review-comment"
                        rows={4}
                        maxLength={1000}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What stood out about this product?"
                        className="w-full rounded-xl border bg-surface p-3.5 text-sm text-slate-950 outline-none focus:border-brand-500 dark:text-white"
                        required
                      />
                    </div>

                    <Button type="submit" disabled={isSubmittingReview || !comment.trim()}>
                      {isSubmittingReview ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Publishing...</span>
                        </>
                      ) : (
                        <>
                          <MessageSquare size={16} />
                          <span>Publish Review</span>
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Customer Feedback ({reviews.length})
                </h3>

                {reviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed p-8 text-center">
                    <p className="font-bold text-slate-800 dark:text-slate-200">No reviews yet</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Be the first shopper to share feedback on this product.
                    </p>
                  </div>
                ) : (
                  reviews.map((rev, index) => {
                    const revInitial = (rev.name || "Customer")[0].toUpperCase();
                    const dateFormatted = rev.createdAt
                      ? new Date(rev.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "Recently";

                    return (
                      <article key={rev._id || index} className="rounded-2xl border bg-surface p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-xs font-bold text-white dark:bg-white dark:text-slate-950">
                              {revInitial}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-950 dark:text-white">
                                {rev.name}
                              </p>
                              <span className="text-[11px] text-slate-500">{dateFormatted}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 text-amber-400">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={14}
                                fill={star <= rev.rating ? "currentColor" : "none"}
                                className={
                                  star <= rev.rating
                                    ? "text-amber-400"
                                    : "text-slate-300 dark:text-slate-700"
                                }
                              />
                            ))}
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {rev.comment}
                        </p>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-pad pb-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-brand-600 dark:text-brand-300">
                Pairs Well With
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                Related Products
              </h2>
            </div>
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="text-sm font-bold text-brand-600 hover:underline dark:text-brand-300"
            >
              Browse more {product.category}
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" className="h-4 w-4">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
