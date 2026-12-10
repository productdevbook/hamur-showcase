import { ensureBlob, useBlob } from "@hamur/blob/server"
import { defineHandler } from "hamur/server"
import * as z from "zod"

const prefix = "showcase/"
const keep = 8

export type Picture = { pathname: string; name: string; size: number; uploadedAt: string; url: string }

const toPicture = (blob: { pathname: string; size: number; uploadedAt: Date | string }): Picture => ({
  pathname: blob.pathname,
  name: blob.pathname.slice(prefix.length).replace(/-[a-z0-9]{8}(?=\.[a-z0-9]+$|$)/, ""),
  size: blob.size,
  uploadedAt: new Date(blob.uploadedAt).toISOString(),
  url: `/api/showcase/files/${blob.pathname.slice(prefix.length)}`,
})

async function pictures() {
  const page = await useBlob().list({ prefix, limit: 100 })
  return page.blobs.map(toPicture).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
}

export const listPictures = defineHandler({
  method: "GET",
  handler: pictures,
})

/** A handler whose input holds a File is an upload: the stub sends multipart/form-data. */
export const uploadPicture = defineHandler({
  method: "POST",
  input: z.object({ file: z.instanceof(File, { message: "Choose an image" }) }),
  form: { maxBodySize: 3 * 1024 * 1024, maxFileSize: 2 * 1024 * 1024, maxFiles: 1 },
  async handler({ file }) {
    ensureBlob(file, { maxSize: "2MB", types: ["image"] })
    const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(-40) || "image"
    const stored = await useBlob().put(`${prefix}${name}`, file, { addRandomSuffix: true })
    // A public demo: keep the newest few and drop the rest.
    const all = await pictures()
    if (all.length > keep) await useBlob().delete(all.slice(keep).map((item) => item.pathname))
    return toPicture(stored)
  },
})

export const deletePicture = defineHandler({
  method: "POST",
  input: z.object({ pathname: z.string().startsWith(prefix).max(200) }),
  async handler({ pathname }) {
    await useBlob().delete(pathname)
    return { deleted: pathname }
  },
})

/** A raw route: the handler answers with the stored bytes, streamed, with ETag and range support. */
export const showcaseFile = defineHandler({
  method: "GET",
  route: "/api/showcase/files/**:pathname",
  raw: true,
  async handler({ pathname }: { pathname: string[] }, { event }) {
    return useBlob().serve(event, prefix + pathname.join("/"), { cacheControl: "public, max-age=60" })
  },
})
