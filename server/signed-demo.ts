import { defineHandler, signURL, verifySignedURL } from "hamur/server"

/** A link to the recipe that works for 30 seconds. */
export const recipeLink = defineHandler({
  method: "POST",
  handler: async () => ({ url: await signURL("/api/recipe/simit", { purpose: "recipe", ttl: 30 }) }),
})

export const recipe = defineHandler({
  route: "/api/recipe/:name",
  method: "GET",
  async handler({ name }: { name: string }, { event }) {
    await verifySignedURL(event, { purpose: "recipe" })
    return { name, flour: "500 g", water: "300 ml", sesame: "plenty" }
  },
})
