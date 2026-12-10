import { getFontData } from "@hamur/fonts/server"
import { defineHandler } from "hamur/server"

/** The self-hosted files of the family the build resolved from the installed @fontsource/lora package. */
export const fontFaces = defineHandler({
  route: "/api/fonts-demo",
  method: "GET",
  handler() {
    try {
      return { family: "Lora", faces: getFontData("Lora").map((face) => ({ ...face, file: face.src.split("/").pop() ?? face.src })) }
    } catch (error) {
      return { family: "Lora", faces: [], note: error instanceof Error ? error.message : "not resolved" }
    }
  },
})
