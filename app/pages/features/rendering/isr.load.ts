import type { Load } from "hamur/app"

export const load = (() => ({ generatedAt: new Date().toISOString() })) satisfies Load
