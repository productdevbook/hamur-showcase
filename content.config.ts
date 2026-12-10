import { defineCollection, defineContentConfig } from "@hamur/content"
import * as z from "zod"

export default defineContentConfig({
  collections: {
    notes: defineCollection({
      type: "page",
      source: "notes/**/*.md",
      order: ["date", "DESC"],
      schema: z.object({ date: z.string(), tags: z.array(z.string()).default([]) }),
    }),
  },
})
