import { Form, Time, useAction, useData, useForm, useFormStatus, useOptimistic } from "@hamur/adapter-react"
import { cn } from "cn"
import { signGuestbook } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { Textarea } from "#app/components/ui/textarea.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/forms"

function SignButton() {
  const { pending } = useFormStatus()
  return <Button type="submit" disabled={pending}>{pending ? "Signing…" : "Sign"}</Button>
}

function Issues({ issues }: { issues: { message: string }[] }) {
  return <>{issues.map((issue) => <p key={issue.message} role="alert" className="m-0 text-xs text-destructive animate-in fade-in">{issue.message}</p>)}</>
}

function Guestbook() {
  const { entries } = useData<Route.Name>()
  const { fields } = useForm(signGuestbook)
  const sign = useAction(signGuestbook)
  const shown = useOptimistic(entries, (current, runs) => [
    ...runs.flatMap((run) => {
      const name = run.formData?.get("name")
      const message = run.formData?.get("message")
      return typeof name === "string" && typeof message === "string" ? [{ id: -1, name, text: message, createdAt: "" }] : []
    }),
    ...current,
  ])
  return <div className="grid gap-6">
    <Demo>
      <Form action={signGuestbook} reset className="grid gap-4">
        <div className="grid gap-1.5">
          <label htmlFor="guest-name" className="text-sm font-medium">Name</label>
          <Input id="guest-name" placeholder="Ada" autoComplete="off" {...fields.name.as("text")} />
          <Issues issues={fields.name.issues()} />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="guest-message" className="text-sm font-medium">Message</label>
          <Textarea id="guest-message" placeholder="Say something nice" {...fields.message.as("textarea")} />
          <Issues issues={fields.message.issues()} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-sm" aria-live="polite">
            {sign.failure ? <span className="text-destructive">{sign.failure.data.message}</span> : sign.state ? <span className="text-emerald-600 dark:text-emerald-400">Thanks, {sign.state.signed}.</span> : <span className="text-muted-foreground">Try a one-letter name, or a link.</span>}
          </p>
          <SignButton />
        </div>
      </Form>
    </Demo>
    <ul className="m-0 grid list-none gap-3 p-0">
      {shown.map((entry, index) => <li key={entry.id === -1 ? `pending-${index}` : entry.id} className={cn("grid gap-0.5 border-b pb-3 text-sm last:border-b-0", entry.id === -1 && "opacity-60")}>
        <p className="m-0 flex items-baseline justify-between gap-3"><span className="font-medium">{entry.name}</span><span className="text-xs text-muted-foreground">{entry.id === -1 ? "saving…" : <Time datetime={`${entry.createdAt.replace(" ", "T")}Z`} relative />}</span></p>
        <p className="m-0 text-muted-foreground">{entry.text}</p>
      </li>)}
      {shown.length === 0 && <li className="text-sm text-muted-foreground">No one has signed yet.</li>}
    </ul>
  </div>
}

export default function FormsDemo() {
  return <FeaturePage slug="forms">
    <Section title="A guestbook">
      <Guestbook />
      <Prose><p>The form works before JavaScript loads: it posts to this page and the server renders the result. After hydration it posts in the background, shows the entry at once with <code>useOptimistic</code>, and refreshes the list.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/guestbook.ts">{`
export const signGuestbook = defineHandler({
  input: z.object({ name: z.string().trim().min(2), message: z.string().trim().min(5) }),
  async handler({ name, message }) {
    if (/https?:\\/\\//.test(message)) return fail(400, { message: "Links are not allowed here." })
    await useDatabase().run\`insert into guestbook (name, message) values (\${name}, \${message})\`
    return { signed: name }
  },
})`}</Code>
      <Code file="app/pages/features/forms.tsx">{`
const { fields } = useForm(signGuestbook)

<Form action={signGuestbook} reset>
  <input {...fields.name.as("text")} />
  {fields.name.issues().map((issue) => <p>{issue.message}</p>)}
  <SignButton />   {/* useFormStatus().pending */}
</Form>`}</Code>
    </Section>
  </FeaturePage>
}
