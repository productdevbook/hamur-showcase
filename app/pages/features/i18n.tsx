import { useState } from "react"
import { useApp } from "@hamur/adapter-react"
import { useI18n, useLocale } from "@hamur/i18n/react"
import { Server } from "lucide-react"
import { translateOnServer } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

function Switcher() {
  const app = useApp()
  const locale = useLocale()
  return <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Language">
    {locale.locales.map((item) => <Button key={item.code} size="sm" variant={item.code === locale.code ? "default" : "outline"} aria-pressed={item.code === locale.code} onClick={() => void app.i18n.setLocale(item.code)}>{item.name}</Button>)}
    <span className="ml-auto font-mono text-xs text-muted-foreground">{locale.language}</span>
  </div>
}

function Messages() {
  const { t, n, d } = useI18n()
  const [count, setCount] = useState(1)
  const [amount, setAmount] = useState("1234.5")
  const value = Number(amount)
  return <div className="grid gap-5">
    <div className="grid gap-2">
      <p className="m-0 text-sm font-medium" key={count} data-testid="plural">{t("i18n.loaves", { count })}</p>
      <label className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="w-12 shrink-0">count {count}</span>
        <input type="range" min={0} max={5} value={count} onChange={(event) => setCount(Number(event.target.value))} className="min-w-0 flex-1 accent-foreground" aria-label="Number of loaves" />
      </label>
    </div>
    <div className="grid gap-2">
      <label className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="w-12 shrink-0">amount</span>
        <Input type="number" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} aria-label="Amount" />
      </label>
    </div>
    <div>
      <Readout label="t(&quot;i18n.greeting&quot;)">{t("i18n.greeting", { name: "Ada" })}</Readout>
      <Readout label="n(amount, EUR)">{Number.isFinite(value) ? n(value, { style: "currency", currency: "EUR" }) : "-"}</Readout>
      <Readout label="t(&quot;i18n.price&quot;)">{Number.isFinite(value) ? t("i18n.price", { price: n(value, { style: "currency", currency: "EUR" }) }) : "-"}</Readout>
      <Readout label="d(date, long)">{d(new Date(Date.UTC(2026, 11, 24)), { dateStyle: "long" })}</Readout>
      <Readout label="t(&quot;i18n.baked&quot;)">{t("i18n.baked", { date: d(new Date(Date.UTC(2026, 11, 24)), { dateStyle: "medium" }) })}</Readout>
    </div>
  </div>
}

function ServerSide() {
  const [answer, setAnswer] = useState<Awaited<ReturnType<typeof translateOnServer>>>()
  const [busy, setBusy] = useState(false)
  async function ask() {
    setBusy(true)
    try { setAnswer(await translateOnServer()) } finally { setBusy(false) }
  }
  return <div className="grid gap-3 border-t pt-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">A handler translates with the locale of the request.</p>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void ask()}><Server />{busy ? "Asking…" : "Ask the server"}</Button>
    </div>
    {answer && <div className="animate-in fade-in" aria-live="polite" data-testid="server-answer">
      <Readout label="locale">{answer.locale}</Readout>
      <Readout label="message"><span className="wrap-break-word whitespace-normal">{answer.message}</span></Readout>
      <Readout label="price">{answer.price}</Readout>
    </div>}
  </div>
}

export default function I18nDemo() {
  return <FeaturePage slug="i18n">
    <Section title="Switch the language">
      <Demo className="grid gap-5">
        <Switcher />
        <Messages />
        <ServerSide />
      </Demo>
      <Prose><p>The strategy is <code>prefix_except_default</code>: English pages keep their paths and every page also answers at <code>/tr/…</code> and <code>/fr/…</code>. <code>setLocale</code> moves to the same page in the other locale, and links on it keep that prefix. The plural message picks its form per locale, <code>n()</code> and <code>d()</code> format with <code>Intl</code> in the locale's language, and the server handler answers in the locale of the page that called it.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="locales/en.json">{`
        { "i18n": { "loaves": "{count, plural, =0 {No loaves yet} one {# loaf in the oven} other {# loaves in the oven}}" } }`}</Code>
      <Code file="app/pages/features/i18n.tsx">{`
        const { t, n, d } = useI18n()
        t("i18n.loaves", { count })
        n(1234.5, { style: "currency", currency: "EUR" })
        d(new Date(), { dateStyle: "long" })
        await useApp().i18n.setLocale("fr")`}</Code>
      <Code file="server/i18n-demo.ts">{`
        export const translateOnServer = defineHandler({
          async handler(_, { event }) {
            const { t, locale } = await useTranslation(event)
            return { locale: locale.code, message: t("i18n.api") }
          },
        })`}</Code>
    </Section>
  </FeaturePage>
}
