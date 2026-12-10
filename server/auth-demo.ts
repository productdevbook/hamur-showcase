import { clearUserSession, setUserSession } from "@hamur/auth/server"
import { requireUser } from "@hamur/auth/middleware"
import { createError, defineHandler, hashPassword, useStorage, verifyPassword } from "hamur/server"
import * as z from "zod"
import { attempts } from "./auth-limits.ts"

declare module "@hamur/auth" {
  interface User {
    id: string
    name: string
  }
}

type Account = { id: string; name: string; passwordHash: string; createdAt: string }

const accounts = () => useStorage("data")
const keyOf = (name: string) => `auth-demo:user:${name}`

const credentials = z.object({
  name: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "Use 3 to 20 letters, digits or _"),
  password: z.string().min(8, "Use at least 8 characters").max(100, "Keep it under 100 characters"),
})

let decoy: Promise<string> | undefined

export const signUpDemo = defineHandler({
  method: "POST",
  middleware: [attempts],
  input: credentials,
  async handler({ name, password }, { event }) {
    if (await accounts().hasItem(keyOf(name))) throw createError({ status: 409, message: "That name is taken" })
    const account: Account = { id: crypto.randomUUID(), name, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() }
    await accounts().setItem(keyOf(name), account, { ttl: 60 * 60 * 24 })
    await setUserSession(event, { user: { id: account.id, name: account.name } })
    return { name }
  },
})

export const logInDemo = defineHandler({
  method: "POST",
  middleware: [attempts],
  input: credentials,
  async handler({ name, password }, { event }) {
    const account = await accounts().getItem<Account>(keyOf(name))
    const hash = account?.passwordHash ?? (await (decoy ??= hashPassword("not a password")))
    const valid = await verifyPassword(hash, password)
    if (!account || !valid) throw createError({ status: 401, message: "Wrong name or password" })
    await setUserSession(event, { user: { id: account.id, name: account.name } })
    return { name }
  },
})

export const logOutDemo = defineHandler({
  method: "POST",
  async handler(_input: undefined, { event }) {
    await clearUserSession(event)
    return { loggedOut: true }
  },
})

/** Only a signed-in user gets past requireUser; anybody else gets a 401 before this runs. */
export const secretNote = defineHandler({
  method: "GET",
  middleware: [requireUser],
  async handler(_input: undefined, { context }) {
    const account = await accounts().getItem<Account>(keyOf(context.user.name))
    return { note: `The oven is at 240 degrees, ${context.user.name}.`, since: account?.createdAt ?? null, sessionId: context.session.id.slice(0, 8) }
  },
})
