import { isHamurError, notFound, redirect, type Load } from "hamur/app"
import { getPlanet, listPlanets } from "#server"

export const load = (async ({ params }) => {
  const id = String(params.id)
  if (id === "random") {
    const planets = await listPlanets()
    throw redirect(`/features/loaders/${planets[Math.floor(Math.random() * planets.length)]!.id}`)
  }
  try {
    return { ...(await getPlanet({ id })), loadedAt: new Date() }
  } catch (error) {
    if (isHamurError(error, 404)) notFound(`No planet called ${id}.`)
    throw error
  }
}) satisfies Load
