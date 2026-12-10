"use client";
import { useState } from "react";
import { Dices, Loader2 } from "lucide-react";
import type { Cafe } from "@/lib/types";
import { scoreColor } from "./ui";
import { CafePicker } from "./CafePicker";

const DRINKS = ["Espresso", "Cortado", "Flat White", "Pour-Over (V60)", "Matcha", "Batch"];
const CHIPS = ["Dialed-In", "Bright/Floral", "Silky Milk", "Laptop Friendly", "Outlets", "Scratch Bakery", "Savory Food", "Standing Bar"];
const HANDLES = ["cortado_kid", "v60_purist", "oat_flatwhite", "crema_queen", "gesha_ghost", "bloom_timer", "ristretto_rae", "batch_brew_bob", "dialed_dan", "kalita_kat"];

export function randomHandle() {
  return HANDLES[Math.floor(Math.random() * HANDLES.length)] + "_" + Math.floor(Math.random() * 90 + 10);
}

export type LogPayload = {
  cafe_id: string;
  author_handle: string;
  drink_ordered: string;
  cup_score: number;
  vibe_score: number;
  food_score: number;
  tasting_chips: string[];
  one_liner: string;
};

function Dial({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const fill = ((value - 1) / 9) * 100;
  return (
    <div>
      <div className="flex items-end justify-between">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted">{label}</span>
        <span className={`font-mono text-3xl font-semibold leading-none ${scoreColor(value)}`}>{value.toFixed(1)}</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        step={0.1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="dial mt-3 w-full"
        style={{ ["--fill" as string]: `${fill}%` }}
        aria-label={`${label} score`}
      />
    </div>
  );
}

export function LogForm({
  cafes,
  initialCafeId,
  initialHandle,
  onSubmit,
  onAddCafe,
}: {
  cafes: Cafe[];
  initialCafeId: string | null;
  initialHandle: string;
  onSubmit: (p: LogPayload) => Promise<boolean>;
  onAddCafe?: (name: string, neighborhood: string) => Promise<string | null>;
}) {
  const [cafeId, setCafeId] = useState(initialCafeId ?? "");
  const [handle, setHandle] = useState(initialHandle);
  const [drink, setDrink] = useState("Cortado");
  const [cup, setCup] = useState(8.6);
  const [vibe, setVibe] = useState(8.2);
  const [food, setFood] = useState(7.8);
  const [chips, setChips] = useState<string[]>(["Dialed-In"]);
  const [take, setTake] = useState("");
  const [busy, setBusy] = useState(false);

  const toggle = (c: string) => setChips((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cafeId || busy) return;
    setBusy(true);
    const ok = await onSubmit({
      cafe_id: cafeId,
      author_handle: (handle.trim() || "anon").replace(/^@/, "").slice(0, 32),
      drink_ordered: drink,
      cup_score: Math.round(cup * 10) / 10,
      vibe_score: Math.round(vibe * 10) / 10,
      food_score: Math.round(food * 10) / 10,
      tasting_chips: chips,
      one_liner: take.trim().slice(0, 180),
    });
    setBusy(false);
    if (!ok) return;
  };

  const label = "font-mono text-[11px] font-semibold uppercase tracking-widest text-muted";
  const field = "rounded-xl border-2 border-ink bg-paper text-ink outline-none placeholder:text-muted/60 focus-within:shadow-[3px_3px_0_var(--c-terra)] focus:shadow-[3px_3px_0_var(--c-terra)]";
  const chip = (on: boolean) =>
    `min-h-10 rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition active:scale-95 ${
      on ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper text-ink hover:border-ink"
    }`;

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <span className={label}>Café</span>
        <div className="mt-2">
          <CafePicker cafes={cafes} value={cafeId} onChange={setCafeId} onCreate={onAddCafe} />
        </div>
      </div>

      <div>
        <span className={label}>Drink ordered</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {DRINKS.map((d) => (
            <button type="button" key={d} onClick={() => setDrink(d)} className={chip(drink === d)}>
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border-2 border-ink bg-cream p-4">
        <Dial label="Cup" value={cup} onChange={setCup} />
        <Dial label="Vibe" value={vibe} onChange={setVibe} />
        <Dial label="Food" value={food} onChange={setFood} />
      </div>

      <div>
        <span className={label}>Tasting chips</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <button type="button" key={c} onClick={() => toggle(c)} className={chip(chips.includes(c))}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className={label}>Your one-line take <span className="normal-case tracking-normal text-muted/70">(optional)</span></span>
        <textarea
          value={take}
          onChange={(e) => setTake(e.target.value)}
          maxLength={180}
          rows={2}
          placeholder="Dialed-in Colombian espresso, zero seating, killer cardamom bun..."
          className={`${field} mt-2 w-full resize-none px-3 py-2.5 text-[15px] leading-snug`}
        />
        <span className="mt-1 block text-right font-mono text-[10px] text-muted">{take.length}/180</span>
      </label>

      <label className="block">
        <span className={label}>Posting as</span>
        <div className={`${field} mt-2 flex items-center pl-3`}>
          <span className="font-semibold text-muted">@</span>
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            maxLength={32}
            autoCapitalize="none"
            autoCorrect="off"
            className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-[15px] text-ink outline-none"
          />
          <button type="button" onClick={() => setHandle(randomHandle())} className="grid h-11 w-11 place-items-center text-muted hover:text-terra-dark" aria-label="Random handle">
            <Dices size={17} />
          </button>
        </div>
      </label>

      <div className="sticky bottom-0 -mx-5 -mb-4 border-t-2 border-ink bg-paper px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:-mx-6 sm:px-6">
        <button
          type="submit"
          disabled={busy || !cafeId}
          className="flex w-full items-center justify-center gap-2 rounded-full riso-btn bg-terra py-3.5 text-base font-bold text-ink transition hover:bg-terra-dark disabled:opacity-50"
        >
          {busy ? <Loader2 size={18} className="animate-spin" /> : null}
          {cafeId ? `Post · ${cup.toFixed(1)} cup` : "Pick a café first"}
        </button>
      </div>
    </form>
  );
}
