import type { ReactNode } from "react"
import { SiteHeader } from "#app/components/site-header.tsx"

/** The layout of every page that names no other: the site header above the page. */
export default function DefaultLayout({ children }: { children?: ReactNode }) {
  return <>
    <SiteHeader />
    {children}
  </>
}
