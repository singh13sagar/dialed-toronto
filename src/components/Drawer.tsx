"use client";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function Drawer({
  open,
  onClose,
  title,
  kicker,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      // keep Tab inside the drawer
      if (e.key === "Tab" && panel.current) {
        const els = panel.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea, select, a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    const scrollY = window.scrollY;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      if (panel.current && !panel.current.contains(document.activeElement)) panel.current.focus({ preventScroll: true });
    }, 60);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.scrollTo({ top: scrollY });
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.aside
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-[22px] border-2 border-b-0 border-ink bg-paper outline-none sm:inset-y-3 sm:left-auto sm:right-3 sm:max-h-none sm:w-[460px] sm:rounded-[22px] sm:border-b-2 sm:shadow-[6px_6px_0_var(--c-ink)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            {/* mobile grab handle: tap or swipe down to close */}
            <div
              className="flex cursor-grab touch-none justify-center pt-2.5 sm:hidden"
              onPointerDown={(e) => {
                const aside = e.currentTarget.parentElement;
                if (!aside) return;
                const startY = e.clientY;
                const move = (ev: PointerEvent) => {
                  const dy = Math.max(0, ev.clientY - startY);
                  aside.style.transform = `translateY(${dy}px)`;
                  aside.style.transition = "none";
                };
                const up = (ev: PointerEvent) => {
                  window.removeEventListener("pointermove", move);
                  window.removeEventListener("pointerup", up);
                  const dy = ev.clientY - startY;
                  aside.style.transition = "transform .2s ease";
                  aside.style.transform = "";
                  if (dy > 90) onClose();
                };
                window.addEventListener("pointermove", move);
                window.addEventListener("pointerup", up);
              }}
            >
              <span className="h-1.5 w-11 rounded-full bg-ink/25" />
            </div>
            <div className="flex items-start justify-between gap-3 border-b-2 border-ink px-5 pb-3.5 pt-3 sm:px-6 sm:pt-5">
              <div className="min-w-0">
                {kicker && <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-terra-dark">{kicker}</div>}
                <h2 className="truncate font-display text-2xl font-semibold text-ink">{title}</h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="-mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper text-ink transition hover:bg-terra active:scale-95"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>
            <div className="flex-1 overscroll-contain overflow-y-auto px-5 pt-5 sm:px-6">
              <div className="pb-4">{children}</div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
