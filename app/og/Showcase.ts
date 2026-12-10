import { defineOgTemplate, html } from "@hamur/og-image/template"

/** The share image of a showcase page: the title on a quiet dark card, with a few hand-drawn loaves. */
export default defineOgTemplate((props: { title: string; subtitle?: string }, { site }) => html`
  <div style="display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;width:1200px;height:630px;padding:72px;background:#0a0a0a;color:#fafafa;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
    <div style="display:flex;align-items:center;gap:16px;font-size:30px;color:#a3a3a3">
      <svg width="44" height="44" viewBox="0 0 44 44"><rect width="44" height="44" rx="12" fill="#fafafa"/><path d="M10 28c0-8 5-14 12-14s12 6 12 14z" fill="#0a0a0a"/></svg>
      <span>${site.name}</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:20px">
      <div style="font-size:${props.title.length > 40 ? 64 : 88}px;font-weight:700;line-height:1.05;letter-spacing:-2px">${props.title}</div>
      ${props.subtitle ? html`<div style="font-size:34px;color:#a3a3a3">${props.subtitle}</div>` : ""}
    </div>
  </div>`)
