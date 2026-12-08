import { defineHandler } from "hamur/server"
import * as z from "zod"

const incoming = z.object({ text: z.string().trim().min(1).max(200) })
const outgoing = z.object({ text: z.string(), from: z.string(), at: z.string() })

export const chatSocket = defineHandler({
  route: "/api/chat",
  websocket: {
    schema: { message: incoming, send: outgoing },
    open(peer) {
      peer.subscribe("showcase:chat")
      peer.send({ text: "Connected. Open this page in another tab and write something.", from: "server", at: new Date().toISOString() })
      peer.publish("showcase:chat", { text: "Someone joined.", from: "server", at: new Date().toISOString() })
    },
    message(peer, { text }) {
      const message = { text, from: `guest-${peer.id.slice(0, 4)}`, at: new Date().toISOString() }
      peer.send({ ...message, from: "you" })
      peer.publish("showcase:chat", message)
    },
    close(peer) {
      peer.publish("showcase:chat", { text: "Someone left.", from: "server", at: new Date().toISOString() })
    },
  },
})
