import type { VitePluginLike } from "@hamur/vite-compat"

/** A plain Vite plugin: `virtual:build-info` is a module made at build time. */
const builtAt = new Date().toISOString()

const buildInfoModule: VitePluginLike = {
  name: "build-info",
  resolveId: { filter: { id: /^virtual:build-info$/ }, handler: (id: string) => `\0${id}` },
  load: (id: string) => id === "\0virtual:build-info" ? `export default ${JSON.stringify({ builtAt, plugin: "build-info" })};` : null,
}

/** A transform for a file type of our own: `app/data/*.recipe.txt` is read as text and exported as an object. */
const recipeFiles: VitePluginLike = {
  name: "recipe-files",
  transform: {
    filter: { id: /\.recipe\.txt$/ },
    handler: (code: string) => {
      const recipe = { title: "", yield: "", ingredients: [] as { name: string; grams: number }[], steps: [] as string[] }
      for (const line of code.split("\n")) {
        const text = line.trim()
        if (text.startsWith("title:")) recipe.title = text.slice(6).trim()
        else if (text.startsWith("yield:")) recipe.yield = text.slice(6).trim()
        else if (text.startsWith("- ")) {
          const [name = "", grams = "0"] = text.slice(2).split("|")
          recipe.ingredients.push({ name: name.trim(), grams: Number(grams) })
        } else if (/^\d+\./.test(text)) recipe.steps.push(text.replace(/^\d+\.\s*/, ""))
      }
      return `export default ${JSON.stringify(recipe)};`
    },
  },
}

/** Both plugins, as one list: `fromVite(buildInfo)` in hamur.config.ts takes a plugin or a list. */
export const buildInfo: VitePluginLike[] = [buildInfoModule, recipeFiles]
