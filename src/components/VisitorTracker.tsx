"use client";

import { useEffect } from "react";

export function VisitorTracker() {
  useEffect(() => {
    const key = "karta_cikancung_visited";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      fetch("/api/visit", { method: "POST" }).catch(() => {});
    }
  }, []);

  return null;
}

