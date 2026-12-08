"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "#app/components/ui/button.tsx"

export const themeKey = "hamur-showcase-theme"

/** Switches between light and dark; the first visit follows the system. The choice is kept in localStorage. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false)
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")) }, [])
  function toggle() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    try { localStorage.setItem(themeKey, next ? "dark" : "light") } catch { /* The theme still applies for this visit. */ }
  }
  return <Button type="button" variant="ghost" size="icon-sm" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} className="text-muted-foreground hover:text-foreground">
    <span className="relative size-4">
      <Sun className={`absolute inset-0 transition-all duration-300 ${dark ? "scale-50 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"}`} />
      <Moon className={`absolute inset-0 transition-all duration-300 ${dark ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0"}`} />
    </span>
  </Button>
}
