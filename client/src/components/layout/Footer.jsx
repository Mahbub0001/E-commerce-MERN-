import { Facebook, Github, Instagram, Mail, Twitter } from "lucide-react";
import { Link } from "react-router-dom";

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/nibir_bhuiyan_25/", Icon: Instagram },
  { label: "Facebook", href: "https://www.facebook.com/Nibir.bhuiyan40", Icon: Facebook },
  { label: "Twitter", href: "https://twitter.com/", Icon: Twitter },
  { label: "GitHub", href: "https://github.com/Mahbub0001", Icon: Github },
  { label: "Email", href: "mailto:nibirbhuiyan18@gmail.com", Icon: Mail, external: false },
];

function openNovaBotWithPrompt(prompt) {
  window.dispatchEvent(new CustomEvent("open-novabot", { detail: { prompt } }));
}

export default function Footer() {
  const categories = [
    { label: "Electronics", to: "/products?category=Electronics" },
    { label: "Audio & Studio", to: "/products?category=Audio+%26+Studio" },
    { label: "Beauty & Skincare", to: "/products?category=Beauty+%26+Skincare" },
    { label: "Kitchen & Gourmet", to: "/products?category=Kitchen+%26+Gourmet" },
  ];

  const supportActions = [
    { label: "Shipping & Delivery", prompt: "What are NovaMart shipping rates and delivery times?" },
    { label: "30-Day Returns", prompt: "Tell me about your return and refund policy." },
    { label: "Track an Order", prompt: "Track my order" },
    { label: "Report an Issue", prompt: "Report issue or refund" },
  ];

  return (
    <footer className="border-t bg-surface py-12 pb-24 sm:pb-14">
      <div className="container-pad grid gap-10 text-sm text-slate-600 dark:text-slate-400 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-950 font-display text-sm font-bold text-white dark:bg-white dark:text-slate-950">
              N
            </span>
            <span className="font-display text-xl font-bold text-slate-950 dark:text-white">
              NovaMart
            </span>
          </Link>
          <p className="mt-3 max-w-sm leading-relaxed">
            Curated tech, audio hardware, skincare essentials, and workspace objects built for daily utility and modern living.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map(({ label, href, Icon, external = true }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full border bg-canvas text-slate-700 transition hover:-translate-y-0.5 hover:border-brand-500 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300"
              >
                <Icon size={17} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="font-display text-sm font-bold text-slate-950 dark:text-white">Collections</p>
          <div className="mt-4 grid gap-2.5">
            {categories.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="w-fit transition hover:text-brand-600 dark:hover:text-brand-300"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-display text-sm font-bold text-slate-950 dark:text-white">Customer Care</p>
          <div className="mt-4 grid gap-2.5">
            {supportActions.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => openNovaBotWithPrompt(item.prompt)}
                className="w-fit text-left transition hover:text-brand-600 dark:hover:text-brand-300"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-display text-sm font-bold text-slate-950 dark:text-white">Account & Shop</p>
          <div className="mt-4 grid gap-2.5">
            <Link to="/products" className="w-fit transition hover:text-brand-600 dark:hover:text-brand-300">
              All Products
            </Link>
            <Link to="/wishlist" className="w-fit transition hover:text-brand-600 dark:hover:text-brand-300">
              Wishlist
            </Link>
            <Link to="/cart" className="w-fit transition hover:text-brand-600 dark:hover:text-brand-300">
              Shopping Cart
            </Link>
            <Link to="/orders" className="w-fit transition hover:text-brand-600 dark:hover:text-brand-300">
              Order History
            </Link>
          </div>
        </div>
      </div>

      <div className="container-pad mt-10 flex flex-col items-center justify-between gap-2 border-t pt-6 text-xs text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} NovaMart. Crafted by Mahbub Ul Alam Bhuiyan.</p>
        <p>Free delivery on orders over ৳250 — 30-day returns</p>
      </div>
    </footer>
  );
}
