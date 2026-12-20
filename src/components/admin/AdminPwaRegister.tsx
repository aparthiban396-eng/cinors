"use client";

import { useEffect } from "react";

export default function AdminPwaRegister() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    navigator.serviceWorker
      .register("/admin/sw.js", { scope: "/admin/" })
      .catch((err) => {
        console.error("[Admin PWA] Service worker registration failed:", err);
      });
  }, []);

  return null;
}
