/**
 * SectionHeader — no eyebrow label pattern (frontend-design skill: avoid "tracked-out ALL-CAPS
 * eyebrow label above every heading" as generic AI tell). The eyebrow prop is kept for rare
 * cases where content truly warrants it, but its styling is now understated.
 */
export default function SectionHeader({ eyebrow, title, text, align = "left", action = null }) {
  const isCenter = align === "center";

  return (
    <div
      className={`flex flex-col gap-3 ${
        isCenter ? "mx-auto max-w-2xl text-center items-center" : "sm:flex-row sm:items-end sm:justify-between"
      }`}
    >
      <div className={isCenter ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && (
          /* Understated — small, same color family as body text, not tracked/caps */
          <p className="mb-2 text-sm font-medium text-[var(--text-secondary)]">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {title}
        </h2>
        {text && (
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {text}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
