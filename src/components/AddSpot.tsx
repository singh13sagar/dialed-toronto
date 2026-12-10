"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export const HOODS: Record<string, [number, number]> = {
  "Kensington Market": [43.6547, -79.4005],
  "Queen West": [43.6476, -79.4096],
  Ossington: [43.649, -79.42],
  "Little Italy": [43.6555, -79.414],
  "The Annex": [43.6703, -79.407],
  Leslieville: [43.6626, -79.333],
  Riverside: [43.659, -79.35],
  "Liberty Village": [43.6383, -79.42],
  "Financial District": [43.6481, -79.381],
  Yorkville: [43.671, -79.393],
  "The Junction": [43.6655, -79.468],
  Roncesvalles: [43.649, -79.45],
  "Distillery District": [43.6503, -79.3596],
  Chinatown: [43.6529, -79.398],
  Bloordale: [43.659, -79.438],
  "Church-Wellesley": [43.6655, -79.3807],
  "St. Lawrence": [43.6487, -79.3716],
};
const ROASTS = ["Light / Nordic", "Medium / Balanced", "Traditional"];
const FOOD = ["Scratch Bakery", "Savory Kitchen", "Curated Pastries", "Coffee First"];
const VIBES = ["Laptop Friendly", "Standing Bar", "Hi-Fi Vinyl", "Date Spot", "Quiet", "Patio", "Natural Light"];
const BREWS = ["Espresso", "Pour-Over (V60)", "Batch", "Matcha"];

export type NewSpot = {
  name: string;
  neighborhood: string;
  roast_profile: string;
  food_tier: string;
  vibe_tags: string[];
  brew_methods: string[];
  signature_order: string;
};

export function AddSpot({ onSubmit }: { onSubmit: (s: NewSpot) => Promise<boolean> }) {
  const [name, setName] = useState("");
  const [hood, setHood] = useState("Ossington");
  const [roast, setRoast] = useState(ROASTS[0]);
  const [food, setFood] = useState(FOOD[3]);
  const [vibes, setVibes] = useState<string[]>([]);
  const [brews, setBrews] = useState<string[]>(["Espresso"]);
  const [order, setOrder] = useState("");
  const [busy, setBusy] = useState(false);

  const label = "font-mono text-[11px] font-semibold uppercase tracking-widest text-muted";
  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium transition active:scale-95 ${on ? "border-ink bg-ink text-cream" : "border-hair bg-cream text-ink hover:border-ink/40"}`;
  const tog = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim() || busy) return;
        setBusy(true);
        await onSubmit({ name: name.trim().slice(0, 60), neighborhood: hood, roast_profile: roast, food_tier: food, vibe_tags: vibes, brew_methods: brews, signature_order: order.trim().slice(0, 80) });
        setBusy(false);
      }}
      className="space-y-6 pb-4"
    >
      <label className="block">
        <span className={label}>Café name</span>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Hidden gem on Dundas"
          className="mt-1.5 w-full rounded-xl border border-hair bg-cream px-3 py-3 font-display text-lg text-ink outline-none placeholder:text-muted/50 focus:border-terra"
        />
      </label>
      <label className="block">
        <span className={label}>Neighbourhood</span>
        <select value={hood} onChange={(e) => setHood(e.target.value)} className="mt-1.5 w-full rounded-xl border border-hair bg-cream px-3 py-2.5 text-ink outline-none focus:border-terra">
          {Object.keys(HOODS).map((h) => (
            <option key={h}>{h}</option>
          ))}
        </select>
      </label>
      <div>
        <span className={label}>Roast</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {ROASTS.map((r) => (
            <button type="button" key={r} onClick={() => setRoast(r)} className={chip(roast === r)}>{r}</button>
          ))}
        </div>
      </div>
      <div>
        <span className={label}>Brew</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {BREWS.map((r) => (
            <button type="button" key={r} onClick={() => tog(brews, setBrews, r)} className={chip(brews.includes(r))}>{r}</button>
          ))}
        </div>
      </div>
      <div>
        <span className={label}>Food</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {FOOD.map((r) => (
            <button type="button" key={r} onClick={() => setFood(r)} className={chip(food === r)}>{r}</button>
          ))}
        </div>
      </div>
      <div>
        <span className={label}>Vibe</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {VIBES.map((r) => (
            <button type="button" key={r} onClick={() => tog(vibes, setVibes, r)} className={chip(vibes.includes(r))}>{r}</button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className={label}>Order this (optional)</span>
        <input value={order} onChange={(e) => setOrder(e.target.value)} placeholder="Cardamom cortado" className="mt-1.5 w-full rounded-xl border border-hair bg-cream px-3 py-3 text-sm text-ink outline-none placeholder:text-muted/50 focus:border-terra" />
      </label>
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-full riso-btn bg-terra py-3.5 text-base font-semibold text-ink transition hover:bg-terra-dark disabled:opacity-50"
      >
        {busy && <Loader2 size={18} className="animate-spin" />} Add to the Index
      </button>
    </form>
  );
}
