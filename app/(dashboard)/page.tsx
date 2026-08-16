import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getCategories,
  getRecentSessions,
  getSessionsThisWeekCount,
} from "@/lib/data";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function getWeekStrip() {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [categories, recentSessions, weekCount] = await Promise.all([
    getCategories(),
    getRecentSessions(4),
    getSessionsThisWeekCount(),
  ]);

  const firstName = user?.email?.split("@")[0] ?? "there";
  const today = new Date();
  const week = getWeekStrip();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink capitalize">
          Hello {firstName}
        </h1>
        <p className="mt-1 text-ink-soft">Make progress your daily habit</p>
      </div>

      <div className="flex justify-between rounded-[1.75rem] bg-white/60 p-3">
        {week.map((d, i) => {
          const isToday = d.toDateString() === today.toDateString();
          return (
            <div
              key={i}
              className={`flex w-10 flex-col items-center gap-1 rounded-2xl py-2 text-sm ${
                isToday ? "bg-ink text-cream" : "text-ink-soft"
              }`}
            >
              <span className="text-[11px] opacity-70">{DAY_LABELS[i]}</span>
              <span className="font-semibold">{d.getDate()}</span>
            </div>
          );
        })}
      </div>

      <Link
        href="/workout"
        className="relative overflow-hidden rounded-[2rem] bg-plum p-6 text-cream shadow-lg"
      >
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -right-2 bottom-6 h-16 w-16 rounded-full bg-white/10" />
        <p className="text-sm font-medium text-cream/70">
          {weekCount} session{weekCount === 1 ? "" : "s"} this week
        </p>
        <h2 className="mt-1 text-2xl font-bold">Start a Workout</h2>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink">
          Log sets <ArrowRight className="size-4" />
        </span>
      </Link>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-ink">Categories</h3>
          <Link href="/exercises" className="text-sm font-medium text-plum">
            Manage
          </Link>
        </div>
        {categories.length === 0 ? (
          <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
            No categories yet — add your first push/pull/leg day to get
            started.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <span
                key={c.id}
                className="rounded-full bg-sage-dim px-4 py-2 text-sm font-medium text-ink"
              >
                {c.name}
              </span>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-ink">Recent Sessions</h3>
          <Link href="/progress" className="text-sm font-medium text-plum">
            Progress
          </Link>
        </div>
        {recentSessions.length === 0 ? (
          <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink-soft">
            Your logged sessions will show up here.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {recentSessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {s.categories?.name ?? "Workout"}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {new Date(s.performed_at).toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-peach-dim px-3 py-1 text-xs font-semibold text-ink">
                  <Flame className="size-3.5" />
                  {s.set_count} sets
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
