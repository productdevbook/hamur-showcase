import { Link, useHead } from "@hamur/adapter-react"
import { features, groups } from "#app/lib/features.ts"

export default function Home() {
  useHead({ title: "Features", meta: [{ name: "description", content: "A working demo of each Hamur feature, with the code behind it and a link to the docs." }] })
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
    </div>
  </main>
}
