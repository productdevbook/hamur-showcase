import { LoadingIndicator, Outlet, RouteAnnouncer, useHead } from "@hamur/adapter-react"
import "#app/styles.css"

/** Wraps every layout and page: the theme before the first paint, the loading bar and the route announcer. */
export default function App() {
  useHead({
    htmlAttrs: { lang: "en" },
    hydrationSafe: ["class"],
    script: [{
      tagPriority: "critical",
      innerHTML: () => {
        try {
          const saved = localStorage.getItem("hamur-showcase-theme")
          const dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
          document.documentElement.classList.toggle("dark", dark)
        } catch { }
      },
    }],
  })
  return <>
    <LoadingIndicator height={2} color="var(--foreground)" />
    <RouteAnnouncer />
    <Outlet />
  </>
}
