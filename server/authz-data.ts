/** The people and recipes of the authorization demo. Plain data: no table, no login. */
export const people = {
  ada: { name: "Ada", role: "head" },
  linus: { name: "Linus", role: "baker" },
  grace: { name: "Grace", role: "baker" },
} as const

export type Person = keyof typeof people

export const recipes = [
  { id: "1", title: "Simit", owner: "linus", secret: false },
  { id: "2", title: "Family sourdough", owner: "grace", secret: true },
  { id: "3", title: "Pide", owner: "ada", secret: false },
] as const

export const isPerson = (value: unknown): value is Person => typeof value === "string" && value in people
