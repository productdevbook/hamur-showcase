import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "#app/components/ui/button.tsx"

/** A small counter of loaves: the component the component tests render and mount. */
export default function LoafCounter({ start = 0, label = "Loaves" }: { start?: number; label?: string }) {
  const [count, setCount] = useState(start)
  const [seen, setSeen] = useState(start)
  if (seen !== start) {
    setSeen(start)
    setCount(start)
  }
  return <div className="flex flex-wrap items-center justify-between gap-3">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="flex items-center gap-2">
      <Button type="button" size="icon-sm" variant="outline" aria-label="One less" disabled={count === 0} onClick={() => setCount(count - 1)}><Minus /></Button>
      <output data-testid="count" className="w-8 text-center font-mono text-sm tabular-nums">{count}</output>
      <Button type="button" size="icon-sm" variant="outline" aria-label="One more" onClick={() => setCount(count + 1)}><Plus /></Button>
    </span>
  </div>
}
