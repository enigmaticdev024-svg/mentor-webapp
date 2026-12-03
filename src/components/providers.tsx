"use client";

import type { ReactNode } from "react";
import { useHydrated } from "@/lib/hooks";
import { Toaster } from "./ui/overlay";
import { DemoGuide } from "./demo-guide";
import { Logo } from "./logo";

/**
 * All demo state lives in localStorage, so the UI renders on the client
 * only. In production these pages would be server-rendered from Supabase.
 */
export function Providers({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="animate-pulse">
          <Logo />
        </div>
      </div>
    );
  }
  return (
    <>
      {children}
      <Toaster />
      <DemoGuide />
    </>
  );
}
