"use client";
import { useMemo, useRef, useState } from "react";
import { Check, MapPin, Search, X } from "lucide-react";
import type { Cafe } from "@/lib/types";
import { fmt } from "./ui";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Tappable, searchable café chooser. Collapses to a single "selected" card once picked. */
export function CafePicker({ cafes, value, onChange }: { cafes: Cafe[]; value: string; onChange: (id: string) => void }) {
  const selected = cafes.find((c) => c.id === value) ?? null;
  const [open, setOpen] = useState(!selected);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    const n = norm(q.trim());
    const rows = n ? cafes.filter((c) => norm(`${c.name} ${c.neighborhood ?? ""}`).includes(n)) : cafes;
    return [...rows].sort((a, b) => a.name.localeCompare(b.name));
  }, [cafes, q]);

  if (!open && selected)
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setQ("");
          setTimeout(() => input.current?.focus(), 30);
        }}
        className="group flex w-full items-center gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-left shadow-[3px_3px_0_var(--c-ink)] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--c-ink)]"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-terra text-ink">
          <Check size={18} strokeWidth={3} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-xl font-semibold leading-tight text-ink">{selected.name}</span>
          <span className="block truncate text-xs text-muted">{selected.neighborhood ?? "Toronto"}</span>
        </span>
        <span className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-xs font-semibold text-ink group-hover:bg-cream">Change</span>
      </button>
    );

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink bg-paper">
      <div className="flex items-center gap-2 border-b-2 border-ink px-3">
        <Search size={16} className="shrink-0 text-muted" />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (list[0]) {
                onChange(list[0].id);
                setOpen(false);
              }
            }
          }}
          placeholder={`Search ${cafes.length} cafés or a neighbourhood`}
          aria-label="Search cafés"
          className="min-w-0 flex-1 bg-transparent py-3 text-base text-ink outline-none placeholder:text-muted/70"
        />
        {q ? (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-cream hover:text-ink">
            <X size={15} />
          </button>
        ) : selected ? (
          <button type="button" onClick={() => setOpen(false)} className="px-1 text-xs font-semibold text-muted hover:text-ink">
            Cancel
          </button>
        ) : null}
      </div>
      <ul role="listbox" aria-label="Cafés" className="max-h-60 overflow-y-auto overscroll-contain">
        {list.map((c) => {
          const on = c.id === value;
          return (
            <li key={c.id}>
              <button
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => {
                  onChange(c.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 border-b border-ink/10 px-4 py-2.5 text-left transition last:border-0 hover:bg-cream focus-visible:bg-cream focus-visible:outline-none ${on ? "bg-terra/15" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{c.name}</span>
                  <span className="flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin size={11} /> {c.neighborhood ?? "Toronto"}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs font-semibold text-ink">{fmt(c.cup_score)}</span>
                {on && <Check size={16} className="shrink-0 text-terra-dark" strokeWidth={3} />}
              </button>
            </li>
          );
        })}
        {!list.length && <li className="px-4 py-6 text-center text-sm text-muted">No café matches “{q}”. Try a neighbourhood.</li>}
      </ul>
    </div>
  );
}
