"use client";

import { ApiStatus, useApi } from "@/lib/use-api";
import LogoutButton from "../logout-button";

export default function SettingsPage() {
  const me = useApi<{ id: number; username: string; email: string }>("/api/auth/me/");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      {!me.data || me.error ? (
        <ApiStatus {...me} />
      ) : (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted">Username</dt>
          <dd className="break-all">{me.data.username}</dd>
          <dt className="text-muted">Email</dt>
          <dd className="break-all">{me.data.email || "Not set"}</dd>
        </dl>
      )}
      <LogoutButton />
    </div>
  );
}
