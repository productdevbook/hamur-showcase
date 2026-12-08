import { connectWebSocket } from "hamur/app"
import { useEffect, useRef, useState } from "react"
import { cn } from "cn"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { At, Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Message = { text: string; from: string; at: string }
type Status = "connecting" | "open" | "closed"

function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [status, setStatus] = useState<Status>("connecting")
  const [text, setText] = useState("")
  const socket = useRef<ReturnType<typeof connectWebSocket<"/api/chat">> | null>(null)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const client = connectWebSocket("/api/chat", { reconnect: true })
    socket.current = client
    setStatus(client.status)
    const stops = [
      client.on("open", () => setStatus("open")),
      client.on("close", () => setStatus("closed")),
      client.on("message", (message) => setMessages((current) => [...current, message].slice(-40))),
    ]
    return () => { stops.forEach((stop) => stop()); client.close() }
  }, [])
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }) }, [messages])
  function send(event: React.FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    socket.current?.send({ text })
    setText("")
  }
  return <Demo className="grid gap-3 p-0">
    <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5"><span className={cn("size-1.5 rounded-full", status === "open" ? "bg-emerald-500" : status === "connecting" ? "animate-pulse bg-muted-foreground/50" : "bg-amber-500")} />{status}</span>
      <span className="font-mono">ws /api/chat</span>
    </div>
    <ol ref={list} className="m-0 grid h-56 list-none content-start gap-2 overflow-y-auto px-4 py-1 text-sm">
      {messages.map((message, index) => <li key={index} className={cn("flex items-baseline gap-2 animate-in fade-in slide-in-from-bottom-1", message.from === "server" && "text-muted-foreground italic")}>
        <span className={cn("shrink-0 font-medium", message.from === "you" ? "text-foreground" : "text-muted-foreground")}>{message.from}</span>
        <span className="min-w-0 flex-1 break-words">{message.text}</span>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground not-italic"><At value={message.at} /></span>
      </li>)}
    </ol>
    <form className="flex gap-2 border-t p-3" onSubmit={send}>
      <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message" aria-label="Message" maxLength={200} />
      <Button type="submit" disabled={status !== "open" || !text.trim()}>Send</Button>
    </form>
  </Demo>
}

export default function WebSocketsDemo() {
  return <FeaturePage slug="websockets">
    <Section title="A chat room">
      <Chat />
      <Prose><p>Open this page in another tab and write in both. Every socket joins the topic <code>showcase:chat</code>; <code>peer.publish</code> sends to everyone else in it. Stop the server and start it again: the client reconnects by itself.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/chat.ts">{`
export const chatSocket = defineHandler({
  route: "/api/chat",
  websocket: {
    schema: { message: z.object({ text: z.string().min(1) }), send: messageSchema },
    open(peer) { peer.subscribe("showcase:chat") },
    message(peer, { text }) {
      peer.send({ text, from: "you", at: now() })
      peer.publish("showcase:chat", { text, from: \`guest-\${peer.id.slice(0, 4)}\`, at: now() })
    },
  },
})`}</Code>
      <Code file="app/pages/features/websockets.tsx">{`
import { connectWebSocket } from "hamur/app"

const client = connectWebSocket("/api/chat", { reconnect: true })
client.on("message", (message) => show(message))   // typed by the route's schema
client.send({ text: "Hi" })`}</Code>
    </Section>
  </FeaturePage>
}
