import { useState } from "react"
import { Button } from "#app/components/ui/button.tsx"

/** Hydrated only when it scrolls into view. */
export default function LazyCounter() {
  const [count, setCount] = useState(0)
  return <div className="flex flex-wrap items-center justify-between gap-3">
    <span className="text-sm text-muted-foreground">This part hydrated when it came into view.</span>
    <Button size="sm" variant="outline" onClick={() => setCount((value) => value + 1)}>Clicked {count}</Button>
  </div>
}
