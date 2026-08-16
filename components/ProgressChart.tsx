"use client";

import { useId, useMemo, useState } from "react";
import type { ExerciseSessionDetail } from "@/lib/data";

const WIDTH = 640;
const HEIGHT = 220;
const PAD_L = 36;
const PAD_R = 12;
const PAD_T = 16;
const PAD_B = 28;

export function ProgressChart({ points }: { points: ExerciseSessionDetail[] }) {
  const gradientId = useId();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const { path, areaPath, coords, minY, maxY } = useMemo(() => {
    if (points.length === 0) {
      return { path: "", areaPath: "", coords: [] as { x: number; y: number }[], minY: 0, maxY: 0 };
    }
    const weights = points.map((p) => p.top_weight);
    const minY = Math.min(...weights);
    const maxY = Math.max(...weights);
    const yRange = maxY - minY || 1;
    const innerW = WIDTH - PAD_L - PAD_R;
    const innerH = HEIGHT - PAD_T - PAD_B;

    const coords = points.map((p, i) => {
      const x = PAD_L + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
      const y = PAD_T + innerH - ((p.top_weight - minY) / yRange) * innerH;
      return { x, y };
    });

    const path = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
    const areaPath = `${path} L ${coords[coords.length - 1].x} ${HEIGHT - PAD_B} L ${coords[0].x} ${HEIGHT - PAD_B} Z`;

    return { path, areaPath, coords, minY, maxY };
  }, [points]);

  if (points.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center rounded-2xl bg-white/60 text-sm text-ink-soft">
        No sets logged for this exercise yet.
      </div>
    );
  }

  const first = points[0].top_weight;
  const last = points[points.length - 1].top_weight;
  const delta = last - first;
  const active = hoverIndex !== null ? points[hoverIndex] : points[points.length - 1];

  return (
    <div className="viz-root rounded-2xl bg-white/60 p-4">
      <style>{`
        .viz-root {
          color-scheme: light;
          --surface-1: #fcfcfb;
          --text-primary: #0b0b0b;
          --text-secondary: #52514e;
          --text-muted: #898781;
          --grid: #e1e0d9;
          --series-1: #2a78d6;
        }
      `}</style>

      <div className="mb-2 flex items-end justify-between">
        <div>
          <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {new Date(active.performed_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <p className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>
            {active.top_weight} kg
          </p>
        </div>
        <p
          className="text-sm font-semibold"
          style={{ color: delta >= 0 ? "#0ca30c" : "#d03b3b" }}
        >
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(1)} kg since first log
        </p>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full touch-none"
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--series-1)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--series-1)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((t) => {
          const y = PAD_T + t * (HEIGHT - PAD_T - PAD_B);
          return (
            <line
              key={t}
              x1={PAD_L}
              x2={WIDTH - PAD_R}
              y1={y}
              y2={y}
              stroke="var(--grid)"
              strokeWidth={1}
            />
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={path}
          fill="none"
          stroke="var(--series-1)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((c, i) => (
          <circle
            key={i}
            cx={c.x}
            cy={c.y}
            r={hoverIndex === i ? 5 : 4}
            fill="var(--series-1)"
            stroke="#fcfcfb"
            strokeWidth={2}
          />
        ))}

        {hoverIndex !== null && (
          <line
            x1={coords[hoverIndex].x}
            x2={coords[hoverIndex].x}
            y1={PAD_T}
            y2={HEIGHT - PAD_B}
            stroke="var(--text-muted)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        )}

        {coords.map((c, i) => (
          <rect
            key={`hit-${i}`}
            x={c.x - (WIDTH / points.length) / 2}
            y={0}
            width={WIDTH / points.length}
            height={HEIGHT}
            fill="transparent"
            onMouseEnter={() => setHoverIndex(i)}
          />
        ))}

        <text x={PAD_L} y={HEIGHT - 8} fontSize="10" fill="var(--text-muted)">
          {new Date(points[0].performed_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </text>
        <text x={WIDTH - PAD_R} y={HEIGHT - 8} fontSize="10" fill="var(--text-muted)" textAnchor="end">
          {new Date(points[points.length - 1].performed_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </text>
        <text x={PAD_L - 6} y={PAD_T + 4} fontSize="10" fill="var(--text-muted)" textAnchor="end">
          {maxY}
        </text>
        <text x={PAD_L - 6} y={HEIGHT - PAD_B} fontSize="10" fill="var(--text-muted)" textAnchor="end">
          {minY}
        </text>
      </svg>

    </div>
  );
}
