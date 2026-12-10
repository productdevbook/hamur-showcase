import { listNotifications, markNotificationsRead, notificationTopic, notify } from "@hamur/notifications/server"
import { createError, defineHandler, getCookie, setCookie, subscribe, type HamurEvent } from "hamur/server"
import * as z from "zod"

const cookie = "notice-visitor"
type Visitor = { type: "Visitor"; id: string }

function visitorOf(event: HamurEvent): Visitor {
  const id = getCookie(event, cookie)
  if (!id || !/^[a-z0-9]{8}$/.test(id)) throw createError({ status: 401, message: "Open the inbox first" })
  return { type: "Visitor", id }
}

/** Gives this browser a recipient id in a cookie. The recipient never comes from the request body. */
export const joinInbox = defineHandler({
  method: "POST",
  handler(_input: undefined, { event }) {
    let id = getCookie(event, cookie)
    if (!id || !/^[a-z0-9]{8}$/.test(id)) {
      id = crypto.randomUUID().replace(/-/g, "").slice(0, 8)
      setCookie(event, cookie, id, { maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true, path: "/" })
    }
    return { id }
  },
})

export const sendNotice = defineHandler({
  method: "POST",
  input: z.object({
    title: z.string().trim().min(1, "Write a title").max(80, "Keep it under 80 characters"),
    body: z.string().trim().max(240, "Keep it under 240 characters").default(""),
    mail: z.boolean().default(false),
  }),
  async handler({ title, body, mail }, { event }) {
    const visitor = visitorOf(event)
    await notify(
      { ...visitor, email: `${visitor.id}@example.com`, prefs: { mail } },
      "notice",
      { title, body: body || "No further details." },
      { queue: false },
    )
    return { sent: true, channels: mail ? ["database", "broadcast", "mail"] : ["database", "broadcast"] }
  },
})

export const inbox = defineHandler({
  method: "GET",
  async handler(_input: undefined, { event }) {
    const page = await listNotifications(visitorOf(event), { limit: 8 })
    return page.items.map((item) => ({
      id: item.id,
      title: (item.data as { title: string }).title,
      body: (item.data as { body: string }).body,
      read: item.readAt !== null,
      createdAt: item.createdAt.toISOString(),
    }))
  },
})

export const markNoticesRead = defineHandler({
  method: "POST",
  async handler(_input: undefined, { event }) {
    return { marked: await markNotificationsRead(visitorOf(event), "all") }
  },
})

/** The open page hears each broadcast on the visitor's own topic. */
export const noticeEvents = defineHandler({
  live: true,
  async *handler(_input: undefined, { event, signal }) {
    const messages = subscribe(notificationTopic(visitorOf(event)), { signal })
    yield null
    for await (const message of messages) yield message as { notification: string; data: { title: string } }
  },
})
