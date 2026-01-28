import presetRemToPx from "@unocss/preset-rem-to-px"
import { defineConfig, presetAttributify, presetUno, transformerAttributifyJsx } from "unocss"

export default defineConfig({
  presets: [presetUno(), presetAttributify(), presetRemToPx({ baseFontSize: 4 })],
  transformers: [transformerAttributifyJsx()],
})
