"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiError } from "@/lib/api";
import { setToken } from "@/lib/token";
import WakeGlyph from "@/components/ui/background-ascii-wake";
import Logo from "./logo";

const input =
  "w-full rounded-2xl border border-transparent bg-background/70 px-5 py-3.5 outline-none placeholder:text-muted focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = Object.fromEntries(new FormData(formEl)) as Record<string, string>;
    const login = { username: form.username, password: form.password };
    setError("");
    setPending(true);
    try {
      if (isRegister) await api("/api/auth/register/", { method: "POST", auth: false, body: JSON.stringify(form) });
      const { token } = await api<{ token: string }>("/api/auth/login/", { method: "POST", auth: false, body: JSON.stringify(login) });
      setToken(token);
      // cacheComponents keeps this page's state after navigation: clear the password and pending flag.
      formEl.reset();
      router.replace("/tasks");
    } catch (err) {
      setError((err as ApiError).message ?? "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="relative flex flex-1 items-center justify-center px-4 py-10 md:justify-end md:pr-[10vw]">
      {/* Listens on its own canvas, so it sits behind the form without pointer-events-none. */}
      <WakeGlyph className="absolute inset-0" />
      <form
        onSubmit={onSubmit}
        className="relative w-full max-w-sm space-y-3 rounded-3xl border border-line bg-surface/80 p-8 shadow-xl backdrop-blur-md"
      >
        <div className="mb-6 flex flex-col items-center gap-3">
          <Logo size={64} />
          <h1 className="text-2xl font-semibold tracking-tight">fusion</h1>
          <p className="text-sm text-muted">{isRegister ? "Create your account" : "Welcome back"}</p>
        </div>
        <label className="block">
          <span className="sr-only">Username</span>
          <input name="username" placeholder="Username" required maxLength={150} autoComplete="username" className={input} />
        </label>
        {isRegister && (
          <label className="block">
            <span className="sr-only">Email</span>
            <input name="email" type="email" placeholder="Email" required autoComplete="email" className={input} />
          </label>
        )}
        <label className="block">
          <span className="sr-only">Password</span>
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
            autoComplete={isRegister ? "new-password" : "current-password"}
            className={input}
          />
        </label>
        <button
          disabled={pending}
          className="!mt-6 w-full rounded-2xl bg-accent px-4 py-3.5 font-medium text-accent-fg transition hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Please wait…" : isRegister ? "Sign up" : "Sign in"}
        </button>
        {error && (
          <p role="alert" className="whitespace-pre-line text-sm text-danger">
            {error}
          </p>
        )}
        <p className="pt-3 text-center text-sm text-muted">
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <Link href={isRegister ? "/login" : "/register"} className="text-foreground underline underline-offset-2">
            {isRegister ? "Sign in" : "Sign up, it's free!"}
          </Link>
        </p>
      </form>
    </main>
  );
}
