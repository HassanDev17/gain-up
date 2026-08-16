import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-cream px-6 pt-14 pb-10">
      {/* decorative shapes */}
      <div className="pointer-events-none absolute -top-10 right-6 h-40 w-40 rotate-12 rounded-[2.5rem] bg-sage" />
      <div className="pointer-events-none absolute top-36 -left-10 h-32 w-32 rounded-full bg-lavender" />
      <div className="pointer-events-none absolute top-6 left-16 h-24 w-24 -rotate-6 rounded-3xl bg-peach" />

      <div className="relative z-10 mt-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-cream">
          GainUp
        </span>
        <h1 className="mt-8 text-5xl leading-[1.05] font-extrabold tracking-tight text-ink">
          Go For
          <br />
          <span className="italic font-medium">Stronger Lifts</span>
          <br />
          with GainUp
        </h1>
        <p className="mt-4 max-w-xs text-ink-soft">
          Log every set, track every category, and watch your progressive
          overload climb week over week.
        </p>
      </div>

      <div className="relative z-10 mt-auto pt-16">
        <LoginForm />
      </div>
    </main>
  );
}
