"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { Exercise } from "@/lib/database.types";

export function ExercisePicker({
  exercises,
  selectedId,
}: {
  exercises: Exercise[];
  selectedId: string;
}) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-3">
      <span className="text-sm font-medium text-ink-soft">Exercise</span>
      <span className="relative flex-1">
        <select
          value={selectedId}
          onChange={(e) => router.push(`/progress?view=exercise&exercise=${e.target.value}`)}
          className="w-full appearance-none rounded-2xl bg-white/70 px-4 py-2.5 pr-9 text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-plum"
        >
          {exercises.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
      </span>
    </label>
  );
}
