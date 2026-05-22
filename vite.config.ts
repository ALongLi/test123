import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import Unocss from 'unocss/vite'
import postcssImport from 'postcss-import'
import postcssNested from 'postcss-nested'
import autoprefixer from 'autoprefixer'

import * as path from 'path'
import fs from 'fs'
import { dynamicBase } from 'vite-plugin-dynamic-base'
import monacoEditorPluginModule from 'vite-plugin-monaco-editor'
// import zipPlugin from './plugin/zip.mjs'

// import basicSsl from '@vitejs/plugin-basic-ssl'

// import { dependencies } from './package.json'

// antd es 所有组件依赖项，防止按需加载的时候要继续构建新加载的组件
function modifyPackageJson() {
  return {
    name: 'vite-plugin-modify-package',
    closeBundle() {
      const packageJsonPath = path.resolve('./package.json')
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))
      packageJson.type = 'commonjs' // 修改 type 为 commonjs
      fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2))
    },
  }
}
/** 构建时把空 CSS 填成最小内容，避免 0 字节文件不被 CDN 上传导致 preload 404 */
function ensureNonEmptyCssPlugin(): import('vite').Plugin {
  return {
    name: 'ensure-non-empty-css',
    apply: 'build',
    generateBundle(
      _,
      bundle: Record<string, { type: string; fileName?: string; source?: string | Uint8Array }>
    ) {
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

/** 构建结束后修正 dist 下所有 CSS：url(ttf/xxx) → url(../ttf/xxx)，避免请求到 assets/css/ttf/ 导致 404 */
function fixCssAssetUrlPlugin(): import('vite').Plugin {
  const re = /url\((['"]?)(\.\/)?(ttf|woff2|woff|eot|otf|svg|png|jpe?g|gif|ico)\//gi
  return {
    name: 'fix-css-asset-url',
    apply: 'build',
    writeBundle(options: { dir?: string }) {
      const dir = options.dir
      if (!dir) return
      const walk = (p: string) => {
        for (const e of fs.readdirSync(p, { withFileTypes: true })) {
          const full = path.join(p, e.name)
          if (e.isDirectory()) walk(full)
          else if (e.name.endsWith('.css')) {
            const s = fs.readFileSync(full, 'utf8')
            const next = s.replace(re, (_, q, _d, ext) => `url(${q || ''}../${ext}/`)
            if (next !== s) fs.writeFileSync(full, next, 'utf8')
          }
        }
      }
      walk(dir)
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
      Unocss(),

      react({
        babel: {
          parserOpts: {
            plugins: ['decorators-legacy', 'classProperties'],
          },
          // plugins: [
          //   [
          //     '@ctrip/babel-plugin-class-to-css',
          //     {
          //       rules: [
          //         // 文本
          //         { reg: '^toe($|_.*)', to: 'text-overflow:ellipsis' },
          //         { reg: /^blc([0-9a-fA-F]{3,8})($|_.*)/, to: 'border-left-color:#$1' },
          //         { reg: /^jcr($|_.*)/, to: 'justify-content:right' },
          //       ],
          //       imgUrl: '//images3.c-ctrip.com/creditcard/xcode-shop/image',
          //       units: { '/pages/two12/': 'rem' },
          //     },
          //   ],
          // ],
        },
      }),

      ((monacoEditorPluginModule as any).default || monacoEditorPluginModule)({
        languageWorkers: ['editorWorkerService', 'json'],
        // 输出到 dist/monacoeditorwork/，与默认 publicPath 一致，注入路径含 __dynamic_base__ 以便服务端替换
        customDistPath: (root, buildOutDir) => path.join(root, buildOutDir, 'monacoeditorwork'),
      }),

      ensureNonEmptyCssPlugin(),
      {
        ...modifyPackageJson(),
        apply: 'build',
      },
      // zipPlugin(),
      fixCssAssetUrlPlugin(),
    ],
    esbuild: {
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
      postcss: {
        plugins: [postcssImport(), postcssNested(), autoprefixer()],
      },
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
        },
      },
    },
    server: {
      allowedHosts: [
        'localhost.qa.nt.ctripcorp.com', // 添加被拦截的域名
        'test.fws.qa.nt.ctripcorp.com',
        'test.nse.fat78.qa.nt.ctripcorp.com',
        'risk.sgp.tripw.com',
        'localhost.nse.qa.nt.ctripcorp.com',
        'test.nse.risk.ctripcorp.com',
        'risk.sgp.ctripcorp.com',
        'test.tenant.fat78.qa.nt.ctripcorp.com',
      ],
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
