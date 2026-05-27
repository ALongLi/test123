import presetRemToPx from '@unocss/preset-rem-to-px'
import {
  defineConfig,
  presetAttributify,
  presetWind3,
  transformerDirectives,
  transformerAttributifyJsx,
} from 'unocss'

export default defineConfig({
  presets: [presetWind3(), presetAttributify(), presetRemToPx({ baseFontSize: 4 })],
  transformers: [transformerDirectives(), transformerAttributifyJsx()],
})
