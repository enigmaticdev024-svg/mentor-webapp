import { BRAND } from "@/lib/config";
import { cn } from "./ui/primitives";

/** Two interlocking arcs: knowledge flowing both ways. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#5b35e0" />
      <path d="M9 19a7 7 0 0 1 12.5-4.3" stroke="#a2ecdd" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M23 13a7 7 0 0 1-12.5 4.3" stroke="#ffd9a5" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="21.6" cy="14.6" r="1.9" fill="#a2ecdd" />
      <circle cx="10.4" cy="17.4" r="1.9" fill="#ffd9a5" />
    </svg>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className={cn("text-lg font-extrabold tracking-tight", light ? "text-white" : "text-ink")}>
        {BRAND.name}
      </span>
    </span>
  );
}
