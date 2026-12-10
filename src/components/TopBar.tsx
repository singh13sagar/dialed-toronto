"use client";
import { Coffee, Plus, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Cafe, CupLog } from "@/lib/types";
import { CountUp, fmt, scoreColor } from "./ui";
import { Magnet } from "./fx";

export function TopBar({ totalCups, online, myCount, onMine, onLog }: { totalCups: number; online: number; myCount: number; onMine: () => void; onLog: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-hair bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-ink text-cream sm:flex">
            <Coffee size={17} strokeWidth={2.2} />
          </div>
          <div className="leading-none">
            <div className="font-display text-2xl font-semibold tracking-tight">DIALED</div>
            <div className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted sm:block">
              Toronto Specialty Coffee Index
            </div>
          </div>
          <div className="ml-1 flex items-center gap-1.5 rounded-full border border-matcha/25 bg-matcha/8 px-2.5 py-1">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-matcha" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-matcha">
              <CountUp value={online} /> tasting live
            </span>
          </div>
          <div className="hidden items-center rounded-full border border-hair bg-paper px-2.5 py-1 md:flex">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
              <CountUp value={totalCups} /> cups logged
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
        <button
          onClick={onMine}
          className="flex items-center gap-1.5 rounded-full border border-hair bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:border-ink"
        >
          <Trophy size={15} className="text-terra" />
          <span className="hidden sm:inline">My List</span>
          <span className="font-mono text-xs text-muted">({myCount})</span>
        </button>
        <Magnet>
        <button
          onClick={onLog}
          className="group flex items-center gap-1.5 rounded-full bg-terra px-4 py-2 text-sm font-semibold text-paper shadow-[0_6px_18px_-8px_rgba(184,93,59,0.8)] transition hover:-translate-y-0.5 hover:bg-terra-dark active:translate-y-0"
        >
          <Plus size={16} className="transition group-hover:rotate-90" />
          <span className="hidden sm:inline">Log a Cup</span>
          <span className="sm:hidden">Log</span>
        </button>
        </Magnet>
        </div>
      </div>
    </header>
  );
}

export function Ticker({ logs, cafes }: { logs: CupLog[]; cafes: Map<string, Cafe> }) {
  const [i, setI] = useState(0);
  const items = logs.slice(0, 15);
  const latest = items[0]?.id;
  useEffect(() => {
    const reset = setTimeout(() => setI(0), 0);
    return () => clearTimeout(reset);
  }, [latest]);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);

  const l = items[i % Math.max(1, items.length)];
  const cafe = l ? cafes.get(l.cafe_id) : undefined;
  return (
    <div className="border-b border-hair/70 bg-paper/60">
      <div className="mx-auto flex h-10 max-w-6xl items-center gap-3 overflow-hidden px-4 sm:px-6">
        <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-widest text-terra">Just tasted</span>
        <div className="relative h-full min-w-0 flex-1">
          <AnimatePresence mode="wait">
            {l ? (
              <motion.div
                key={l.id}
                initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 flex items-center gap-2 truncate text-[13px]"
              >
                <span className="font-semibold text-ink">@{l.author_handle ?? "anon"}</span>
                <span className="text-muted">at</span>
                <span className="font-display italic text-ink">{cafe?.name ?? "somewhere good"}</span>
                <span className={`font-mono font-semibold ${scoreColor(l.cup_score)}`}>{fmt(l.cup_score)}</span>
                {l.one_liner && <span className="truncate text-muted">“{l.one_liner}”</span>}
              </motion.div>
            ) : (
              <span className="absolute inset-0 flex items-center text-[13px] text-muted">Waiting for the first tasting note…</span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
