import { defineListener } from "hamur/server"
import { record } from "../events-demo.ts"

export default defineListener({
  on: "bread.baked",
  async run({ name }, ctx) {
    await record(ctx.listener, `wrote "${name}" to the bake log`)
  },
})
