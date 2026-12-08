import { useAction, useAsyncData, useCookie } from "@hamur/adapter-react"
import { useEffect, useState } from "react"
import { clearSession, countSession, readSession, saveGreeting } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

function SessionCard() {
  const session = useAsyncData(readSession, undefined, { server: false })
  const count = useAction(countSession)
  const clear = useAction(clearSession)
  const refresh = () => void session.refresh()
  return <Demo className="grid gap-4">
    <div className="grid">
      <Readout label="Visits counted">{session.data?.hits ?? "…"}</Readout>
      <Readout label="Session id">{session.data?.id ? `${session.data.id.slice(0, 8)}…` : "none yet"}</Readout>
      <Readout label="Since">{session.data?.since ? <At value={session.data.since} /> : "—"}</Readout>
    </div>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={count.pending} onClick={() => void count.run().then(refresh, () => {})}>Count a visit</Button>
      <Button size="sm" variant="ghost" disabled={clear.pending} onClick={() => void clear.run().then(refresh, () => {})}>Clear the session</Button>
    </div>
  </Demo>
}

function CookieCard() {
  const session = useAsyncData(readSession, undefined, { server: false })
  const save = useAction(saveGreeting)
  const [greeting, setGreeting] = useState("Merhaba")
  const [unit, setUnit] = useCookie<"celsius" | "fahrenheit">("temperature-unit", { default: () => "celsius", maxAge: 60 * 60 * 24 * 365 })
  const [visible, setVisible] = useState("…")
  useEffect(() => { setVisible(document.cookie.split("; ").map((part) => part.split("=")[0]).filter(Boolean).join(", ") || "none") }, [unit])
  return <Demo className="grid gap-5">
    <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void save.run({ greeting }).then(() => session.refresh(), () => {}) }}>
      <Input value={greeting} onChange={(event) => setGreeting(event.target.value)} aria-label="Greeting" />
      <Button type="submit" disabled={save.pending}>Save</Button>
    </form>
    <div className="grid">
      <Readout label="httpOnly cookie, read by the server">{session.data?.greeting ?? "—"}</Readout>
      <Readout label='useCookie("temperature-unit")'>
        <button type="button" className="underline underline-offset-2" onClick={() => setUnit(unit === "celsius" ? "fahrenheit" : "celsius")}>{unit}</button>
      </Readout>
      <Readout label="document.cookie can see">{visible}</Readout>
    </div>
  </Demo>
}

export default function SessionsDemo() {
  return <FeaturePage slug="sessions">
    <Section title="A sealed session">
      <SessionCard />
      <Prose><p>The session lives in one encrypted cookie, sealed with <code>HAMUR_KEY</code>. JavaScript cannot read it; only the server can open it.</p></Prose>
    </Section>
    <Section title="Cookies">
      <CookieCard />
      <Prose><p>The greeting is an <code>httpOnly</code> cookie set by a handler, so it does not appear in <code>document.cookie</code>. <code>useCookie</code> is the other kind: the same value on the server render and in the browser.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/session-demo.ts">{`
export const countSession = defineHandler({
  method: "POST",
  async handler(_input: undefined, { event }) {
    const session = await useSession<{ hits?: number }>(event, { maxAge: 60 * 60 })
    await session.update({ hits: (session.data.hits ?? 0) + 1 })
    return { hits: session.data.hits }
  },
})

setCookie(event, "greeting", greeting, { httpOnly: true, sameSite: "lax", maxAge: 600 })`}</Code>
      <Code file="app/pages/features/sessions.tsx">{`
const [unit, setUnit] = useCookie("temperature-unit", { default: () => "celsius" })`}</Code>
    </Section>
  </FeaturePage>
}
