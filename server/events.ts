import { defineAppEvents } from "hamur/server"
import * as z from "zod"

export default defineAppEvents({
  "bread.baked": z.object({ name: z.string().min(1).max(40) }),
})
