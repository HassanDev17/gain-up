import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/BottomNav";
import { signOut } from "@/app/login/actions";
import { LogOut } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="flex items-center justify-between px-6 pt-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-cream">
            {(user.email ?? "?").charAt(0).toUpperCase()}
          </span>
          <span className="text-sm text-ink-soft">{user.email}</span>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            aria-label="Sign out"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/60 text-ink-soft transition-colors hover:bg-white"
          >
            <LogOut className="size-4" />
          </button>
        </form>
      </header>

      <main className="flex-1 px-6 pt-6 pb-32">{children}</main>

      <BottomNav />
    </div>
  );
}
