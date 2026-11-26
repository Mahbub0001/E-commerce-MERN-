import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const navSections = [
  {
    title: "Overview",
    links: [{ label: "Dashboard", to: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Catalog & Sales",
    links: [
      { label: "Products", to: "/admin/products", icon: Boxes },
      { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
      { label: "Reviews", to: "/admin/reviews", icon: Star },
      { label: "Support Tickets", to: "/admin/tickets", icon: LifeBuoy },
      { label: "Users", to: "/admin/users", icon: Users },
    ],
  },
];

export default function AdminShell({ title, subtitle, actions, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("novamart_admin_collapsed") === "true";
  });
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("novamart_admin_collapsed", String(next));
      return next;
    });
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <section className="container-pad min-h-screen py-6 pb-20 lg:py-8 lg:pb-16">
      {/* Mobile Topbar */}
      <div className="surface-card mb-6 flex items-center justify-between rounded-2xl p-4 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 font-display font-bold text-white dark:bg-white dark:text-slate-950">
            NM
          </div>
          <div>
            <h1 className="font-display text-lg font-bold leading-tight">NovaMart Admin</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Control Center</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid h-10 w-10 place-items-center rounded-xl border text-slate-700 dark:text-slate-200"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950"
            aria-label="Open Navigation"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-80 max-w-[85vw] flex-col justify-between overflow-y-auto bg-surface p-6 shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 font-display font-bold text-white dark:bg-white dark:text-slate-950">
                    NM
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold">NovaMart Admin</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck size={12} /> Administrator
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close Navigation"
                  className="grid h-9 w-9 place-items-center rounded-xl bg-subtle text-slate-600 dark:text-slate-200"
                >
                  <X size={18} />
                </button>
              </div>

              <SidebarContent close={() => setMobileOpen(false)} />
            </div>

            <div className="mt-8 border-t pt-4">
              <UserProfileBadge user={user} onLogout={handleLogout} />
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Main Grid */}
      <div
        className={`grid gap-6 transition-all duration-300 ${
          collapsed ? "lg:grid-cols-[84px_1fr]" : "lg:grid-cols-[256px_1fr]"
        }`}
      >
        {/* Desktop Sticky Sidebar */}
        <aside
          className={`surface-card hidden h-fit rounded-3xl p-4 transition-all duration-300 lg:sticky lg:top-24 lg:flex lg:flex-col ${
            collapsed ? "items-center px-3" : "p-5"
          }`}
        >
          <div
            className={`mb-6 flex w-full items-center ${
              collapsed ? "flex-col justify-center gap-3" : "justify-between"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 font-display font-bold text-white dark:bg-white dark:text-slate-950">
                NM
              </div>
              {!collapsed && (
                <div>
                  <h2 className="font-display text-base font-bold tracking-tight">NovaMart</h2>
                  <span className="-mt-0.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Admin Portal
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-xl border p-1.5 text-slate-500 transition hover:bg-subtle hover:text-slate-900 dark:hover:text-white"
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          <SidebarContent collapsed={collapsed} />

          <div className="mt-8 flex w-full flex-col gap-3 border-t pt-4">
            {!collapsed ? (
              <>
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-slate-400">Theme</span>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-subtle dark:text-slate-300"
                  >
                    {isDark ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} />}
                    <span>{isDark ? "Dark" : "Light"}</span>
                  </button>
                </div>
                <UserProfileBadge user={user} onLogout={handleLogout} />
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="rounded-xl p-2.5 text-slate-600 transition hover:bg-subtle dark:text-slate-300"
                >
                  {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className="rounded-xl p-2.5 text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <LogOut size={18} />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Content Area */}
        <div className="min-w-0">
          <div className="surface-card mb-6 flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400">
                <span>Admin Suite</span>
                <span>/</span>
                <span className="font-medium text-slate-500 dark:text-slate-400">{title}</span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {actions ? (
                actions
              ) : (
                <Link
                  to="/admin/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-glow transition hover:bg-brand-700 dark:bg-brand-500"
                >
                  <Plus size={16} />
                  <span>New Product</span>
                </Link>
              )}
            </div>
          </div>

          {children}
        </div>
      </div>
    </section>
  );
}

function SidebarContent({ close, collapsed = false }) {
  return (
    <nav aria-label="Admin navigation" className="grid w-full gap-6">
      {navSections.map((section) => (
        <div key={section.title} className="grid gap-1.5">
          {!collapsed && (
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {section.title}
            </p>
          )}
          {section.links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/admin"}
                onClick={close}
                title={collapsed ? link.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl text-sm font-semibold transition ${
                    collapsed ? "justify-center p-3" : "px-3.5 py-2.5"
                  } ${
                    isActive
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-600 hover:bg-subtle hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  }`
                }
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{link.label}</span>}
              </NavLink>
            );
          })}
        </div>
      ))}

      <div className="border-t pt-2">
        <Link
          to="/"
          onClick={close}
          title={collapsed ? "View Storefront" : undefined}
          className={`flex items-center gap-3 rounded-xl text-sm font-semibold text-slate-500 transition hover:bg-subtle hover:text-slate-900 dark:text-slate-400 dark:hover:text-white ${
            collapsed ? "justify-center p-3" : "px-3.5 py-2.5"
          }`}
        >
          <ExternalLink size={17} className="shrink-0" />
          {!collapsed && <span>View Storefront</span>}
        </Link>
      </div>
    </nav>
  );
}

function UserProfileBadge({ user, onLogout }) {
  const displayName = user?.name || "Admin Manager";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center justify-between rounded-2xl border bg-canvas p-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-xs font-bold text-white">
          {initials}
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-bold">{displayName}</p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {user?.email || "admin@novamart.com"}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onLogout}
        aria-label="Sign out"
        className="rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
}
