"use client";
import { useEffect, useRef } from "react";
import type { Map as LMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Cafe } from "@/lib/types";

export default function CafeMap({
  cafes,
  selectedId,
  userLoc,
  onSelect,
}: {
  cafes: Cafe[];
  selectedId: string | null;
  userLoc: [number, number] | null;
  onSelect: (id: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const L = useRef<typeof import("leaflet") | null>(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // init
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      if (cancelled || !el.current || map.current) return;
      const Lf = mod.default ?? mod;
      L.current = Lf;
      const m = Lf.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false }).setView([43.6532, -79.3832], 13);
      Lf.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri",
        maxZoom: 16,
        className: "warm-tiles",
      }).addTo(m);
      Lf.control.zoom({ position: "bottomright" }).addTo(m);
      map.current = m;
      layer.current = Lf.layerGroup().addTo(m);
      setTimeout(() => {
        m.invalidateSize();
        fitted.current = false;
        draw();
      }, 120);
      draw();
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw() {
    const Lf = L.current;
    const m = map.current;
    const g = layer.current;
    if (!Lf || !m || !g) return;
    g.clearLayers();
    const pts: [number, number][] = [];
    for (const c of cafes) {
      if (c.lat == null || c.lng == null) continue;
      const score = c.cup_score != null ? Number(c.cup_score) : null;
      const elite = score != null && score >= 9;
      const sel = c.id === selectedId;
      const html = `<div class="pin ${elite ? "pin-elite" : ""} ${sel ? "pin-sel" : ""}"><span class="pin-score">${score != null ? score.toFixed(1) : "—"}</span><span class="pin-name">${c.name.replace(/</g, "")}</span></div>`;
      const icon = Lf.divIcon({ html, className: "pin-wrap", iconSize: [0, 0] });
      const mk = Lf.marker([c.lat, c.lng], { icon, zIndexOffset: sel ? 1000 : elite ? 500 : 0 });
      mk.on("click", () => onSelectRef.current(c.id));
      mk.addTo(g);
      pts.push([c.lat, c.lng]);
    }
    if (userLoc) {
      Lf.marker(userLoc, { icon: Lf.divIcon({ html: '<div class="me-dot"></div>', className: "pin-wrap", iconSize: [0, 0] }) }).addTo(g);
    }
    if (pts.length && !fitted.current) {
      m.fitBounds(Lf.latLngBounds(pts).pad(0.12));
      fitted.current = true;
    }
  }
  const fitted = useRef(false);

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cafes, selectedId, userLoc]);

  useEffect(() => {
    const c = cafes.find((x) => x.id === selectedId);
    if (c?.lat != null && c.lng != null) map.current?.panTo([c.lat, c.lng], { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return <div ref={el} className="h-full w-full" />;
}
