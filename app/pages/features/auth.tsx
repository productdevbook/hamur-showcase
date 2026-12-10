import { isHamurError } from "hamur/app"
import { AuthState, useUserSession } from "@hamur/auth/react"
import { LogOut } from "lucide-react"
import { useState } from "react"
import { logInDemo, logOutDemo, secretNote, signUpDemo } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

function message(error: unknown, fallback: string) {
  if (isHamurError(error, 400)) {
    const issues = (error.data as { issues?: { message: string }[] } | undefined)?.issues
    if (issues?.[0]) return issues[0].message
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

function Account() {
  const session = useUserSession()
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(action: typeof signUpDemo | typeof logInDemo) {
    setBusy(true)
    setError("")
    try {
      await action({ name, password })
      setPassword("")
      await session.fetch()
    } catch (caught) {
      setError(message(caught, "Something went wrong"))
    } finally { setBusy(false) }
  }

  async function logOut() {
    await logOutDemo()
    await session.fetch()
  }

  return <Demo className="grid gap-4">
    <AuthState placeholder={<p className="m-0 text-sm text-muted-foreground">Reading the session…</p>}>
      {({ loggedIn, user }) => loggedIn
        ? <div className="grid gap-4 animate-in fade-in">
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 min-w-0 text-sm wrap-break-word">Signed in as <span className="font-medium">{user?.name}</span></p>
            <Button size="sm" variant="outline" onClick={() => void logOut()}><LogOut />Log out</Button>
          </div>
        </div>
        : <form className="grid grid-cols-1 gap-3 animate-in fade-in" onSubmit={(event) => { event.preventDefault(); void submit(logInDemo) }}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input aria-label="Name" placeholder="Name" autoComplete="username" value={name} onChange={(event) => setName(event.target.value)} maxLength={20} className="h-8 min-w-0" />
            <Input aria-label="Password" type="password" placeholder="Password (8+ characters)" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} maxLength={100} className="h-8 min-w-0" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={busy || !name || !password}>Log in</Button>
            <Button size="sm" type="button" variant="outline" disabled={busy || !name || !password} onClick={() => void submit(signUpDemo)}>Sign up</Button>
          </div>
          {error && <p role="alert" className="m-0 text-sm text-destructive wrap-break-word">{error}</p>}
        </form>}
    </AuthState>
  </Demo>
}

type Note = { note: string; since: string | null; sessionId: string }

function Guarded() {
  const { loggedIn } = useUserSession()
  const [result, setResult] = useState<{ status: number; note?: Note; text?: string } | null>(null)
  const [busy, setBusy] = useState(false)
  async function ask() {
    setBusy(true)
    try {
      setResult({ status: 200, note: await secretNote() })
    } catch (error) {
      setResult({ status: isHamurError(error, 401) ? 401 : 500, text: message(error, "Failed") })
    } finally { setBusy(false) }
  }
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">{loggedIn ? "You are signed in." : "You are signed out."} Call a handler behind <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">requireUser</code>.</p>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void ask()}>Call secretNote()</Button>
    </div>
    {result && <div className="grid grid-cols-1 gap-1 animate-in fade-in" aria-live="polite" data-testid="guarded-result">
      <Readout label="Status">{result.status}</Readout>
      {result.note ? <>
        <Readout label="Note">{result.note.note}</Readout>
        <Readout label="Session">{result.note.sessionId}…</Readout>
      </> : <Readout label="Error">{result.text}</Readout>}
    </div>}
  </Demo>
}

export default function AuthDemo() {
  return <FeaturePage slug="auth">
    <Section title="Sign up, log in, log out">
      <Account />
      <Prose><p>A fake password account. The password is hashed with <code>hashPassword</code> and kept in storage for a day; a login checks it with <code>verifyPassword</code> and writes the session with <code>setUserSession</code>. The session is a sealed cookie, so the page learns who you are from <code>useUserSession</code>.</p></Prose>
    </Section>
    <Section title="A guarded handler">
      <Guarded />
      <Prose><p>Route middleware steers navigation but protects no data. The check that counts is on the handler: <code>requireUser</code> answers <code>401</code> to a logged-out caller before the handler runs, so log out and call it again.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/auth-demo.ts">{`
export const logInDemo = defineHandler({
  method: "POST",
  middleware: [attempts],          // rateLimit: each try costs a hash
  input: credentials,
  async handler({ name, password }, { event }) {
    const account = await accounts().getItem(keyOf(name))
    const hash = account?.passwordHash ?? (await decoyHash())
    if (!(await verifyPassword(hash, password)) || !account) {
      throw createError({ status: 401, message: "Wrong name or password" })
    }
    await setUserSession(event, { user: { id: account.id, name: account.name } })
    return { name }
  },
})`}</Code>
      <Code file="server/auth-demo.ts">{`
export const secretNote = defineHandler({
  method: "GET",
  middleware: [requireUser],       // 401 unless a user is in the session
  handler: (_input, { context }) => ({ note: \`Hello \${context.user.name}\` }),
})`}</Code>
      <Code file="app/pages/features/auth.tsx">{`
const { fetch } = useUserSession()
await logInDemo({ name, password })
await fetch()                      // read the new session
await logOutDemo()                 // clearUserSession(event) on the server

<AuthState placeholder={<p>Reading the session…</p>}>
  {({ loggedIn }) => loggedIn ? <button onClick={logOut}>Log out</button> : <LoginForm />}
</AuthState>`}</Code>
    </Section>
  </FeaturePage>
}
