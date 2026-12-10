import type { Cafe } from "./types";

const STOP = new Set(["and", "the", "with", "for", "spot", "a", "an", "of", "to", "in", "+", "good", "best", "place"]);

const SYN: Record<string, string[]> = {
  bright: ["light", "nordic", "bright", "floral", "fruit", "washed"],
  washed: ["washed", "light", "nordic", "ethiopia"],
  "pour-over": ["pour", "v60", "filter", "chemex", "kalita", "origami"],
  pourover: ["pour", "v60", "filter", "chemex", "kalita"],
  quiet: ["quiet", "calm", "study", "laptop", "work", "cozy"],
  outlets: ["outlet", "laptop", "work", "plug"],
  laptop: ["laptop", "work", "outlet", "wifi"],
  scratch: ["scratch", "bakery", "baked"],
  bakery: ["bakery", "scratch", "pastr", "croissant", "bun"],
  "hi-fi": ["hi-fi", "hifi", "vinyl", "record", "listening", "music"],
  vinyl: ["vinyl", "record", "hi-fi", "hifi", "music"],
  date: ["date", "cozy", "evening", "wine", "intimate", "moody"],
  vegetarian: ["vegetarian", "vegan", "veg", "plant"],
  vegan: ["vegan", "plant", "veg"],
  savory: ["savory", "savoury", "sandwich", "kitchen", "toast", "brunch"],
  food: ["food", "kitchen", "savory", "bakery"],
  espresso: ["espresso", "cortado", "shot"],
  matcha: ["matcha", "tea"],
};

type Field = { label: string; weight: number; get: (c: Cafe) => string[] };

const FIELDS: Field[] = [
  { label: "Name", weight: 4, get: (c) => [c.name] },
  { label: "Hood", weight: 3, get: (c) => [c.neighborhood ?? ""] },
  { label: "Roast", weight: 3, get: (c) => [c.roast_profile ?? ""] },
  { label: "Brew", weight: 3, get: (c) => c.brew_methods ?? [] },
  { label: "Vibe", weight: 3, get: (c) => c.vibe_tags ?? [] },
  { label: "Food", weight: 3, get: (c) => [c.food_tier ?? "", ...(c.food_tags ?? [])] },
  { label: "Gear", weight: 1, get: (c) => [c.gear_notes ?? ""] },
  { label: "Blurb", weight: 1, get: (c) => [c.blurb ?? ""] },
];

export type SearchHit = { cafe: Cafe; score: number; reasons: string[] };

export function searchCafes(cafes: Cafe[], query: string): SearchHit[] | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const tokens = q
    .split(/[\s,/]+/)
    .map((t) => t.replace(/[^a-z0-9-]/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t));
  if (!tokens.length) return null;

  const hits: SearchHit[] = [];
  for (const cafe of cafes) {
    let score = 0;
    const reasons = new Set<string>();
    for (const tok of tokens) {
      const terms = [tok, ...(SYN[tok] ?? [])];
      let best = 0;
      let bestReason = "";
      for (const f of FIELDS) {
        for (const value of f.get(cafe)) {
          const v = value.toLowerCase();
          if (!v) continue;
          const direct = v.includes(tok);
          const syn = !direct && terms.some((t) => v.includes(t));
          if (direct || syn) {
            const s = f.weight * (direct ? 1 : 0.7);
            if (s > best) {
              best = s;
              bestReason = f.label === "Blurb" || f.label === "Gear" || f.label === "Name" ? tok : value;
            }
          }
        }
      }
      if (best > 0) {
        score += best;
        reasons.add(bestReason);
      }
    }
    if (score > 0) hits.push({ cafe, score, reasons: [...reasons].slice(0, 3) });
  }
  return hits.sort((a, b) => b.score - a.score);
}
