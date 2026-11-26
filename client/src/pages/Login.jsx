import { Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import { useAuth } from "../context/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "", rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function validate() {
    if (!form.email.trim() || !form.password.trim()) return "Email and password are required.";
    if (!EMAIL_RE.test(form.email)) return "Please enter a valid email address.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);
    try {
      const user = await login({
        email: form.email,
        password: form.password,
        rememberMe: form.rememberMe,
      });
      navigate(user.role === "admin" ? "/admin" : "/profile");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageTransition>
      <section className="container-pad grid min-h-[calc(100vh-10rem)] place-items-center py-10 pb-16">
        <form onSubmit={handleSubmit} className="surface-card w-full max-w-md rounded-3xl p-6 sm:p-10">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white dark:bg-brand-500">
            <LogIn size={20} />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold text-slate-950 dark:text-white">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Sign in to access your orders, wishlist, and saved checkout details.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
            >
              {error}
            </p>
          )}

          <div className="mt-6 grid gap-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                <Mail size={16} className="text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none dark:text-white"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                <Lock size={16} className="text-slate-400" />
                <input
                  id="login-password"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none dark:text-white"
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={(e) => setForm((prev) => ({ ...prev, rememberMe: e.target.checked }))}
                className="accent-brand-600"
              />
              Keep me signed in
            </label>
          </div>

          <Button className="mt-6 min-h-12 w-full justify-center" type="submit" disabled={loading}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : "Sign in"}
          </Button>
          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
            New to NovaMart?{" "}
            <Link to="/register" className="font-bold text-brand-600 hover:underline dark:text-brand-300">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </PageTransition>
  );
}
