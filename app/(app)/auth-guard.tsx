"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getToken } from "@/lib/token";

// Token lives in localStorage, so the check runs after mount. Sibling, not a wrapper:
// wrapping children in a browser-only component breaks Next's instant-UI validation.
export default function AuthGuard() {
  const router = useRouter();

  useEffect(() => {
    if (!getToken()) router.replace("/login");
  }, [router]);

  return null;
}
