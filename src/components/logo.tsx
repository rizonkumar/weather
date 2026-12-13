import { cn } from "@/lib/utils";

/** Horizon mark: a half sun resting on the horizon line. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-6", className)}>
      <path d="M6.5 15a5.5 5.5 0 0 1 11 0" stroke="var(--ember)" strokeWidth="2" strokeLinecap="round" />
      <path d="M2.5 15h19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 19h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-lg leading-none font-semibold tracking-[-0.02em]">
        Weather
      </span>
    </span>
  );
}
