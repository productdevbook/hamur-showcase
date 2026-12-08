import { createError, type Load } from "hamur/app"

export const searchKeys = ["fixed"]

export const load = (({ query }) => {
  if (query.fixed !== "1") throw createError({ status: 503, message: "This load threw on purpose." })
  return { fixedAt: new Date().toISOString() }
}) satisfies Load
