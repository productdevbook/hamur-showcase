import { defineHandler } from "hamur/server"
import { useTranslation } from "@hamur/i18n/server"

/** Translates on the server: the locale is the one the request carries (the cookie the switcher writes). */
export const translateOnServer = defineHandler({
  async handler(_, { event }) {
    const { t, n, locale } = await useTranslation(event)
    return { locale: locale.code, message: t("i18n.api"), price: n(1234.5, { style: "currency", currency: "EUR" }) }
  },
})
