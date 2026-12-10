"use client";
import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";

export function scoreColor(v: number | null | undefined) {
  if (v == null) return "text-muted";
  if (v >= 9) return "text-matcha";
  if (v >= 8) return "text-terra";
  return "text-muted";
}

export function fmt(v: number | null | undefined) {
  return v == null ? "—" : Number(v).toFixed(1);
}

export function CountUp({ value, className, decimals = 0 }: { value: number; className?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const controls = animate(prev.current, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = v.toFixed(decimals);
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, decimals]);
  return <span ref={ref} className={className}>{value.toFixed(decimals)}</span>;
}

export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border border-hair bg-cream px-2.5 py-0.5 text-[11px] font-medium text-muted ${className}`}>
      {children}
    </span>
  );
}

export function useFlash(dep: unknown) {
  const [flash, setFlash] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const on = setTimeout(() => setFlash(true), 0);
    const off = setTimeout(() => setFlash(false), 1200);
    return () => {
      clearTimeout(on);
      clearTimeout(off);
    };
  }, [dep]);
  return flash;
}

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
