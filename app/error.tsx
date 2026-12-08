import { clearError, useError } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"

/** The app's error page: shown for an error no route boundary catches, and by showError(). */
export default function AppError() {
  const error = useError()
  return <main className="grid min-h-[70dvh] place-items-center px-4">
    <div className="grid max-w-sm justify-items-center gap-3 text-center animate-in fade-in zoom-in-95 duration-300">
      <p className="m-0 font-mono text-sm text-muted-foreground">{error?.status ?? 500}</p>
      <h1 className="m-0 text-xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="m-0 text-sm leading-6 text-muted-foreground">{error?.message ?? "The page could not be shown."}</p>
      <div className="mt-2 flex gap-2">
        <Button variant="outline" size="sm" onClick={() => void clearError()}>Try again</Button>
        <Button variant="ghost" size="sm" onClick={() => void clearError({ redirect: "/" })}>All features</Button>
      </div>
    </div>
  </main>
}
