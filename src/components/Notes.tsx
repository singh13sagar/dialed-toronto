"use client";
import type { CupLog } from "@/lib/types";
import { fmt, scoreColor, timeAgo } from "./ui";

export function Notes({ logs, loading }: { logs: CupLog[]; loading: boolean }) {
  if (loading) return <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-cream" />)}</div>;
  if (!logs.length)
    return <p className="py-10 text-center font-display text-lg italic text-muted">No notes yet. Be the first to log a cup here.</p>;
  return (
    <ul className="space-y-3">
      {logs.map((l) => (
        <li key={l.id} className="rounded-2xl border-2 border-ink/15 bg-paper p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-ink">@{l.author_handle ?? "anon"}</span>
            <span className="font-mono text-[11px] text-muted">{timeAgo(l.created_at)}</span>
          </div>
          {l.drink_ordered && <div className="mt-0.5 text-xs text-muted">{l.drink_ordered}</div>}
          {l.one_liner && <p className="mt-2 font-display text-[17px] italic leading-snug text-ink">“{l.one_liner}”</p>}
          <div className="mt-3 flex gap-4 border-t border-dashed border-ink/20 pt-2.5 font-mono text-xs text-muted">
            <span>CUP <b className={scoreColor(l.cup_score)}>{fmt(l.cup_score)}</b></span>
            <span>VIBE <b className={scoreColor(l.vibe_score)}>{fmt(l.vibe_score)}</b></span>
            <span>FOOD <b className={scoreColor(l.food_score)}>{fmt(l.food_score)}</b></span>
          </div>
          {l.tasting_chips && l.tasting_chips.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {l.tasting_chips.map((c) => (
                <span key={c} className="rounded-full bg-cream px-2 py-0.5 text-[11px] font-medium text-ink">{c}</span>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
