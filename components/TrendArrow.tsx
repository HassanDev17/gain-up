import { ArrowUp, ArrowDown, Minus } from "lucide-react";

// Status colors from the validated dataviz palette (good / critical)
const GOOD = "#0ca30c";
const CRITICAL = "#d03b3b";

export function TrendArrow({
  current,
  previous,
  unit = "",
}: {
  current: number | null;
  previous: number | null;
  unit?: string;
}) {
  if (current == null || previous == null) {
    return <Minus className="size-3.5 text-ink-soft/50" aria-label="No prior data" />;
  }

  const diff = Math.round((current - previous) * 100) / 100;

  if (diff === 0) {
    return <Minus className="size-3.5 text-ink-soft" aria-label="No change" />;
  }

  const improved = diff > 0;
  return (
    <span
      className="inline-flex items-center gap-0.5 text-xs font-semibold"
      style={{ color: improved ? GOOD : CRITICAL }}
      aria-label={improved ? "Improved" : "Reduced"}
    >
      {improved ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
      {Math.abs(diff)}
      {unit}
    </span>
  );
}
