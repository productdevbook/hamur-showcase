import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

const tabs = ["Overview", "Pages", "Payload and state", "Config", "Server routes", "Storage", "Database", "Tasks", "Timeline", "Inspect", "Terminals and logs", "Audit", "SEO"]

export default function DevtoolsDemo() {
  return <FeaturePage slug="devtools">
    <Section title="The panel">
      <Demo className="grid gap-4">
        <p className="m-0 text-sm">Under <code className="font-mono">hamur dev</code>, press <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">Shift</kbd> <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">Alt</kbd> <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">D</kbd>, or open <a href="/_hamur/devtools/" className="underline underline-offset-4">/_hamur/devtools/</a>. A build leaves it out.</p>
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">{tabs.map((tab) => <li key={tab} className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">{tab}</li>)}</ul>
      </Demo>
      <Prose><p><code>@hamur/devtools</code> adds a toolbar to every page under <code>hamur dev</code>. Its tabs read the running app: the routes, the payload of the page, the storage mounts, the tables of <code>@hamur/db</code>, the tasks, and the logs of each request.</p></Prose>
    </Section>
    <Section title="An endpoint for coding agents">
      <Prose><p>While <code>hamur dev</code> runs it answers MCP at <code>/_hamur/dev/mcp</code>, for the same machine only. An agent in your editor can ask it for errors, logs, routes, a rendered page, the config and the handlers, instead of guessing. The address is also written to <code>.hamur/dev.lock</code>.</p></Prose>
      <Code>{`
claude mcp add --transport http hamur-dev http://localhost:3000/_hamur/dev/mcp

# tools: get_errors, get_logs, get_routes, get_page, compile_route, get_config, get_handlers`}</Code>
    </Section>
    <Section title="From the terminal">
      <Code>{`
hamur routes            # every page and server route
hamur dev --background  # then: hamur dev status, hamur dev logs -n 20, hamur dev stop
hamur task run heartbeat`}</Code>
    </Section>
  </FeaturePage>
}
