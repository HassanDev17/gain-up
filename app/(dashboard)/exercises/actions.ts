"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error: string | null };

function friendlyError(message: string): string {
  if (message.includes("duplicate key")) return "That name already exists.";
  return message;
}

export async function createCategory(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({ name });
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/exercises");
  revalidatePath("/");
  revalidatePath("/workout");
  return { error: null };
}

export async function renameCategory(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ name })
    .eq("id", id);
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/exercises");
  revalidatePath("/");
  return { error: null };
}

export async function deleteCategory(
  formData: FormData
): Promise<{ error: string | null }> {
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/exercises");
  revalidatePath("/");
  revalidatePath("/workout");
  return { error: error ? friendlyError(error.message) : null };
}

export async function createExercise(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const categoryIds = formData.getAll("category_ids").map(String).filter(Boolean);
  if (!name) return { error: "Name is required." };

  const supabase = await createClient();
  const { data: exercise, error } = await supabase
    .from("exercises")
    .insert({ name })
    .select("id")
    .single();
  if (error) return { error: friendlyError(error.message) };

  if (categoryIds.length > 0) {
    const { error: linkError } = await supabase
      .from("exercise_categories")
      .insert(categoryIds.map((category_id) => ({ exercise_id: exercise.id, category_id })));
    if (linkError) return { error: friendlyError(linkError.message) };
  }

  revalidatePath("/exercises");
  revalidatePath("/workout");
  return { error: null };
}

export async function renameExercise(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("exercises")
    .update({ name })
    .eq("id", id);
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/exercises");
  revalidatePath("/workout");
  return { error: null };
}

export async function deleteExercise(
  formData: FormData
): Promise<{ error: string | null }> {
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.from("exercises").delete().eq("id", id);
  revalidatePath("/exercises");
  revalidatePath("/workout");
  return { error: error ? friendlyError(error.message) : null };
}

export async function toggleExerciseCategory(formData: FormData): Promise<void> {
  const exerciseId = String(formData.get("exercise_id") ?? "");
  const categoryId = String(formData.get("category_id") ?? "");
  const linked = formData.get("linked") === "true";

  const supabase = await createClient();
  if (linked) {
    await supabase
      .from("exercise_categories")
      .delete()
      .eq("exercise_id", exerciseId)
      .eq("category_id", categoryId);
  } else {
    await supabase
      .from("exercise_categories")
      .insert({ exercise_id: exerciseId, category_id: categoryId });
  }

  revalidatePath("/exercises");
  revalidatePath("/workout");
}
