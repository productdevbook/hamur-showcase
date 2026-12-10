import { useAsyncData } from "@hamur/adapter-react"
import { ImagePlus, Sparkles, Trash2 } from "lucide-react"
import { useRef, useState } from "react"
import { deletePicture, listPictures, uploadPicture } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { At, Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

const palettes = [["#fde68a", "#f59e0b"], ["#bfdbfe", "#3b82f6"], ["#bbf7d0", "#16a34a"], ["#fecdd3", "#e11d48"], ["#ddd6fe", "#7c3aed"]]

/** Draws a small SVG picture, so the demo needs no image of its own. */
function sampleImage() {
  const [light, strong] = palettes[Math.floor(Math.random() * palettes.length)]!
  const cx = 30 + Math.floor(Math.random() * 60)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${light}"/><circle cx="${cx}" cy="40" r="22" fill="${strong}"/><path d="M0 100 L60 55 L100 80 L130 60 L160 85 V100Z" fill="${strong}" opacity=".55"/></svg>`
  return new File([svg], `sample-${Math.floor(Math.random() * 900 + 100)}.svg`, { type: "image/svg+xml" })
}

const size = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`)

function Gallery() {
  const { data: pictures, refresh } = useAsyncData(listPictures)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function upload(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError("")
    try {
      await uploadPicture({ file })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed")
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }
  async function remove(pathname: string) {
    await deletePicture({ pathname })
    await refresh()
  }

  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center gap-2">
      <input ref={input} type="file" accept="image/*" aria-label="Choose an image" className="sr-only" onChange={(event) => void upload(event.target.files?.[0])} />
      <Button size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()}><ImagePlus />Upload an image</Button>
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => void upload(sampleImage())}><Sparkles />Upload a sample</Button>
      <span className="text-xs text-muted-foreground">Up to 2 MB, the newest 8 are kept.</span>
    </div>
    {error && <p role="alert" className="m-0 text-sm text-destructive wrap-break-word">{error}</p>}
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3" aria-live="polite">
      {(pictures ?? []).map((picture) => <li key={picture.pathname} className="grid min-w-0 gap-1.5 animate-in fade-in zoom-in-95">
        <a href={picture.url} target="_blank" rel="noreferrer" className="block aspect-[8/5] overflow-hidden rounded-lg border bg-muted/40">
          <img src={picture.url} alt={picture.name} className="size-full object-cover" loading="lazy" />
        </a>
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-xs" title={picture.name}>{picture.name}</span>
          <Button size="icon-xs" variant="ghost" aria-label={`Delete ${picture.name}`} onClick={() => void remove(picture.pathname)}><Trash2 /></Button>
        </div>
        <span className="truncate font-mono text-[11px] text-muted-foreground">{size(picture.size)} · <At value={picture.uploadedAt} /></span>
      </li>)}
    </ul>
    {pictures?.length === 0 && <p className="m-0 text-sm text-muted-foreground">No images yet.</p>}
  </Demo>
}

export default function BlobDemo() {
  return <FeaturePage slug="blob">
    <Section title="Upload, list, serve, delete">
      <Gallery />
      <Prose><p>The file goes to the server as <code>multipart/form-data</code>, <code>ensureBlob</code> checks its size and type, and <code>put</code> writes it under <code>.data/blob</code>. Each image is served by a raw route that streams the bytes with an ETag and range support, behind a sandboxing content security policy.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/blob-demo.ts">{`
export const uploadPicture = defineHandler({
  method: "POST",
  input: z.object({ file: z.instanceof(File) }),   // a File makes it an upload
  form: { maxBodySize: 3 * 1024 * 1024, maxFiles: 1 },
  async handler({ file }) {
    ensureBlob(file, { maxSize: "2MB", types: ["image"] })
    return useBlob().put(\`showcase/\${file.name}\`, file, { addRandomSuffix: true })
  },
})`}</Code>
      <Code file="server/blob-demo.ts">{`
export const showcaseFile = defineHandler({
  method: "GET",
  route: "/api/showcase/files/**:pathname",
  raw: true,
  handler: ({ pathname }, { event }) =>
    useBlob().serve(event, "showcase/" + pathname.join("/")),
})`}</Code>
      <Code file="app/pages/features/blob.tsx">{`
await uploadPicture({ file })        // from <input type="file">
const pictures = await listPictures()
await deletePicture({ pathname })`}</Code>
    </Section>
  </FeaturePage>
}
