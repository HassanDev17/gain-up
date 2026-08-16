"use client";

import { useActionState, useRef, useState } from "react";
import { Pencil, Trash2, Plus, Check, X } from "lucide-react";
import type { Category } from "@/lib/database.types";
import type { ExerciseWithCategories } from "@/lib/data";
import {
  createCategory,
  renameCategory,
  deleteCategory,
  createExercise,
  renameExercise,
  deleteExercise,
  toggleExerciseCategory,
  type FormState,
} from "./actions";

const initial: FormState = { error: null };

export function ExerciseLibrary({
  categories,
  exercises,
}: {
  categories: Category[];
  exercises: ExerciseWithCategories[];
}) {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="mb-3 font-bold text-ink">Categories</h2>
        <CategoryManager categories={categories} />
      </section>

      <section>
        <h2 className="mb-3 font-bold text-ink">Exercises</h2>
        <p className="mb-3 text-sm text-ink-soft">
          Define an exercise once, then tap a category chip to link or unlink it.
          Sets logged for it are tracked as the same exercise everywhere it appears.
        </p>
        <AddExerciseForm categories={categories} />
        <div className="mt-3 flex flex-col gap-2">
          {exercises.length === 0 ? (
            <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
              Add your first exercise above.
            </p>
          ) : (
            exercises.map((exercise) => (
              <ExerciseRow
                key={exercise.id}
                exercise={exercise}
                categories={categories}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function CategoryManager({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createCategory, initial);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <form
        ref={formRef}
        action={async (fd) => {
          await formAction(fd);
          formRef.current?.reset();
        }}
        className="flex items-center gap-2"
      >
        <input
          name="name"
          required
          placeholder="New category (e.g. Push Day)"
          className="flex-1 rounded-2xl bg-white/60 px-4 py-3 outline-none placeholder:text-ink-soft/60 focus:ring-2 focus:ring-plum"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label="Add category"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-cream disabled:opacity-60"
        >
          <Plus className="size-5" />
        </button>
      </form>
      {state.error && <p className="text-xs text-coral">{state.error}</p>}

      {categories.length === 0 ? (
        <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
          Add a category to start organizing exercises.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <CategoryChipEditable key={c.id} category={c} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChipEditable({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false);
  const [renameState, renameAction] = useActionState(renameCategory, initial);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (editing) {
    return (
      <form action={renameAction} className="flex items-center gap-1 rounded-full bg-white/70 px-2 py-1">
        <input type="hidden" name="id" value={category.id} />
        <input
          name="name"
          defaultValue={category.name}
          autoFocus
          className="w-28 bg-transparent px-1 text-sm outline-none"
        />
        <button type="submit" onClick={() => setEditing(false)} aria-label="Save">
          <Check className="size-3.5 text-ink" />
        </button>
        <button type="button" onClick={() => setEditing(false)} aria-label="Cancel">
          <X className="size-3.5 text-ink-soft" />
        </button>
        {renameState.error && <p className="text-xs text-coral">{renameState.error}</p>}
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 rounded-full bg-sage-dim px-4 py-2 text-sm font-medium text-ink">
        {category.name}
        <button onClick={() => setEditing(true)} aria-label="Rename category">
          <Pencil className="size-3 text-ink-soft" />
        </button>
        <form
          action={async (fd) => {
            const result = await deleteCategory(fd);
            setDeleteError(result.error);
          }}
        >
          <input type="hidden" name="id" value={category.id} />
          <button type="submit" aria-label="Delete category">
            <Trash2 className="size-3 text-ink-soft" />
          </button>
        </form>
      </div>
      {deleteError && <p className="text-xs text-coral">{deleteError}</p>}
    </div>
  );
}

function AddExerciseForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createExercise, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  return (
    <form
      ref={formRef}
      action={async (fd) => {
        await formAction(fd);
        formRef.current?.reset();
        setSelected(new Set());
      }}
      className="flex flex-col gap-2 rounded-2xl bg-white/60 p-4"
    >
      <div className="flex items-center gap-2">
        <input
          name="name"
          required
          placeholder="New exercise (e.g. Chest Press)"
          className="flex-1 rounded-xl bg-white/70 px-3 py-2.5 text-sm outline-none placeholder:text-ink-soft/60"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label="Add exercise"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-cream disabled:opacity-60"
        >
          <Plus className="size-4" />
        </button>
      </div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => {
            const active = selected.has(c.id);
            return (
              <label
                key={c.id}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active ? "bg-ink text-cream" : "bg-white/70 text-ink-soft"
                }`}
              >
                <input
                  type="checkbox"
                  name="category_ids"
                  value={c.id}
                  className="hidden"
                  checked={active}
                  onChange={() =>
                    setSelected((prev) => {
                      const next = new Set(prev);
                      if (next.has(c.id)) next.delete(c.id);
                      else next.add(c.id);
                      return next;
                    })
                  }
                />
                {c.name}
              </label>
            );
          })}
        </div>
      )}
      {state.error && <p className="text-xs text-coral">{state.error}</p>}
    </form>
  );
}

function ExerciseRow({
  exercise,
  categories,
}: {
  exercise: ExerciseWithCategories;
  categories: Category[];
}) {
  const [editing, setEditing] = useState(false);
  const [renameState, renameAction] = useActionState(renameExercise, initial);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  return (
    <div className="rounded-2xl bg-white/60 p-4">
      {editing ? (
        <form
          action={renameAction}
          className="flex items-center gap-2"
        >
          <input type="hidden" name="id" value={exercise.id} />
          <input
            name="name"
            defaultValue={exercise.name}
            autoFocus
            className="flex-1 rounded-xl bg-white/70 px-3 py-2 text-sm outline-none"
          />
          <button type="submit" onClick={() => setEditing(false)} aria-label="Save">
            <Check className="size-4 text-ink" />
          </button>
          <button type="button" onClick={() => setEditing(false)} aria-label="Cancel">
            <X className="size-4 text-ink-soft" />
          </button>
        </form>
      ) : (
        <div className="flex items-center justify-between">
          <span className="font-medium text-ink">{exercise.name}</span>
          <div className="flex items-center gap-3">
            <button onClick={() => setEditing(true)} aria-label="Rename exercise">
              <Pencil className="size-3.5 text-ink-soft" />
            </button>
            <form
              action={async (fd) => {
                const result = await deleteExercise(fd);
                setDeleteError(result.error);
              }}
            >
              <input type="hidden" name="id" value={exercise.id} />
              <button type="submit" aria-label="Delete exercise">
                <Trash2 className="size-3.5 text-ink-soft" />
              </button>
            </form>
          </div>
        </div>
      )}
      {renameState.error && <p className="mt-1 text-xs text-coral">{renameState.error}</p>}
      {deleteError && <p className="mt-1 text-xs text-coral">{deleteError}</p>}

      {categories.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {categories.map((c) => {
            const linked = exercise.category_ids.includes(c.id);
            return (
              <form key={c.id} action={toggleExerciseCategory}>
                <input type="hidden" name="exercise_id" value={exercise.id} />
                <input type="hidden" name="category_id" value={c.id} />
                <input type="hidden" name="linked" value={String(linked)} />
                <button
                  type="submit"
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    linked ? "bg-lavender-dim text-ink" : "bg-white/70 text-ink-soft/60"
                  }`}
                >
                  {c.name}
                </button>
              </form>
            );
          })}
        </div>
      )}
    </div>
  );
}
