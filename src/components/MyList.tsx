"use client";
import { Copy, Trophy } from "lucide-react";
import { toast } from "sonner";
import type { Cafe } from "@/lib/types";
import { fmt, scoreColor } from "./ui";

export type Mine = {
  w: Record<string, number>;
  l: Record<string, number>;
  logs: Record<string, { cup: number; n: number }>;
};
export const EMPTY_MINE: Mine = { w: {}, l: {}, logs: {} };

export function loadMine(): Mine {
  try {
    const raw = localStorage.getItem("dialed_mine");
    if (raw) return { ...EMPTY_MINE, ...JSON.parse(raw) };
  } catch {}
  return EMPTY_MINE;
}
export function saveMine(m: Mine) {
  try {
    localStorage.setItem("dialed_mine", JSON.stringify(m));
  } catch {}
}

export type MyRow = { cafe: Cafe; w: number; l: number; cup: number | null; score: number };

export function rankMine(mine: Mine, cafes: Map<string, Cafe>): MyRow[] {
  const ids = new Set([...Object.keys(mine.w), ...Object.keys(mine.l), ...Object.keys(mine.logs)]);
  const rows: MyRow[] = [];
  for (const id of ids) {
    const cafe = cafes.get(id);
    if (!cafe) continue;
    const w = mine.w[id] ?? 0;
    const l = mine.l[id] ?? 0;
    const lg = mine.logs[id];
    const cup = lg ? lg.cup / lg.n : null;
    const score = (cup ?? 7) * 10 + (w - l) * 6 + w;
    rows.push({ cafe, w, l, cup, score });
  }
  return rows.sort((a, b) => b.score - a.score);
}

export function MyList({ rows }: { rows: MyRow[] }) {
  if (!rows.length)
    return (
      <div className="py-12 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-terra shadow-[3px_3px_0_var(--c-ink)]"><Trophy className="text-ink" /></span>
        <p className="mt-3 font-display text-xl italic text-ink">Your Toronto list starts with one tap.</p>
        <p className="mt-1 text-sm text-muted">Pick a winner in Quick Battle or log a cup — we&apos;ll rank your spots, Beli-style.</p>
      </div>
    );

  const copy = async () => {
    const top = rows.slice(0, 5).map((r, i) => `${i + 1}. ${r.cafe.name} (${r.cafe.neighborhood ?? "Toronto"})`);
    const text = `My Toronto coffee top ${top.length}, ranked on DIALED ☕\n${top.join("\n")}\n${typeof window !== "undefined" ? window.location.origin : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied your Top 5", { description: "Paste it anywhere" });
    } catch {
      toast.error("Couldn't copy — long-press to select instead");
    }
  };

  return (
    <div>
      <button
        onClick={copy}
        className="riso-btn mb-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-sm font-bold text-paper"
      >
        <Copy size={15} /> Copy My Toronto Top 5
      </button>
      <ol className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.cafe.id} className={`flex items-center gap-4 rounded-2xl border-2 px-4 py-3 ${i === 0 ? "border-ink bg-terra/15 shadow-[3px_3px_0_var(--c-ink)]" : "border-ink/15 bg-paper"}`}>
            <span className={`w-8 font-mono text-lg font-bold ${i < 3 ? "text-terra-dark" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-lg font-semibold text-ink">{r.cafe.name}</div>
              <div className="text-xs text-muted">{r.cafe.neighborhood}</div>
            </div>
            <div className="text-right font-mono text-xs">
              <div className="text-ink">
                {r.w}W · {r.l}L
              </div>
              {r.cup != null && <div className={scoreColor(r.cup)}>your cup {fmt(r.cup)}</div>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
