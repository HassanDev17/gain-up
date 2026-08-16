"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error: string | null };
const initial: FormState = { error: null };

async function getOrCreateTodaysSession(
  categoryId: string | null
): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: existing, error: findError } = await supabase
    .from("workout_sessions")
    .select("id, category_id")
    .eq("performed_at", today)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (findError) return { error: findError.message };

  if (existing) {
    if (!existing.category_id && categoryId) {
      await supabase
        .from("workout_sessions")
        .update({ category_id: categoryId })
        .eq("id", existing.id);
    }
    return { id: existing.id };
  }

  const { data: created, error: createError } = await supabase
    .from("workout_sessions")
    .insert({ performed_at: today, category_id: categoryId })
    .select("id")
    .single();

  if (createError || !created) {
    return { error: createError?.message ?? "Could not start session." };
  }
  return { id: created.id };
}

export async function addSet(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const exerciseId = String(formData.get("exercise_id") ?? "");
  const categoryId = String(formData.get("category_id") ?? "") || null;
  const weight = Number(formData.get("weight"));
  const reps = Number(formData.get("reps"));

  if (!exerciseId) return { error: "Missing exercise." };
  if (!Number.isFinite(weight) || weight < 0) return { error: "Enter a valid weight." };
  if (!Number.isInteger(reps) || reps < 1) return { error: "Enter valid reps." };

  const session = await getOrCreateTodaysSession(categoryId);
  if ("error" in session) return { error: session.error };

  const supabase = await createClient();
  const { count } = await supabase
    .from("workout_sets")
    .select("*", { count: "exact", head: true })
    .eq("session_id", session.id)
    .eq("exercise_id", exerciseId);

  const { error } = await supabase.from("workout_sets").insert({
    session_id: session.id,
    exercise_id: exerciseId,
    set_number: (count ?? 0) + 1,
    weight,
    reps,
  });

  if (error) return { error: error.message };

  revalidatePath("/workout");
  revalidatePath("/");
  revalidatePath("/progress");
  return initial;
}

export async function deleteSet(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  await supabase.from("workout_sets").delete().eq("id", id);
  revalidatePath("/workout");
  revalidatePath("/");
  revalidatePath("/progress");
}
