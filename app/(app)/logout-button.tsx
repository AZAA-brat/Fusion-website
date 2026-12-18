"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { clearToken } from "@/lib/token";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    try {
      await api("/api/auth/logout/", { method: "POST" });
    } catch {
      // Token is dropped locally even if the server call fails.
    } finally {
      clearToken();
      router.replace("/login");
    }
  }

  return (
    <button onClick={logout} className="rounded-lg px-3 py-1.5 text-muted hover:text-foreground">
      Logout
    </button>
  );
}
