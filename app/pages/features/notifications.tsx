import { useAsyncData } from "@hamur/adapter-react"
import { Bell, CheckCheck } from "lucide-react"
import { useEffect, useState } from "react"
import { inbox, joinInbox, markNoticesRead, noticeEvents, sendNotice } from "#server"
import { useLive } from "#hooks/use-live"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { LiveBadge } from "#app/components/demos/live-status.tsx"
import { At, Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

function Inbox({ visitor }: { visitor: string }) {
  const { data: items, refresh } = useAsyncData(inbox)
  const [heard, , status] = useLive(() => noticeEvents(), null as { notification: string; data: { title: string } } | null, visitor)
  const [title, setTitle] = useState("Your bread is ready")
  const [mail, setMail] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [toast, setToast] = useState("")

  useEffect(() => {
    if (!heard) return
    setToast(heard.data.title)
    void refresh()
    const timer = setTimeout(() => setToast(""), 2500)
    return () => clearTimeout(timer)
  }, [heard])

  async function send() {
    setBusy(true)
    setError("")
    try {
      await sendNotice({ title, body: "Sent from the notifications demo.", mail })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send")
    } finally { setBusy(false) }
  }
  async function readAll() {
    await markNoticesRead()
    await refresh()
  }
  const unread = (items ?? []).filter((item) => !item.read).length

  return <Demo className="grid gap-4">
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 flex items-center gap-2 text-sm"><span className="relative"><Bell className="size-4" />{unread > 0 && <span className="absolute -top-1.5 -right-2 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground" data-testid="unread">{unread}</span>}</span><span className="ml-2">Inbox</span></p>
      <LiveBadge status={status} />
    </div>
    <form className="grid grid-cols-1 gap-2" onSubmit={(event) => { event.preventDefault(); void send() }}>
      <div className="flex gap-2">
        <Input aria-label="Title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} className="h-8 min-w-0" />
        <Button size="sm" disabled={busy || !title.trim()}>Notify me</Button>
      </div>
      <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={mail} onChange={(event) => setMail(event.target.checked)} />Also send a mail (to the outbox)</label>
    </form>
    {error && <p role="alert" className="m-0 text-sm text-destructive wrap-break-word">{error}</p>}
    {toast && <p role="status" className="m-0 rounded-md border bg-muted/50 px-3 py-2 text-sm wrap-break-word animate-in fade-in slide-in-from-top-1" data-testid="live-toast">Live: {toast}</p>}
    <ul className="m-0 grid list-none gap-2 p-0 text-sm" aria-live="polite">
      {(items ?? []).map((item) => <li key={item.id} className="grid min-w-0 gap-0.5 rounded-lg border px-3 py-2 animate-in fade-in slide-in-from-top-1" data-read={item.read}>
        <span className="flex items-baseline justify-between gap-3"><span className={item.read ? "min-w-0 wrap-break-word text-muted-foreground" : "min-w-0 wrap-break-word font-medium"}>{item.title}</span><span className="shrink-0 font-mono text-[11px] text-muted-foreground"><At value={item.createdAt} /></span></span>
        <span className="text-xs text-muted-foreground wrap-break-word">{item.body}</span>
      </li>)}
      {items?.length === 0 && <li className="text-muted-foreground">Nothing yet. Press the button.</li>}
    </ul>
    <div>
      <Button size="sm" variant="ghost" disabled={unread === 0} onClick={() => void readAll()}><CheckCheck />Mark all as read</Button>
    </div>
  </Demo>
}

export default function NotificationsDemo() {
  const [visitor, setVisitor] = useState("")
  useEffect(() => { void joinInbox().then((result) => setVisitor(result.id), () => {}) }, [])
  return <FeaturePage slug="notifications">
    <Section title="One call, several channels">
      {visitor ? <Inbox visitor={visitor} /> : <Demo><p className="m-0 text-sm text-muted-foreground">Opening your inbox…</p></Demo>}
      <Prose><p>You are a recipient with an id kept in a cookie. <code>notify</code> writes a row for the <strong>database</strong> channel (the inbox), publishes to your topic for the <strong>broadcast</strong> channel (the live banner, also in your other tabs) and, when you tick the box, sends a <strong>mail</strong> to the outbox. <code>queue: false</code> runs the deliveries inside the call, so the list is current when it returns.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/notifications/notice.ts">{`
export default defineNotification({
  input: z.object({ title: z.string(), body: z.string() }),
  database: ({ title, body }) => ({ title, body }),   // the inbox row
  broadcast: ({ title }) => ({ title }),              // the open page
  mail: ({ title, body }) => ({ subject: title, template: "Notice", props: { title, body } }),
  via: (to) => (to.prefs?.mail ? ["database", "broadcast", "mail"] : ["database", "broadcast"]),
})`}</Code>
      <Code file="server/notifications-demo.ts">{`
await notify(
  { type: "Visitor", id, email: \`\${id}@example.com\`, prefs: { mail } },
  "notice",
  { title, body },
  { queue: false },
)
const page = await listNotifications({ type: "Visitor", id })
await markNotificationsRead({ type: "Visitor", id }, "all")`}</Code>
      <Code file="server/notifications-demo.ts">{`
export const noticeEvents = defineHandler({
  live: true,
  async *handler(_input, { event, signal }) {
    const messages = subscribe(notificationTopic(visitorOf(event)), { signal })
    for await (const message of messages) yield message
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
