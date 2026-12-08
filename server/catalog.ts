import { createError, defineHandler } from "hamur/server"
import * as z from "zod"

const planets = [
  { id: "mercury", name: "Mercury", moons: 0, day: "59 Earth days" },
  { id: "venus", name: "Venus", moons: 0, day: "243 Earth days" },
  { id: "earth", name: "Earth", moons: 1, day: "24 hours" },
  { id: "mars", name: "Mars", moons: 2, day: "24.6 hours" },
  { id: "jupiter", name: "Jupiter", moons: 95, day: "9.9 hours" },
]
export type Planet = (typeof planets)[number]

export const listPlanets = defineHandler({
  method: "GET",
  handler: () => planets,
})

export const getPlanet = defineHandler({
  method: "GET",
  input: z.object({ id: z.string() }),
  handler({ id }) {
    const planet = planets.find((item) => item.id === id)
    if (!planet) throw createError({ status: 404, message: `No planet called ${id}` })
    return { planet, servedAt: new Date().toISOString() }
  },
})

export const getForecast = defineHandler({
  route: "/api/forecast",
  method: "GET",
  input: z.object({ city: z.string().min(1).max(40) }),
  async handler({ city }) {
    await new Promise((resolve) => setTimeout(resolve, 350))
    const seed = [...city.toLowerCase()].reduce((sum, char) => sum + char.charCodeAt(0), 0)
    return { city, celsius: (seed % 30) - 2, sky: ["clear", "cloudy", "rain", "snow", "windy"][seed % 5]!, at: new Date().toISOString() }
  },
})
