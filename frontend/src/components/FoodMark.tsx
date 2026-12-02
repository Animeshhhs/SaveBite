import type { FoodType } from "@/lib/api/types";

const MARKS: Record<FoodType, { label: string; colour: string; shape: "dot" | "triangle" }> = {
  VEG: { label: "Veg", colour: "#128a35", shape: "dot" },
  EGG: { label: "Contains egg", colour: "#c98a00", shape: "dot" },
  NON_VEG: { label: "Non-veg", colour: "#8f3f1d", shape: "triangle" },
};

/** The mark used on food in India: a green dot for veg, a brown triangle for non-veg. */
export default function FoodMark({ type, showLabel = false }: { type?: FoodType | null; showLabel?: boolean }) {
  if (!type) return null;
  const { label, colour, shape } = MARKS[type];
  return (
    <span className="food-mark" title={label}>
      <svg viewBox="0 0 16 16" width="16" height="16" role={showLabel ? undefined : "img"} aria-hidden={showLabel || undefined} aria-label={showLabel ? undefined : label}>
        <rect x="1" y="1" width="14" height="14" rx="2" fill="#fff" stroke={colour} strokeWidth="1.6" />
        {shape === "dot" ? <circle cx="8" cy="8" r="3.6" fill={colour} /> : <path d="M8 4 12 11.6H4z" fill={colour} />}
      </svg>
      {showLabel && label}
    </span>
  );
}
