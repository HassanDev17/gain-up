import Link from "next/link";
import {
  getCategories,
  getExercises,
  getExerciseSessionDetail,
  getCategoryProgress,
} from "@/lib/data";
import type { Category, Exercise } from "@/lib/database.types";
import { ProgressChart } from "@/components/ProgressChart";
import { TrendArrow } from "@/components/TrendArrow";
import { ExercisePicker } from "./ExercisePicker";
import { CategoryPicker } from "./CategoryPicker";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default async function ProgressPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; exercise?: string; category?: string }>;
}) {
  const { view: viewParam, exercise: exerciseParam, category: categoryParam } =
    await searchParams;
  const view = viewParam === "category" ? "category" : "exercise";

  const [categories, exercises] = await Promise.all([getCategories(), getExercises()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">Progress</h1>
        <p className="mt-1 text-ink-soft">
          Track progressive overload by exercise or across a whole category.
        </p>
      </div>

      <div className="flex gap-1 rounded-full bg-white/60 p-1">
        <Link
          href={`/progress?view=exercise${exerciseParam ? `&exercise=${exerciseParam}` : ""}`}
          className={`flex-1 rounded-full py-2 text-center text-sm font-semibold transition-colors ${
            view === "exercise" ? "bg-ink text-cream" : "text-ink-soft"
          }`}
        >
          By Exercise
        </Link>
        <Link
          href={`/progress?view=category${categoryParam ? `&category=${categoryParam}` : ""}`}
          className={`flex-1 rounded-full py-2 text-center text-sm font-semibold transition-colors ${
            view === "category" ? "bg-ink text-cream" : "text-ink-soft"
          }`}
        >
          By Category
        </Link>
      </div>

      {view === "exercise" ? (
        <ExerciseView exercises={exercises} selectedId={exerciseParam} />
      ) : (
        <CategoryView categories={categories} selectedId={categoryParam} />
      )}
    </div>
  );
}

async function ExerciseView({
  exercises,
  selectedId,
}: {
  exercises: Exercise[];
  selectedId?: string;
}) {
  if (exercises.length === 0) {
    return (
      <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
        Add exercises and log a few sets to see your progress here.
      </p>
    );
  }

  const selected = exercises.find((e) => e.id === selectedId) ?? exercises[0];
  const sessions = await getExerciseSessionDetail(selected.id);
  const last = sessions[sessions.length - 1] ?? null;
  const prev = sessions[sessions.length - 2] ?? null;
  const maxSets = Math.max(0, ...sessions.map((s) => s.sets.length));
  const rowsMostRecentFirst = [...sessions].reverse();

  return (
    <div className="flex flex-col gap-5">
      <ExercisePicker exercises={exercises} selectedId={selected.id} />

      <div className="rounded-2xl bg-white/60 p-4">
        <p className="text-xs font-medium text-ink-soft">Last Weight</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-3xl font-extrabold text-ink">
            {last ? `${last.top_weight} kg` : "—"}
          </span>
          <TrendArrow current={last?.top_weight ?? null} previous={prev?.top_weight ?? null} unit=" kg" />
        </div>
        {last && (
          <p className="mt-1 text-xs text-ink-soft">
            {last.top_weight_reps} reps on the top set · {formatDate(last.performed_at)}
          </p>
        )}
      </div>

      <ProgressChart points={sessions} />

      <div>
        <h3 className="mb-2 font-bold text-ink">Rep Data</h3>
        {sessions.length === 0 ? (
          <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
            No sets logged for this exercise yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white/60">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-ink-soft">
                  <th className="whitespace-nowrap px-3 py-2 font-medium">Date</th>
                  {Array.from({ length: maxSets }, (_, i) => (
                    <th key={i} className="whitespace-nowrap px-3 py-2 font-medium">
                      Set {i + 1}
                    </th>
                  ))}
                  <th className="whitespace-nowrap px-3 py-2 font-medium">Trend</th>
                </tr>
              </thead>
              <tbody>
                {rowsMostRecentFirst.map((session, i) => {
                  const priorSession = rowsMostRecentFirst[i + 1];
                  return (
                    <tr key={session.performed_at} className="border-t border-line">
                      <td className="whitespace-nowrap px-3 py-2">
                        {formatDate(session.performed_at)}
                      </td>
                      {Array.from({ length: maxSets }, (_, si) => {
                        const set = session.sets.find((s) => s.set_number === si + 1);
                        return (
                          <td key={si} className="whitespace-nowrap px-3 py-2 tabular-nums text-ink-soft">
                            {set ? (
                              <>
                                <span className="font-medium text-ink">{set.reps}</span> reps
                                <span className="text-ink-soft/70"> · {set.weight}kg</span>
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                        );
                      })}
                      <td className="whitespace-nowrap px-3 py-2">
                        <TrendArrow
                          current={session.top_weight}
                          previous={priorSession?.top_weight ?? null}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

async function CategoryView({
  categories,
  selectedId,
}: {
  categories: Category[];
  selectedId?: string;
}) {
  if (categories.length === 0) {
    return (
      <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
        Add a category and link some exercises to it to see progress here.
      </p>
    );
  }

  const selected = categories.find((c) => c.id === selectedId) ?? categories[0];
  const progress = await getCategoryProgress(selected.id);

  return (
    <div className="flex flex-col gap-4">
      <CategoryPicker categories={categories} selectedId={selected.id} />

      {progress.length === 0 ? (
        <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
          No exercises linked to this category yet — link some in the Exercises tab.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {progress.map((p) => (
            <Link
              key={p.exercise_id}
              href={`/progress?view=exercise&exercise=${p.exercise_id}`}
              className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3"
            >
              <div>
                <p className="font-semibold text-ink">{p.exercise_name}</p>
                {p.last_reps != null && (
                  <p className="text-xs text-ink-soft">{p.last_reps} reps on top set</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-ink">
                  {p.last_weight != null ? `${p.last_weight} kg` : "—"}
                </span>
                <TrendArrow current={p.last_weight} previous={p.prev_weight} unit=" kg" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

