import { defineHandler, getCookie, presence, setCookie } from "hamur/server"

const animals = ["Otter", "Fox", "Panda", "Koala", "Heron", "Lynx", "Seal", "Wren"]
const cookie = "showcase-visitor"

/** Gives this browser a name kept in a cookie, so presence counts it once across tabs. */
export const visitorName = defineHandler({
  method: "POST",
  handler(_input: undefined, { event }) {
    let name = getCookie(event, cookie)
    if (!name) {
      name = `${animals[Math.floor(Math.random() * animals.length)]} ${Math.floor(Math.random() * 90 + 10)}`
      setCookie(event, cookie, name, { maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true, path: "/" })
    }
    return { name }
  },
})

export const visitors = defineHandler({
  live: true,
  async *handler(_input: undefined, { event, signal }) {
    const name = getCookie(event, cookie) ?? "Anonymous"
    for await (const members of presence("showcase:visitors", { id: name, data: { name } }, { signal })) yield members
  },
})
