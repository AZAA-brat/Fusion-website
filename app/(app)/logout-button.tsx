"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { clearToken } from "@/lib/token";

export default function LogoutButton({ className, children = "Log out" }: { className?: string; children?: React.ReactNode }) {
  const router = useRouter();

  async function logout() {
    try {
      await api("/api/auth/logout/", { method: "POST" });
    } catch {

    } finally {
      clearToken();
      router.replace("/login");
    }
  }

  return (
    <button onClick={logout} className={className ?? "rounded-lg border border-line px-3 py-1.5 text-sm text-danger hover:bg-background"}>
      {children}
    </button>
  );
}
