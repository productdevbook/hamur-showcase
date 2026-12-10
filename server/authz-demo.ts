import { canEach, defineHandler, deleteCookie, getPrincipal, setCookie } from "hamur/server"
import * as z from "zod"
import { people, recipes } from "./authz-data.ts"

/** Act as one of the demo people, or as nobody. */
export const actAs = defineHandler({
  input: z.object({ who: z.enum(["ada", "linus", "grace", "nobody"]) }),
  handler({ who }, { event }) {
    if (who === "nobody") deleteCookie(event, "authz-demo-user")
    else setCookie(event, "authz-demo-user", who, { httpOnly: true, sameSite: "lax", maxAge: 3600 })
    return { who }
  },
})

/** What the current person may do with each recipe, decided by the policies. */
export const recipeRights = defineHandler({
  method: "GET",
  async handler(_input: undefined, { event }) {
    const principal = await getPrincipal(event)
    const refs = recipes.map((recipe) => ({ type: "Recipe" as const, id: recipe.id }))
    const [view, edit] = await Promise.all([canEach(event, "view", refs), canEach(event, "edit", refs)])
    return {
      who: principal ? principal.id : null,
      people: Object.entries(people).map(([id, person]) => ({ id, ...person })),
      recipes: recipes.map((recipe, index) => ({ id: recipe.id, title: recipe.title, owner: people[recipe.owner].name, secret: recipe.secret, view: view[index]!, edit: edit[index]! })),
    }
  },
})

/** Guarded by the authorize key: the handler only runs when the policies allow it. */
export const editRecipe = defineHandler({
  input: z.object({ id: z.string() }),
  authorize: { action: "edit", resource: (input) => ({ type: "Recipe", id: input.id }) },
  handler: ({ id }) => ({ edited: id, at: new Date().toISOString() }),
})
