"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, type ApiError } from "@/lib/api";
import { setToken } from "@/lib/token";

const input =
  "w-full rounded-lg border border-line bg-background px-3 py-2 outline-none focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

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
      if (isRegister) await api("/api/auth/register/", { method: "POST", body: JSON.stringify(form) });
      const { token } = await api<{ token: string }>("/api/auth/login/", { method: "POST", body: JSON.stringify(login) });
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
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-accent">fusion</p>
          <h1 className="text-2xl font-semibold">{isRegister ? "Create account" : "Welcome back"}</h1>
        </div>
        <label className="block space-y-1 text-sm">
          <span>Username</span>
          <input name="username" required maxLength={150} autoComplete="username" className={input} />
        </label>
        {isRegister && (
          <label className="block space-y-1 text-sm">
            <span>Email</span>
            <input name="email" type="email" required autoComplete="email" className={input} />
          </label>
        )}
        <label className="block space-y-1 text-sm">
          <span>Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete={isRegister ? "new-password" : "current-password"}
            className={input}
          />
        </label>
        <button
          disabled={pending}
          className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-accent-fg transition hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Please wait…" : isRegister ? "Sign up" : "Log in"}
        </button>
        {error && (
          <p role="alert" className="whitespace-pre-line text-sm text-danger">
            {error}
          </p>
        )}
        <p className="text-center text-sm text-muted">
          {isRegister ? "Have an account? " : "New here? "}
          <Link href={isRegister ? "/login" : "/register"} className="font-medium text-accent">
            {isRegister ? "Log in" : "Create one"}
          </Link>
        </p>
      </form>
    </main>
  );
}
