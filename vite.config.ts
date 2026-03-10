import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'
import fs from 'fs'
import { dynamicBase } from 'vite-plugin-dynamic-base'
import monacoEditorPlugin from 'vite-plugin-monaco-editor'
// import styleImport, { AntdResolve } from 'vite-plugin-style-import' // 由于 vite 本身已按需导入了组件库，因此仅样式不是按需导入的，因此只需按需导入样式即可。
// import zipPlugin from './plugin/zip.mjs'

// import basicSsl from '@vitejs/plugin-basic-ssl'

// import vitePluginImp from 'vite-plugin-imp' // 按需引入

// import { dependencies } from './package.json'

// antd es 所有组件依赖项，防止按需加载的时候要继续构建新加载的组件

/** 构建时把空 CSS 填成最小内容，避免 0 字节文件不被 CDN 上传导致 preload 404 */
function ensureNonEmptyCssPlugin(): import('vite').Plugin {
  return {
    name: 'ensure-non-empty-css',
    apply: 'build',
    generateBundle(_, bundle: Record<string, { type: string; fileName?: string; source?: string | Uint8Array }>) {
      for (const output of Object.values(bundle)) {
        if (output.type === 'asset' && output.fileName?.endsWith('.css')) {
          const source = output.source
          // Rollup 的 asset.source 类型是 string | Uint8Array，CSS 实际是 string
          if (typeof source === 'string') {
            if (!source.trim()) {
              output.source = '/* empty */'
            }
          }
        }
      }
    },
  }
}

/**
 * 修正 CSS 中 url() 的路径：构建产物里 CSS 在 assets/css/，字体等资源在 assets/ttf/ 等，
 * 默认会变成 assets/css/ttf/... 导致 404。需处理两种格式：
 * 1) 相对路径 url(ttf/xxx) → url(../ttf/xxx)
 * 2) 带 base 的绝对路径 .../assets/css/ttf/... → .../assets/ttf/...（Vite 会按 CSS 位置算路径再拼 base）
 */
function fixCssAssetUrlPlugin(): import('vite').Plugin {
  const RELATIVE_ASSET = /url\((['"]?)(\.\/)?(ttf|woff2|woff|eot|otf|svg|png|jpe?g|gif|ico)\//gi
  const ABSOLUTE_WRONG_PATH = /assets\/css\/(ttf|woff2|woff|eot|otf|svg|png|jpe?g|gif|ico)\//gi
  return {
    name: 'fix-css-asset-url',
    apply: 'build',
    generateBundle(_, bundle: Record<string, { type: string; fileName?: string; source?: string | Uint8Array }>) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !output.fileName?.endsWith('.css') || typeof output.source !== 'string') continue
        let css = output.source
        css = css.replace(RELATIVE_ASSET, (_, quote, _d, dir) => `url(${quote || ''}../${dir}/`)
        css = css.replace(ABSOLUTE_WRONG_PATH, 'assets/$1/')
        output.source = css
      }
    },
  }
}

export default ({ command, mode }: ConfigEnv): UserConfigExport => {
  // const isBuild = command === 'build'
  return {
    base: process.env.NODE_ENV === 'production' ? '/__dynamic_base__/' : '',
    resolve: {
      alias: [
        {
          find: '@',
          replacement: path.resolve(__dirname, 'src'),
        },
        {
          find: '~antd',
          replacement: path.resolve(__dirname, 'node_modules/antd'),
        },

        {
          find: 'lodash',
          replacement: 'lodash-es',
        },
      ],
    },

    plugins: [
      dynamicBase({
        publicPath: 'window.SERVERLESS_INJECT_PUBLIC_PATH',
      }),
      // basicSsl(),
      react({
        babel: {
          parserOpts: {
            plugins: ['decorators-legacy', 'classProperties'],
          },
          plugins: [
            [
              '@ctrip/babel-plugin-class-to-css',
              {
                rules: [
                  // 文本
                  { reg: '^toe($|_.*)', to: 'text-overflow:ellipsis' },
                  { reg: /^blc([0-9a-fA-F]{3,8})($|_.*)/, to: 'border-left-color:#$1' },
                  { reg: /^jcr($|_.*)/, to: 'justify-content:right' },
                ],
                imgUrl: '//images3.c-ctrip.com/creditcard/xcode-shop/image',
                units: { '/pages/two12/': 'rem' },
              },
            ],
          ],
        },
      }),

      // splitVendorChunkPlugin(),

      // {
      //   ...vitePluginImp({
      //     libList: [
      //       {
      //         libName: 'antd',
      //         style: (name) => {
      //           return `antd/dist/antd.css`
      //         },
      //       },
      //     ],
      //   }),
      //   apply: 'serve',
      // },
      monacoEditorPlugin({
        languageWorkers: ['editorWorkerService', 'json'],
        // 输出到 dist/monacoeditorwork/，与默认 publicPath 一致，注入路径含 __dynamic_base__ 以便服务端替换
        customDistPath: (root, buildOutDir) => path.join(root, buildOutDir, 'monacoeditorwork'),
      }),

      ensureNonEmptyCssPlugin(),

      // {
      //   ...styleImport({
      //     resolves: [AntdResolve()],
      //   }),
      //   apply: 'build',
      // },

      // zipPlugin(),
      fixCssAssetUrlPlugin(),
    ],
    esbuild: {
      pure: ['debugger'],
      drop: mode === 'production' ? ['console', 'debugger'] : [],
      loader: 'tsx',
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
          manualChunks(id) {
            if (id.includes('node_modules/antd') && id.includes('style')) {
              return 'antd'
            }
            if (id.includes('node_modules/lodash')) {
              return 'lodash'
            }
          },
        },
      },
    },
    css: {
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
        },
      },
    },
    server: {
      // port: 8080, // 你需要定义的端口号
      // https: true,
      // proxy: {
      //   '/user/': {
      //     target,
      //     changeOrigin: true,
      //     secure: false,
      //   },
      //   '/configs/': {
      //     // target: 'http://serverless-test.fat78.qa.nt.ctripcorp.com/',
      //     target: `http://configs.background.fat1305.qa.nt.ctripcorp.com`,
      //     changeOrigin: true,
      //     secure: false,
      //   },
      //   '/common/': {
      //     target,
      //     changeOrigin: true,
      //     secure: false,
      //   },
      //   '/eventquery/': {
      //     target,
      //     changeOrigin: true,
      //     secure: false,
      //   },
      // },
    },
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          '.jsx': 'tsx',
        },
      },
      include: ['jquery', 'jquery-mousewheel', 'mousetrap'],
      exclude: ['@antv/x6', '@antv/x6-react-shape'],
    },
  }
}
