"use client";

import { useActionState, useMemo, useState } from "react";
import { Plus, Trash2, ChevronDown } from "lucide-react";
import type { Category } from "@/lib/database.types";
import type { ExerciseWithCategories, TodaysSet } from "@/lib/data";
import { addSet, deleteSet, type FormState } from "./actions";

const initial: FormState = { error: null };

export function WorkoutLogger({
  categories,
  exercises,
  todaysSets,
}: {
  categories: Category[];
  exercises: ExerciseWithCategories[];
  todaysSets: TodaysSet[];
}) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [openExerciseId, setOpenExerciseId] = useState<string | null>(null);

  const visibleExercises = useMemo(
    () =>
      categoryId
        ? exercises.filter((e) => e.category_ids.includes(categoryId))
        : exercises,
    [exercises, categoryId]
  );

  const setsByExercise = useMemo(() => {
    const map = new Map<string, TodaysSet[]>();
    for (const s of todaysSets) {
      const list = map.get(s.exercise_id) ?? [];
      list.push(s);
      map.set(s.exercise_id, list);
    }
    return map;
  }, [todaysSets]);

  return (
    <div className="flex flex-col gap-6">
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryId(null)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              categoryId === null ? "bg-ink text-cream" : "bg-white/60 text-ink-soft"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                categoryId === c.id ? "bg-ink text-cream" : "bg-white/60 text-ink-soft"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {visibleExercises.length === 0 ? (
        <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
          No exercises here yet — add some in the Exercises tab.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {visibleExercises.map((exercise) => (
            <ExerciseLogCard
              key={exercise.id}
              exercise={exercise}
              categoryId={categoryId}
              open={openExerciseId === exercise.id}
              onToggle={() =>
                setOpenExerciseId((cur) => (cur === exercise.id ? null : exercise.id))
              }
              loggedSets={setsByExercise.get(exercise.id) ?? []}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ExerciseLogCard({
  exercise,
  categoryId,
  open,
  onToggle,
  loggedSets,
}: {
  exercise: ExerciseWithCategories;
  categoryId: string | null;
  open: boolean;
  onToggle: () => void;
  loggedSets: TodaysSet[];
}) {
  const [state, formAction, pending] = useActionState(addSet, initial);

  return (
    <div className="rounded-2xl bg-white/60 p-4">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <p className="font-semibold text-ink">{exercise.name}</p>
          {loggedSets.length > 0 && (
            <p className="text-xs text-ink-soft">
              {loggedSets.length} set{loggedSets.length === 1 ? "" : "s"} today
            </p>
          )}
        </div>
        <ChevronDown
          className={`size-4 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-4 flex flex-col gap-3">
          {loggedSets.length > 0 && (
            <div className="flex flex-col gap-1.5">
              {loggedSets.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2 text-sm"
                >
                  <span className="text-ink-soft">Set {s.set_number}</span>
                  <span className="font-medium text-ink">
                    {s.weight} kg × {s.reps}
                  </span>
                  <form action={deleteSet}>
                    <input type="hidden" name="id" value={s.id} />
                    <button type="submit" aria-label="Delete set">
                      <Trash2 className="size-3.5 text-ink-soft" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}

          <form action={formAction} className="flex items-center gap-2">
            <input type="hidden" name="exercise_id" value={exercise.id} />
            {categoryId && <input type="hidden" name="category_id" value={categoryId} />}
            <input
              name="weight"
              type="number"
              step="0.5"
              min="0"
              required
              placeholder="kg"
              className="w-20 rounded-xl bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
            />
            <input
              name="reps"
              type="number"
              min="1"
              required
              placeholder="reps"
              className="w-20 rounded-xl bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
            />
            <button
              type="submit"
              disabled={pending}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink py-2 text-sm font-semibold text-cream disabled:opacity-60"
            >
              <Plus className="size-4" /> Add Set
            </button>
          </form>
          {state.error && <p className="text-xs text-coral">{state.error}</p>}
        </div>
      )}
    </div>
  );
}
