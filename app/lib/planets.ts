/** Swatches for the planet demos; the planets themselves come from server/catalog.ts. */
export const planetIds = ["mercury", "venus", "earth", "mars", "jupiter"] as const

export const planetSwatch: Record<string, string> = {
  mercury: "bg-linear-to-br from-stone-300 to-stone-500",
  venus: "bg-linear-to-br from-amber-100 to-amber-400",
  earth: "bg-linear-to-br from-sky-400 to-emerald-600",
  mars: "bg-linear-to-br from-orange-400 to-red-700",
  jupiter: "bg-linear-to-br from-amber-200 to-orange-500",
}
