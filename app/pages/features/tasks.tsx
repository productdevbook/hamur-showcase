import { Time, useAction, useData, usePoll } from "@hamur/adapter-react"
import { runHeartbeat } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/tasks"

export default function TasksDemo() {
  const { heartbeat } = useData<Route.Name>()
  const run = useAction(runHeartbeat)
  usePoll(5000, { keys: ["heartbeat"] })
  return <FeaturePage slug="tasks">
    <Section title="A task on a schedule">
      <Demo className="grid gap-4">
        <div className="grid">
          <Readout label="Last heartbeat">{heartbeat ? <Time datetime={heartbeat.at} relative relativeInterval={5000} /> : "none yet"}</Readout>
          <Readout label="Started by">{heartbeat ? (heartbeat.cron ? `the schedule ${heartbeat.cron}` : "runTask()") : "—"}</Readout>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-xs text-muted-foreground">This page asks again every 5 s with <code className="font-mono">usePoll</code>.</p>
          <Button size="sm" variant="outline" disabled={run.pending} onClick={() => void run.run().catch(() => {})}>Run it now</Button>
        </div>
      </Demo>
      <Prose><p>The <code>heartbeat</code> task runs every minute and writes the time to storage. The button runs the same task at once through a handler.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/tasks/heartbeat.ts">{`
export default defineTask({
  description: "Write a heartbeat to storage every minute",
  async run(_payload: undefined, ctx) {
    const beat = { at: new Date().toISOString(), cron: ctx.cron ?? null }
    await useStorage("data").setItem("tasks:heartbeat", beat)
    return beat
  },
})`}</Code>
      <Code file="hamur.config.ts">{`
scheduledTasks: { "*/1 * * * *": "heartbeat" },
devServer: { tasks: true },   // schedules run under hamur dev too`}</Code>
      <Code file="server/tasks-demo.ts">{`
export const runHeartbeat = defineHandler({ method: "POST", handler: () => runTask("heartbeat") })`}</Code>
    </Section>
  </FeaturePage>
}
