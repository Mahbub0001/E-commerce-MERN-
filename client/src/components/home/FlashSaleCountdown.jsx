import useFlashSaleCountdown from "../../hooks/useFlashSaleCountdown";

const units = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Mins" },
  { key: "seconds", label: "Secs" },
];

export default function FlashSaleCountdown() {
  const countdown = useFlashSaleCountdown();

  if (countdown.expired) {
    return (
      <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-5 text-center backdrop-blur">
        <p className="font-display text-xl font-bold sm:text-2xl">Sale ended</p>
        <p className="mt-1 text-xs font-semibold text-white/70">Check back soon</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
      {units.map(({ key, label }) => (
        <div
          key={key}
          className="rounded-xl border border-white/15 bg-white/10 px-3 py-3.5 text-center backdrop-blur sm:px-4"
        >
          <p className="font-display text-2xl font-bold tabular-nums text-white sm:text-3xl">
            {countdown[key]}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-white/70">{label}</p>
        </div>
      ))}
    </div>
  );
}
