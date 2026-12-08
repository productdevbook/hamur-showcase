import { isHamurError, notFound, type Load } from "hamur/app"
import { getPlanet } from "#server"

export const load = (async ({ params }) => {
  const id = String(params.id)
  try {
    return await getPlanet({ id })
  } catch (error) {
    if (isHamurError(error, 404)) notFound(`No planet called ${id}`)
    throw error
  }
}) satisfies Load
