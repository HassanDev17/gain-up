"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { signIn, signUp, type AuthState } from "./actions";

const initialState: AuthState = { error: null };

export function LoginForm() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  return (
    <div className="rounded-[2rem] bg-ink p-6 text-cream shadow-xl">
      <div className="mb-5 flex gap-1 rounded-full bg-white/10 p-1">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
            mode === "signin" ? "bg-cream text-ink" : "text-cream/60"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
            mode === "signup" ? "bg-cream text-ink" : "text-cream/60"
          }`}
        >
          Sign Up
        </button>
      </div>

      <AuthForm key={mode} mode={mode} />
    </div>
  );
}

function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        autoComplete="email"
        className="rounded-2xl bg-white/10 px-4 py-3.5 text-cream placeholder:text-cream/50 outline-none focus:ring-2 focus:ring-sage"
      />
      <input
        name="password"
        type="password"
        required
        minLength={6}
        placeholder="Password"
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        className="rounded-2xl bg-white/10 px-4 py-3.5 text-cream placeholder:text-cream/50 outline-none focus:ring-2 focus:ring-sage"
      />

      {state.error && (
        <p className="rounded-xl bg-coral/20 px-3 py-2 text-sm text-coral">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 flex items-center justify-center gap-2 rounded-full bg-sage px-5 py-3.5 font-semibold text-ink transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <>
            {mode === "signin" ? "Start" : "Create account"}
            <ArrowRight className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}
