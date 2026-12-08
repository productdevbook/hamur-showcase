import { createError, type Load } from "hamur/app"

const later = <T>(value: T, ms: number) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms))

/** Top-level promises are not awaited: the page is sent first and each one streams in when it settles. */
export const load = (() => ({
  sentAt: new Date().toISOString(),
  reviews: later([
    { name: "Ada", text: "The page was on screen before this list arrived." },
    { name: "Linus", text: "One response: the HTML first, then this part." },
    { name: "Grace", text: "A placeholder here only, not for the whole page." },
  ], 1200),
  tip: later("This line came 2.4 s after the page.", 2400),
  broken: later(null, 1800).then((): string => { throw createError({ status: 500, message: "This part failed; the rest of the page is fine." }) }),
})) satisfies Load
