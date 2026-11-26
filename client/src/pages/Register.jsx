import { Eye, EyeOff, Loader2, Lock, Mail, User, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";
import { useAuth } from "../context/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  function validate() {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim() || !form.confirmPassword.trim()) {
      return "All fields are required.";
    }
    if (!EMAIL_RE.test(form.email)) return "Please enter a valid email address.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword) return "Passwords do not match.";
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
      await register({ name: form.name, email: form.email, password: form.password, role: "user" });
      navigate("/profile");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageTransition>
      <section className="container-pad grid min-h-[calc(100vh-10rem)] place-items-center py-10 pb-16">
        <form onSubmit={handleSubmit} className="surface-card w-full max-w-md rounded-3xl p-6 sm:p-10">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">
            <UserPlus size={20} />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold text-slate-950 dark:text-white">
            Create an account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Join NovaMart for faster checkout, order tracking, and saved wishlists.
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
              <label htmlFor="reg-name" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                <User size={16} className="text-slate-400" />
                <input
                  id="reg-name"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none dark:text-white"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                <Mail size={16} className="text-slate-400" />
                <input
                  id="reg-email"
                  type="email"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none dark:text-white"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                <Lock size={16} className="text-slate-400" />
                <input
                  id="reg-password"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none dark:text-white"
                  placeholder="At least 6 characters"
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

            <div>
              <label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Confirm Password
              </label>
              <div className="flex h-12 items-center rounded-xl border bg-canvas px-3.5 focus-within:border-brand-500">
                <Lock size={16} className="text-slate-400" />
                <input
                  id="reg-confirm"
                  className="ml-2.5 w-full bg-transparent text-sm text-slate-950 outline-none dark:text-white"
                  placeholder="Repeat password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          </div>

          <Button className="mt-6 min-h-12 w-full justify-center" type="submit" disabled={loading}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : "Create account"}
          </Button>
          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
            Already registered?{" "}
            <Link to="/login" className="font-bold text-brand-600 hover:underline dark:text-brand-300">
              Sign in
            </Link>
          </p>
        </form>
      </section>
    </PageTransition>
  );
}
