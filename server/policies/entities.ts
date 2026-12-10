import { defineEntities, getCookie } from "hamur/server"
import { isPerson, people, recipes } from "../authz-data.ts"

export default defineEntities({
  principal(event) {
    const who = getCookie(event, "authz-demo-user")
    return isPerson(who) ? { type: "User", id: who } : null
  },
  sources: {
    User: (ids) => ids.filter(isPerson).map((id) => ({ id, attrs: {}, parents: [{ type: "Role", id: people[id].role }] })),
    Recipe: (ids) => recipes.filter((recipe) => ids.includes(recipe.id)).map((recipe) => ({ id: recipe.id, attrs: { owner: { type: "User", id: recipe.owner }, secret: recipe.secret } })),
  },
})
