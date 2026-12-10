"use client";
import { Coffee, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Cafe, CupLog } from "@/lib/types";
import { CountUp, fmt, scoreColor } from "./ui";

export function TopBar({ totalCups, online, onLog }: { totalCups: number; online: number; onLog: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-hair bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-cream">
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
        <button
          onClick={onLog}
          className="group flex items-center gap-1.5 rounded-full bg-terra px-4 py-2 text-sm font-semibold text-paper shadow-[0_6px_18px_-8px_rgba(184,93,59,0.8)] transition hover:-translate-y-0.5 hover:bg-terra-dark active:translate-y-0"
        >
          <Plus size={16} className="transition group-hover:rotate-90" />
          Log a Cup
        </button>
      </div>
    </header>
  );
}

export function Ticker({ logs, cafes }: { logs: CupLog[]; cafes: Map<string, Cafe> }) {
  if (!logs.length) {
    return (
      <div className="border-b border-hair bg-paper/70 py-2 text-center text-xs text-muted">
        Waiting for the first tasting note of the night…
      </div>
    );
  }
  const items = logs.slice(0, 20);
  const row = (keyPrefix: string) =>
    items.map((l) => {
      const cafe = cafes.get(l.cafe_id);
      return (
        <span key={keyPrefix + l.id} className="flex shrink-0 items-center gap-2 px-5 text-[13px]">
          <span className="font-semibold text-ink">@{l.author_handle ?? "anon"}</span>
          <span className="text-hair">·</span>
          <span className="font-display italic text-ink">{cafe?.name ?? "somewhere good"}</span>
          {l.drink_ordered && (
            <>
              <span className="text-hair">·</span>
              <span className="text-muted">{l.drink_ordered}</span>
            </>
          )}
          <span className="text-hair">·</span>
          <span className={`font-mono font-semibold ${scoreColor(l.cup_score)}`}>{fmt(l.cup_score)} Cup</span>
          {l.one_liner && <span className="max-w-[28ch] truncate text-muted">— “{l.one_liner}”</span>}
          <span className="pl-3 text-terra/50">✦</span>
        </span>
      );
    });
  return (
    <div className="relative overflow-hidden border-b border-hair bg-paper/80">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-paper via-paper to-transparent pl-4 pr-8">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-terra">Tasting notes</span>
      </div>
      <AnimatePresence initial={false}>
        <motion.div
          key={items[0]?.id}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="marquee flex w-max py-2.5 pl-36"
        >
          {row("a")}
          {row("b")}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
