import { createEventStream, defineHandler } from "hamur/server"

/** A plain GET route that answers with server-sent events. */
export const launchStream = defineHandler({
  route: "/api/launch",
  method: "GET",
  raw: true,
  handler(_input: undefined, { event }) {
    return createEventStream(event, async function* (signal) {
      for (let n = 5; n >= 0 && !signal.aborted; n--) {
        yield { data: { n, label: n === 0 ? "Liftoff" : `T-${n}` } }
        await new Promise((resolve) => setTimeout(resolve, 700))
      }
    })
  },
})
