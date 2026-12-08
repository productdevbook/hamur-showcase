import type { Load } from "hamur/app"

export const load = (async () => {
  await new Promise((resolve) => setTimeout(resolve, 1200))
  return { loadedAt: new Date().toISOString() }
}) satisfies Load
