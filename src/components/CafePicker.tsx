"use client";
import { useMemo, useRef, useState } from "react";
import { Check, Loader2, MapPin, Plus, Search, X } from "lucide-react";
import { HOODS } from "./AddSpot";
import type { Cafe } from "@/lib/types";
import { fmt } from "./ui";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Tappable, searchable café chooser. Collapses to a single "selected" card once picked. */
export function CafePicker({
  cafes,
  value,
  onChange,
  onCreate,
}: {
  cafes: Cafe[];
  value: string;
  onChange: (id: string) => void;
  onCreate?: (name: string, neighborhood: string) => Promise<string | null>;
}) {
  const selected = cafes.find((c) => c.id === value) ?? null;
  const [open, setOpen] = useState(!selected);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [adding, setAdding] = useState(false); // showing the neighbourhood step
  const [busy, setBusy] = useState(false);

  const create = async (hood: string) => {
    if (!onCreate || busy) return;
    setBusy(true);
    const id = await onCreate(q.trim().slice(0, 60), hood);
    setBusy(false);
    if (id) {
      onChange(id);
      setAdding(false);
      setOpen(false);
    }
  };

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
          onChange={(e) => {
            setQ(e.target.value);
            setAdding(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (list[0]) {
                onChange(list[0].id);
                setOpen(false);
              } else if (onCreate && q.trim().length > 1) setAdding(true);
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
      <ul role="listbox" aria-label="Cafés" className="max-h-72 overflow-y-auto overscroll-contain">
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
        {!list.length && !q.trim() && <li className="px-4 py-6 text-center text-sm text-muted">No cafés yet.</li>}
        {q.trim().length > 1 && onCreate && !adding && !list.some((c) => norm(c.name) === norm(q.trim())) && (
          <li>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="flex w-full items-center gap-3 bg-cream px-4 py-3 text-left transition hover:bg-terra/20 focus-visible:bg-terra/20 focus-visible:outline-none"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-terra text-ink">
                <Plus size={16} strokeWidth={3} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">Add “{q.trim()}” as a new spot</span>
                <span className="block text-xs text-muted">{list.length ? "Not the one above? Put it on the map." : "Not on the list yet? Put it on the map."}</span>
              </span>
            </button>
          </li>
        )}
        {adding && (
          <li className="bg-cream px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Where is “{q.trim()}”?</span>
              {busy ? (
                <Loader2 size={16} className="animate-spin text-ink" />
              ) : (
                <button type="button" onClick={() => setAdding(false)} className="text-xs font-semibold text-muted hover:text-ink">
                  Back
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.keys(HOODS).map((h) => (
                <button
                  type="button"
                  key={h}
                  disabled={busy}
                  onClick={() => create(h)}
                  className="min-h-9 rounded-full border-2 border-ink/25 bg-paper px-3 py-1 text-[13px] font-semibold text-ink transition hover:border-ink active:scale-95 disabled:opacity-50"
                >
                  {h}
                </button>
              ))}
            </div>
          </li>
        )}
      </ul>
    </div>
  );
}
