import { notFound, type Load } from "hamur/app"

export const load = (({ params }) => {
  const id = String(params.id)
  if (id !== "1") notFound(`There is no item ${id}.`)
  return { id, name: "The first item" }
}) satisfies Load
