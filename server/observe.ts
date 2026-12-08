import { defineHandler, getRequestHeader, getRequestId, useLogger } from "hamur/server"

/** Writes structured log lines bound to this request's id. Secret-looking keys are redacted. */
export const logSomething = defineHandler({
  method: "POST",
  handler(_input: undefined, { event }) {
    const fields = { browser: getRequestHeader(event, "user-agent")?.split(" ").at(-1) ?? "unknown", token: "this value is never written" }
    event.log.info("Showcase log line", fields)
    useLogger().child({ name: "audit" }).warn("Audit line without a request")
    return { requestId: getRequestId(event), at: new Date().toISOString() }
  },
})
