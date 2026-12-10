"use client";
import { useState } from "react";
import { Dices, Loader2 } from "lucide-react";
import type { Cafe } from "@/lib/types";
import { scoreColor } from "./ui";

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
        className="dial mt-2.5 w-full"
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
}: {
  cafes: Cafe[];
  initialCafeId: string | null;
  initialHandle: string;
  onSubmit: (p: LogPayload) => Promise<boolean>;
}) {
  const [cafeId, setCafeId] = useState(initialCafeId ?? cafes[0]?.id ?? "");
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
  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium transition active:scale-95 ${
      on ? "border-ink bg-ink text-cream" : "border-hair bg-cream text-ink hover:border-ink/40"
    }`;

  return (
    <form onSubmit={submit} className="space-y-6 pb-4">
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <label className="block">
          <span className={label}>Café</span>
          <select
            value={cafeId}
            onChange={(e) => setCafeId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-hair bg-cream px-3 py-2.5 font-display text-lg text-ink outline-none focus:border-terra"
          >
            {cafes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.neighborhood}
              </option>
            ))}
          </select>
        </label>
        <label className="block w-40">
          <span className={label}>Handle</span>
          <div className="mt-1.5 flex items-center rounded-xl border border-hair bg-cream pl-3 focus-within:border-terra">
            <span className="text-muted">@</span>
            <input value={handle} onChange={(e) => setHandle(e.target.value)} className="w-full bg-transparent px-1 py-2.5 text-sm text-ink outline-none" />
            <button type="button" onClick={() => setHandle(randomHandle())} className="px-2 text-muted hover:text-terra" aria-label="Random handle">
              <Dices size={15} />
            </button>
          </div>
        </label>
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

      <div className="space-y-5 rounded-2xl border border-hair bg-cream/60 p-4">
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
        <span className={label}>Your one-line take</span>
        <input
          value={take}
          onChange={(e) => setTake(e.target.value)}
          maxLength={180}
          placeholder="Dialed-in Colombian espresso, zero seating, killer cardamom bun..."
          className="mt-1.5 w-full rounded-xl border border-hair bg-cream px-3 py-3 text-sm text-ink outline-none placeholder:text-muted/60 focus:border-terra"
        />
      </label>

      <button
        type="submit"
        disabled={busy || !cafeId}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-terra py-3.5 text-base font-semibold text-paper shadow-[0_10px_24px_-12px_rgba(184,93,59,0.9)] transition hover:bg-terra-dark disabled:opacity-60"
      >
        {busy ? <Loader2 size={18} className="animate-spin" /> : null}
        Post to the Index
      </button>
    </form>
  );
}
