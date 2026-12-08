import { Link, useHead } from "@hamur/adapter-react"
import { ArrowUpRight } from "lucide-react"
import { docsUrl, features, groups, modules } from "#app/lib/features.ts"

export default function Home() {
  useHead({ title: "Hamur features", meta: [{ name: "description", content: "A working demo of each Hamur feature, with the code behind it and a link to the docs." }] })
  return <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-24 sm:pt-12">
    <h1 className="m-0 text-2xl font-semibold tracking-tight">Hamur features</h1>
    <p className="mt-2 mb-0 text-muted-foreground">Each page shows one part of Hamur with a working demo, the code behind it and a link to the docs.</p>

    <div className="mt-12 grid grid-cols-1 gap-12">
      {groups.map((group) => <section key={group} aria-labelledby={`group-${group}`}>
        <h2 id={`group-${group}`} className="m-0 text-sm font-medium text-muted-foreground">{group}</h2>
        <ul className="mt-3 mb-0 list-none divide-y border-y p-0">
          {features.filter((feature) => feature.group === group).map((feature) => <li key={feature.slug}>
            <Link to={`/features/${feature.slug}`} className="group grid gap-0.5 py-3 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
              <span className="text-sm font-medium group-hover:underline group-hover:underline-offset-4">{feature.title}</span>
              <span className="text-sm text-muted-foreground sm:truncate sm:text-right">{feature.summary}</span>
            </Link>
          </li>)}
        </ul>
      </section>)}

      <section aria-labelledby="group-modules">
        <h2 id="group-modules" className="m-0 text-sm font-medium text-muted-foreground">Modules</h2>
        <p className="mt-1 mb-0 text-sm text-muted-foreground">First-party packages that extend Hamur at build time. This app installs db, tailwind and devtools.</p>
        <ul className="mt-3 mb-0 list-none divide-y border-y p-0">
          {modules.map((module) => <li key={module.name}>
            <a href={docsUrl(module.name === "db" ? "database" : module.name === "tailwind" ? "styling" : module.name)} className="group grid gap-0.5 py-3 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
              <span className="font-mono text-[13px] group-hover:underline group-hover:underline-offset-4">@hamur/{module.name}</span>
              <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground sm:justify-end">{module.used && <span className="shrink-0 rounded-full border px-1.5 text-[11px]">installed</span>}<span className="sm:truncate">{module.summary}</span><ArrowUpRight className="size-3.5 shrink-0" /></span>
            </a>
          </li>)}
        </ul>
      </section>
    </div>
  </main>
}
