import { defineMiddleware, getRequestIP, rateLimit } from "hamur/server"

/** Every attempt costs a hash, so eight per minute for each address. */
export const attempts = defineMiddleware({ server: rateLimit({ limit: 8, window: 60, key: ({ event }) => getRequestIP(event) ?? "unknown" }) })
