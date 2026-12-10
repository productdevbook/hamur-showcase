import { isHamurError } from "hamur/app"
import { Mail as MailIcon } from "lucide-react"
import { useState } from "react"
import { sendWelcome } from "#server"
import Welcome from "#app/mail/Welcome.tsx"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

type Sent = { id: string; queued: boolean; to: string; at: string }

function SendForm() {
  const [name, setName] = useState("Ada")
  const [email, setEmail] = useState("ada@example.com")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState<Sent | null>(null)

  async function send() {
    setBusy(true)
    setError("")
    try {
      setSent(await sendWelcome({ name, email }))
    } catch (caught) {
      const issues = isHamurError(caught, 400) ? (caught.data as { issues?: { message: string }[] } | undefined)?.issues : undefined
      setError(isHamurError(caught, 429) ? "Too many mails: five a minute, three an hour to one address. Wait a little." : issues?.[0]?.message ?? (caught instanceof Error ? caught.message : "Could not send"))
    } finally { setBusy(false) }
  }

  return <Demo className="grid gap-5">
    <form className="grid grid-cols-1 gap-3" onSubmit={(event) => { event.preventDefault(); void send() }}>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Input aria-label="Name" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} className="h-8 min-w-0" />
        <Input aria-label="Email" type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} className="h-8 min-w-0" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" disabled={busy || !name.trim() || !email.trim()}><MailIcon />{busy ? "Sending…" : "Send welcome mail"}</Button>
        <span className="text-xs text-muted-foreground">Nothing leaves your machine in dev.</span>
      </div>
      {error && <p role="alert" className="m-0 text-sm text-destructive wrap-break-word">{error}</p>}
    </form>
    {sent && <div className="grid grid-cols-1 gap-1 animate-in fade-in" aria-live="polite" data-testid="mail-result">
      <Readout label="To">{sent.to}</Readout>
      <Readout label="Message-ID">{sent.id}</Readout>
      <Readout label="Queued">{String(sent.queued)}</Readout>
      <Readout label="At"><At value={sent.at} /></Readout>
      <p className="m-0 pt-2 text-sm"><a href="/_hamur/devtools/#/mail" target="_blank" rel="noreferrer" className="underline underline-offset-4">Open it in the devtools outbox</a></p>
    </div>}
    <div className="grid gap-2">
      <p className="m-0 text-xs text-muted-foreground">Template preview, <span className="font-mono">app/mail/Welcome.tsx</span></p>
      <div className="min-w-0 overflow-hidden rounded-lg border bg-white text-black" data-testid="mail-preview"><Welcome name={name.trim() || "there"} /></div>
    </div>
  </Demo>
}

export default function MailDemo() {
  return <FeaturePage slug="mail">
    <Section title="Send a templated mail">
      <SendForm />
      <Prose>
        <p>The handler checks the address, is rate limited (five requests a minute per network address, three mails an hour per mailbox), renders the React template on the server and sends it. In <code>hamur dev</code> the transport is the outbox, so the message is written to <code>.hamur/mail</code> and you read it in the devtools <strong>Mail</strong> tab, where the <strong>Templates</strong> part also previews every template with props of your choice.</p>
      </Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/mail/Welcome.tsx">{`
export default function Welcome(props: { name: string }) {
  return (
    <div style={{ fontFamily: "system-ui", padding: "24px" }}>
      <h1>Welcome, {props.name}</h1>
      <a href="/features/mail">Open the showcase</a>   {/* becomes an absolute URL */}
    </div>
  )
}`}</Code>
      <Code file="server/mail-demo.ts">{`
export const sendWelcome = defineHandler({
  method: "POST",
  middleware: [byIp, byAddress],     // rateLimit steps
  input: z.object({ name: z.string().min(1), email: z.email() }),
  async handler({ name, email }) {
    const { id } = await sendMail({
      to: email,
      subject: "Welcome to Hamur Showcase",
      template: "Welcome",           // typed: a wrong prop fails tsc
      props: { name },
    })
    return { id }
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
