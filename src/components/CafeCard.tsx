"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, MapPin, MessageSquareQuote, Plus, Sparkles, Wrench } from "lucide-react";
import type { Cafe } from "@/lib/types";
import { CountUp, Pill, fmt, scoreColor, useFlash } from "./ui";

function Metric({ label, value }: { label: string; value: number | null }) {
  const flash = useFlash(value);
  return (
    <div className={`flex-1 rounded-xl border px-3 py-2 transition-colors duration-700 ${flash ? "border-matcha bg-matcha/10" : "border-hair bg-cream"}`}>
      <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">{label}</div>
      <div className={`font-mono text-2xl font-semibold leading-tight ${scoreColor(value)}`}>{value == null ? fmt(value) : <CountUp value={Number(value)} decimals={1} />}</div>
    </div>
  );
}

export function CafeCard({
  cafe,
  rank,
  reasons,
  onLog,
  onNotes,
  distanceKm,
  highlight,
}: {
  highlight?: boolean;
  distanceKm?: number;
  cafe: Cafe;
  rank: number;
  reasons?: string[];
  onLog: () => void;
  onNotes: () => void;
}) {
  const eloFlash = useFlash(cafe.elo_rating);
  const [open, setOpen] = useState(false);
  const tags = [...(cafe.vibe_tags ?? []).slice(0, 2), ...(cafe.food_tags ?? []).slice(0, 1)];
  return (
    <motion.article
      id={`cafe-${cafe.id}`}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}
      className={`spotlight group relative flex flex-col ${highlight ? "ring-4 ring-[var(--c-yellow)] ring-offset-2 ring-offset-[var(--c-cream)]" : ""} rounded-[28px] border border-hair/80 bg-paper p-5 riso-shadow transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:riso-shadow sm:p-6`}
      style={{ ["--spot" as string]: "rgba(255, 72, 176, 0.10)" }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-bold text-ink">#{String(rank).padStart(2, "0")}</span>
        <span
          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors duration-700 ${
            eloFlash ? "bg-matcha text-paper" : "bg-ink text-cream"
          }`}
        >
          <CountUp value={cafe.elo_rating ?? 1500} /> ELO
        </span>
        {distanceKm != null && (
          <span className="rounded-md bg-matcha/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-matcha">{distanceKm < 10 ? distanceKm.toFixed(1) : Math.round(distanceKm)} km</span>
        )}
      </div>

      <div className="mt-3">
        <h3 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-ink">{cafe.name}</h3>
        <div className="mt-0.5 flex items-center gap-1 text-sm text-muted">
          <MapPin size={13} /> {cafe.neighborhood}
        </div>
      </div>

      {reasons && reasons.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-matcha/10 px-2.5 py-0.5 text-[11px] font-semibold text-matcha">
            <Sparkles size={11} /> Matched: {reasons.join(" · ")}
          </span>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Metric label="Cup" value={cafe.cup_score} />
        <Metric label="Vibe" value={cafe.vibe_score} />
        <Metric label="Food" value={cafe.food_score} />
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-3 flex items-center gap-1 self-start text-xs font-semibold text-muted transition hover:text-ink"
        aria-expanded={open}
      >
        {open ? "Less" : "Order, gear & vibe"}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-1.5 pt-3">
              {cafe.roast_profile && <Pill>{cafe.roast_profile}</Pill>}
              {cafe.food_tier && <Pill className="border-terra/25 bg-terra/5 text-terra">{cafe.food_tier}</Pill>}
            </div>
            <dl className="mt-3 space-y-1.5 text-sm">
              {cafe.signature_order && (
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted pt-0.5">Order</dt>
                  <dd className="font-medium text-ink">{cafe.signature_order}</dd>
                </div>
              )}
              {cafe.gear_notes && (
                <div className="flex gap-2">
                  <dt className="flex w-24 shrink-0 items-start gap-1 font-mono text-[10px] uppercase tracking-wider text-muted pt-0.5">
                    <Wrench size={10} className="mt-0.5" /> Gear
                  </dt>
                  <dd className="text-ink/80">{cafe.gear_notes}</dd>
                </div>
              )}
            </dl>
            {cafe.blurb && <p className="mt-3 line-clamp-2 font-display text-[15px] italic leading-snug text-muted">{cafe.blurb}</p>}

            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <Pill key={t}>{t}</Pill>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto flex gap-2 pt-5">
        <button
          onClick={onLog}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full riso-btn bg-terra px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-terra-dark"
        >
          <Plus size={15} /> Log a Cup
        </button>
        <button
          onClick={onNotes}
          className="flex items-center gap-1.5 rounded-full border border-hair bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ink"
        >
          <MessageSquareQuote size={15} /> Notes <span className="font-mono text-muted">({cafe.log_count ?? 0})</span>
        </button>
      </div>
    </motion.article>
  );
}
