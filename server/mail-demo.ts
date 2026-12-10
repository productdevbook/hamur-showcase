import { sendMail } from "@hamur/mail/server"
import { defineHandler } from "hamur/server"
import * as z from "zod"
import { byAddress, byIp } from "./mail-limits.ts"

export const sendWelcome = defineHandler({
  method: "POST",
  middleware: [byIp, byAddress],
  input: z.object({
    name: z.string().trim().min(1, "Enter a name").max(60, "Keep it under 60 characters").regex(/^[^\x00-\x1f\x7f]+$/, "No control characters"),
    email: z.email("Enter a valid email address").max(254).transform((value) => value.toLowerCase()),
  }),
  async handler({ name, email }) {
    const result = await sendMail({ to: email, subject: `Welcome to Hamur Showcase, ${name}`, template: "Welcome", props: { name } })
    return { id: result.id, queued: result.queued, to: email, at: new Date().toISOString() }
  },
})
