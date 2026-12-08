import { defineRouteMiddleware, navigateTo } from "hamur/app"

/** Lets a navigation in only with ?key=open, and sends it back otherwise. */
export default defineRouteMiddleware((to) => {
  if (to.query.key !== "open") return navigateTo("/features/middleware?turnedAway=1")
})
