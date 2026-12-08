import { Link, useBlocker } from "@hamur/adapter-react"
import { useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { Textarea } from "#app/components/ui/textarea.tsx"
import { SubPage } from "#app/components/feature-page.tsx"

export default function EditorPage() {
  const [text, setText] = useState("")
  const [saved, setSaved] = useState("")
  const dirty = text !== saved
  const blocker = useBlocker(() => dirty)
  return <SubPage parent="navigation" title="Unsaved changes">
    <p className="m-0 text-sm leading-6 text-muted-foreground">Write something, then leave with a link, the back button or by closing the tab. <code className="font-mono text-foreground">useBlocker</code> stops the navigation while the text is not saved.</p>
    <div className="grid gap-2">
      <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="A note you would hate to lose" />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{dirty ? "Unsaved" : "Saved"}</span>
        <Button size="sm" variant="outline" disabled={!dirty} onClick={() => setSaved(text)}>Save</Button>
      </div>
    </div>
    {blocker.state === "blocked" && <div role="alertdialog" aria-label="Leave without saving?" className="grid gap-3 rounded-xl border p-4 text-sm shadow-sm animate-in fade-in slide-in-from-bottom-1 duration-200">
      <p className="m-0 font-medium">Leave without saving?</p>
      <p className="m-0 text-muted-foreground">Your note is not saved yet.</p>
      <div className="flex gap-2">
        <Button size="sm" variant="destructive" onClick={() => blocker.proceed()}>Leave</Button>
        <Button size="sm" variant="outline" onClick={() => blocker.reset()}>Stay</Button>
      </div>
    </div>}
    <p className="m-0 text-sm"><Link to="/features/navigation" className="font-medium underline-offset-4 hover:underline">Back to navigation</Link></p>
  </SubPage>
}
