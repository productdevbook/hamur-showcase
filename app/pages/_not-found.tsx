import { Link, useError, useHead } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"

/** Answers 404 for a URL no page matches, and for notFound() outside a folder with its own. */
export default function NotFound() {
  const error = useError()
  useHead({ title: "Not found" })
  const message = error?.message && !/^not found$/i.test(error.message) ? error.message : "The link may be old, or the address has a typo."
  return <main className="grid min-h-[70dvh] place-items-center px-4">
    <div className="grid max-w-sm justify-items-center gap-3 text-center animate-in fade-in zoom-in-95 duration-300">
      <p className="m-0 font-mono text-sm text-muted-foreground">404</p>
      <h1 className="m-0 text-xl font-semibold tracking-tight">This page doesn't exist</h1>
      <p className="m-0 text-sm leading-6 text-muted-foreground">{message}</p>
      <div className="mt-2 flex gap-2">
        <Button asChild size="sm" variant="outline"><Link to="/">All features</Link></Button>
      </div>
    </div>
  </main>
}
