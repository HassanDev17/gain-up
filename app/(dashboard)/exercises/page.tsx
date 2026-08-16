import { getCategories, getExercises } from "@/lib/data";
import { ExerciseLibrary } from "./ExerciseLibrary";

export default async function ExercisesPage() {
  const [categories, exercises] = await Promise.all([
    getCategories(),
    getExercises(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Exercise Library
        </h1>
        <p className="mt-1 text-ink-soft">
          Organize exercises into categories like Push, Pull, or Legs.
        </p>
      </div>
      <ExerciseLibrary categories={categories} exercises={exercises} />
    </div>
  );
}
