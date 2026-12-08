import type { ReactNode } from "react"
import { Link } from "@hamur/adapter-react"
import { ArrowLeft } from "lucide-react"
import { ThemeToggle } from "#app/components/theme-toggle.tsx"

/** A second layout: no site header, a narrow column on a tinted page. A page picks it with `meta.layout = "focus"`. */
export default function FocusLayout({ children }: { children?: ReactNode }) {
  return <div className="min-h-dvh bg-muted/50">
    <header className="mx-auto flex h-14 w-full max-w-md items-center justify-between px-4">
      <Link to="/features/layouts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" />Layouts</Link>
      <span className="font-mono text-xs text-muted-foreground">layouts/focus.tsx</span>
      <ThemeToggle />
    </header>
    {children}
  </div>
}
