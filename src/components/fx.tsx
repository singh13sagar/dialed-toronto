"use client";
import { useRef } from "react";

/** Mouse-follow spotlight card (React Bits SpotlightCard-style). */
export function Spotlight({
  children,
  className = "",
  color = "rgba(184, 93, 59, 0.12)",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onMouseMove={onMove} className={`spotlight relative ${className}`} style={{ ["--spot" as string]: color }}>
      {children}
    </div>
  );
}

/** Slow drifting warm aurora blobs — pure CSS, cheap on mobile. */
export function WarmAurora() {
  return (
    <div aria-hidden className="aurora pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
    </div>
  );
}

/** Shimmering text sweep (React Bits ShinyText-style). */
export function Shiny({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`shiny ${className}`}>{children}</span>;
}
