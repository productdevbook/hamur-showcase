import { useEffect, useState } from "react"
import { visitorName, visitors } from "#server"
import { useLive } from "#hooks/use-live"
import { LiveBadge, StalledNote } from "#app/components/demos/live-status.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Member = { id: string; data?: { name: string } }

export default function PresenceDemo() {
  const [me, setMe] = useState("")
  useEffect(() => { void visitorName().then((result) => setMe(result.name), () => {}) }, [])
  const [members, , status] = useLive(() => visitors(), [] as Member[], me)
  const shown = members.length > 0 ? members : me ? [{ id: me, data: { name: me } }] : []
  return <FeaturePage slug="presence">
    <Section title="Who is here">
      <Demo className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 text-sm text-muted-foreground">{me ? <>You are <span className="font-medium text-foreground">{me}</span></> : "Picking a name…"}</p>
          <LiveBadge status={me ? status : "connecting"} />
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {shown.map((member) => <li key={member.id} className="flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm animate-in fade-in zoom-in-95">
            <span className="grid size-6 place-items-center rounded-full bg-muted text-[11px] font-medium">{(member.data?.name ?? member.id).slice(0, 1)}</span>
            {member.data?.name ?? member.id}{member.id === me && <span className="text-xs text-muted-foreground">you</span>}
          </li>)}
        </ul>
        <StalledNote status={me ? status : "connecting"} />
      </Demo>
      <Prose><p>Your name lives in a cookie, so all tabs of this browser count once. Open the page in a private window to see a second visitor join, and close it to see them leave.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/presence-demo.ts">{`
export const visitors = defineHandler({
  live: true,
  async *handler(_input: undefined, { event, signal }) {
    const name = getCookie(event, "showcase-visitor") ?? "Anonymous"
    for await (const members of presence("showcase:visitors", { id: name, data: { name } }, { signal })) {
      yield members   // [{ id, data }] of everyone on the topic now
    }
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
