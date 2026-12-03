"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ThreadList } from "@/components/thread-list";
import { cn } from "@/components/ui/primitives";

export default function MessagesLayout({ children }: { children: ReactNode }) {
  const inThread = usePathname() !== "/messages";
  return (
    <div className="lg:grid lg:grid-cols-[320px_1fr] lg:gap-5">
      <div className={cn(inThread && "hidden lg:block")}>
        <ThreadList />
      </div>
      <div className={cn(!inThread && "hidden lg:block")}>{children}</div>
    </div>
  );
}
