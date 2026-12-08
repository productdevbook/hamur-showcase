import { createError, defineHandler, setHeader } from "hamur/server"
import * as z from "zod"

/** Validated input; "taken" is refused with a typed 409. */
export const claimName = defineHandler({
  input: z.object({ name: z.string().trim().min(3, "Use at least 3 characters").max(20, "Keep it under 20 characters").regex(/^[a-z0-9-]+$/, "Lowercase letters, digits and dashes only") }),
  errors: { 409: z.object({ suggestion: z.string() }) },
  handler({ name }) {
    if (name === "taken" || name === "admin") throw createError({ status: 409, message: `“${name}” is taken`, data: { suggestion: `${name}-${Math.floor(Math.random() * 90 + 10)}` } })
    return { name, claimedAt: new Date().toISOString() }
  },
})

/** Calls made in the same tick go out as one request. */
export const lookupCountry = defineHandler({
  batch: true,
  handler: (codes: string[]) => codes.map((code) => ({ code, name: new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code, at: Date.now() })),
})

/** A streamed answer: the client reads each value as it is yielded. */
export const countdown = defineHandler({
  async *handler(from: number, { signal }) {
    for (let n = Math.min(Math.max(from, 1), 10); n >= 0 && !signal.aborted; n--) {
      yield n
      await new Promise((resolve) => setTimeout(resolve, 400))
    }
  },
})

/** A raw answer: the handler writes its own content type and body. */
export const robotsDemo = defineHandler({
  route: "/robots-demo.txt",
  method: "GET",
  raw: true,
  handler(_input: undefined, { event }) {
    setHeader(event, "content-type", "text/plain; charset=utf-8")
    return "User-agent: *\nAllow: /\n"
  },
})

const add = defineHandler({ input: z.object({ a: z.number(), b: z.number() }), handler: ({ a, b }) => a + b })
const echo = defineHandler({ input: z.object({ text: z.string().max(200) }), handler: ({ text }) => ({ text, length: text.length }) })

/** JSON-RPC 2.0 at one route, with plain handlers as its methods. */
export const rpc = defineHandler({ route: "/api/rpc", jsonRpc: { methods: { add, echo }, maxBatchSize: 20 } })

/** A REST route with a path parameter and a status, listed in the OpenAPI document. */
export const renamePlanet = defineHandler({
  route: "/api/planets/:id",
  method: "PATCH",
  status: 200,
  input: z.object({ id: z.string(), name: z.string().min(1, "Write a name").max(40) }),
  handler: ({ id, name }) => ({ id, name, note: "Nothing is stored; this route only answers." }),
})
