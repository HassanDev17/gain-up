import { getCategories, getExercises, getTodaysSets } from "@/lib/data";
import { WorkoutLogger } from "./WorkoutLogger";

export default async function WorkoutPage() {
  const [categories, exercises, todaysSets] = await Promise.all([
    getCategories(),
    getExercises(),
    getTodaysSets(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Log a Workout
        </h1>
        <p className="mt-1 text-ink-soft">
          Pick an exercise, tap to expand, and log your sets.
        </p>
      </div>
      <WorkoutLogger
        categories={categories}
        exercises={exercises}
        todaysSets={todaysSets}
      />
    </div>
  );
}
