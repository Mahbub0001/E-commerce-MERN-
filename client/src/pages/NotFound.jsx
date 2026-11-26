import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import PageTransition from "../components/common/PageTransition";

export default function NotFound() {
  return (
    <PageTransition>
      <section className="container-pad grid min-h-[calc(100vh-10rem)] place-items-center py-12 text-center">
        <div className="surface-card max-w-md rounded-3xl p-10">
          <p className="font-display text-7xl font-bold text-brand-600 tabular-nums dark:text-brand-400">
            404
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The link you followed may be outdated or moved.
          </p>
          <Button as={Link} to="/" className="mt-6">
            Return Home
          </Button>
        </div>
      </section>
    </PageTransition>
  );
}
