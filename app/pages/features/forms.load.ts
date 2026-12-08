import type { Load } from "hamur/app"
import { listGuestbook } from "#server"

export const load = (async () => ({ entries: await listGuestbook() })) satisfies Load
