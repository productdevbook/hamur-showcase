import { Link } from "@hamur/adapter-react"
import { ThemeToggle } from "#app/components/theme-toggle.tsx"
import { docsUrl } from "#app/lib/features.ts"

const links = [
  { href: docsUrl(""), label: "Docs" },
  { href: "https://github.com/productdevbook/hamur-showcase", label: "GitHub" },
] as const

export function SiteHeader() {
  return <header className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-4">
    <Link to="/" className="text-sm font-semibold tracking-tight">Hamur Showcase</Link>
    <nav aria-label="Links" className="flex items-center gap-1">
      {links.map((link) => <a key={link.label} href={link.href} className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">{link.label}</a>)}
      <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
      <ThemeToggle />
    </nav>
  </header>
}
