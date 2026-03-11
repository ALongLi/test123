import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import Unocss from 'unocss/vite'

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
          if (typeof source === 'string' && !source.trim()) {
            output.source = '/* empty */'
          }
        }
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
      }),

      ensureNonEmptyCssPlugin(),
      {
        ...modifyPackageJson(),
        apply: 'build',
      },
      // zipPlugin(),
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
