import { createClient } from "@/lib/supabase/server";
import type { Category, Exercise, WorkoutSession } from "@/lib/database.types";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");
  if (error) throw error;
  return data;
}

export type ExerciseWithCategories = Exercise & { category_ids: string[] };

export async function getExercises(): Promise<ExerciseWithCategories[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exercises")
    .select("*, exercise_categories(category_id)")
    .order("name");
  if (error) throw error;

  return (data ?? []).map((row) => {
    const { exercise_categories, ...exercise } = row;
    return {
      ...exercise,
      category_ids: (exercise_categories ?? []).map((c) => c.category_id),
    };
  });
}

export type RecentSession = WorkoutSession & {
  categories: { name: string } | null;
  set_count: number;
};

export async function getRecentSessions(limit = 5): Promise<RecentSession[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workout_sessions")
    .select("*, categories(name), workout_sets(count)")
    .order("performed_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((s) => ({
    ...s,
    set_count: Array.isArray(s.workout_sets)
      ? (s.workout_sets[0]?.count ?? 0)
      : 0,
  })) as RecentSession[];
}

export async function getSessionsThisWeekCount(): Promise<number> {
  const supabase = await createClient();
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  const startStr = start.toISOString().slice(0, 10);

  const { count, error } = await supabase
    .from("workout_sessions")
    .select("*", { count: "exact", head: true })
    .gte("performed_at", startStr);
  if (error) throw error;
  return count ?? 0;
}

export type TodaysSet = {
  id: string;
  exercise_id: string;
  exercise_name: string;
  set_number: number;
  weight: number;
  reps: number;
};

export async function getTodaysSets(): Promise<TodaysSet[]> {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: session } = await supabase
    .from("workout_sessions")
    .select("id")
    .eq("performed_at", today)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!session) return [];

  const { data, error } = await supabase
    .from("workout_sets")
    .select("id, exercise_id, set_number, weight, reps, exercises(name)")
    .eq("session_id", session.id)
    .order("created_at");
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    exercise_id: row.exercise_id,
    exercise_name: (row.exercises as unknown as { name: string } | null)?.name ?? "Exercise",
    set_number: row.set_number,
    weight: row.weight,
    reps: row.reps,
  }));
}

export type SetDetail = { set_number: number; weight: number; reps: number };

export type ExerciseSessionDetail = {
  performed_at: string;
  sets: SetDetail[];
  top_weight: number;
  top_weight_reps: number;
  best_volume: number;
};

/** One row per session the exercise was logged in, sorted chronologically (oldest first). */
export async function getExerciseSessionDetail(
  exerciseId: string
): Promise<ExerciseSessionDetail[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workout_sets")
    .select("set_number, weight, reps, workout_sessions(performed_at)")
    .eq("exercise_id", exerciseId);
  if (error) throw error;

  const byDate = new Map<string, SetDetail[]>();
  for (const row of data ?? []) {
    const performedAt = (row.workout_sessions as unknown as { performed_at: string } | null)
      ?.performed_at;
    if (!performedAt) continue;
    const list = byDate.get(performedAt) ?? [];
    list.push({ set_number: row.set_number, weight: row.weight, reps: row.reps });
    byDate.set(performedAt, list);
  }

  return Array.from(byDate.entries())
    .map(([performed_at, sets]) => {
      sets.sort((a, b) => a.set_number - b.set_number);
      const top = sets.reduce((a, b) => (b.weight > a.weight ? b : a), sets[0]);
      return {
        performed_at,
        sets,
        top_weight: top.weight,
        top_weight_reps: top.reps,
        best_volume: Math.max(...sets.map((s) => s.weight * s.reps)),
      };
    })
    .sort((a, b) => a.performed_at.localeCompare(b.performed_at));
}

export type CategoryExerciseProgress = {
  exercise_id: string;
  exercise_name: string;
  last_weight: number | null;
  last_reps: number | null;
  prev_weight: number | null;
};

export async function getCategoryProgress(
  categoryId: string
): Promise<CategoryExerciseProgress[]> {
  const supabase = await createClient();
  const { data: links, error } = await supabase
    .from("exercise_categories")
    .select("exercise_id, exercises(name)")
    .eq("category_id", categoryId);
  if (error) throw error;

  const results = await Promise.all(
    (links ?? []).map(async (link) => {
      const exerciseName =
        (link.exercises as unknown as { name: string } | null)?.name ?? "Exercise";
      const sessions = await getExerciseSessionDetail(link.exercise_id);
      const last = sessions[sessions.length - 1] ?? null;
      const prev = sessions[sessions.length - 2] ?? null;
      return {
        exercise_id: link.exercise_id,
        exercise_name: exerciseName,
        last_weight: last?.top_weight ?? null,
        last_reps: last?.top_weight_reps ?? null,
        prev_weight: prev?.top_weight ?? null,
      };
    })
  );

  return results.sort((a, b) => a.exercise_name.localeCompare(b.exercise_name));
}
