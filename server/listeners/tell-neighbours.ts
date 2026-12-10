import { defineListener } from "hamur/server"
import { record } from "../events-demo.ts"

export default defineListener({
  on: "bread.baked",
  queue: true,
  async run({ name }, ctx) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    await record(ctx.listener, `told the neighbours about "${name}"`)
  },
})
