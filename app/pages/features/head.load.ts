import type { Load, LoadHead } from "hamur/app"

export const load = (() => ({ ogTitle: "Head and SEO in Hamur" })) satisfies Load

/** Head tags from the loaded data, set before the page renders. */
export const head = (({ data }) => ({ seo: { ogTitle: data.ogTitle, ogType: "article" } })) satisfies LoadHead<typeof load>
