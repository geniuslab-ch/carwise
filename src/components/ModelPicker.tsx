"use client";
import { vehicles } from "@/data/vehicles";

export function ModelPicker({ value, onChange, label = "Modèle" }: { value: string; onChange: (slug: string) => void; label?: string }) {
  return (
    <label className="field">{label}
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {[...vehicles].sort((a, b) => (a.make + a.model).localeCompare(b.make + b.model)).map((v) => (
          <option key={v.slug} value={v.slug}>{v.make} {v.model} ({v.generation}, {v.production[0]}–{v.production[1] >= 2026 ? "…" : v.production[1]})</option>
        ))}
      </select>
    </label>
  );
}

export function YearPicker({ slug, value, onChange }: { slug: string; value: number; onChange: (y: number) => void }) {
  const v = vehicles.find((x) => x.slug === slug)!;
  const years = Array.from({ length: Math.min(2026, v.production[1]) - v.production[0] + 1 }, (_, i) => Math.min(2026, v.production[1]) - i);
  return (
    <label className="field">Année
      <select className="input" value={value} onChange={(e) => onChange(+e.target.value)}>
        {years.map((y) => <option key={y} value={y}>{y}{y < v.recommendedYears[0] || y > v.recommendedYears[1] ? " (hors années recommandées)" : ""}</option>)}
      </select>
    </label>
  );
}

export const clampYear = (slug: string, y: number) => {
  const v = vehicles.find((x) => x.slug === slug)!;
  return Math.min(Math.min(2026, v.production[1]), Math.max(v.production[0], y));
};
