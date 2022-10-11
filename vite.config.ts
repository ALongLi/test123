import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'
import fs from 'fs'
import monacoEditorPlugin from 'vite-plugin-monaco-editor'
import styleImport, { AntdResolve } from 'vite-plugin-style-import'
import zipPlugin from './plugin/zip'

// import basicSsl from '@vitejs/plugin-basic-ssl'

import vitePluginImp from 'vite-plugin-imp'

import { dependencies } from './package.json'

const reactVendorPackages = ['react', 'react-dom', 'react-router-dom']
const reduxVendorPackages = ['@reduxjs/toolkit', 'react-redux']

const target = 'http://nseconfig.backend.fat78.qa.nt.ctripcorp.com/'

// antd es 所有组件依赖项，防止按需加载的时候要继续构建新加载的组件
const antdDeps = ['antd/es', 'antd/es/locale/zh_CN']
fs.readdirSync('node_modules/antd/es').forEach((dirname) => {
  try {
    fs.accessSync(`node_modules/antd/es/${dirname}/style/index.less`)
    antdDeps.push(`antd/es/${dirname}/index`)
    antdDeps.push(`antd/es/${dirname}/style/index`)
    antdDeps.push(`antd/es/${dirname}/style/index.less`)
    // console.log('File does exist')
  } catch (err) {
    antdDeps.push(`antd/es/${dirname}/style/index`)
    // console.error('File does not exist')
  }
})

// 分包
function renderChunks(deps: Record<string, string>) {
  let chunks = {}
  Object.keys(deps).forEach((key) => {
    if (reactVendorPackages.includes(key)) return
    if (reduxVendorPackages.includes(key)) return
    chunks[key] = [key]
  })
  return chunks
}

export default ({ command }: ConfigEnv): UserConfigExport => {
  const isBuild = command === 'build'
  return {
    resolve: {
      alias: [
        {
          find: '@',
          replacement: path.resolve(path.resolve(__dirname), 'src'),
        },
        {
          find: '~antd',
          replacement: path.resolve(path.resolve(__dirname), 'node_modules/antd'),
        },
        // {
        //   find: /^@babel\/runtime-corejs3\/core-js-stable$/,
        //   replacement: path.resolve(path.resolve(__dirname), 'node_modules/core-js-pure/es'),
        // },
        // {
        //   find: /^@babel\/runtime-corejs3\/core-js-stable\/json\/stringify$/,
        //   replacement: path.resolve(
        //     path.resolve(__dirname),
        //     'node_modules/core-js-pure/es/json/stringify'
        //   ),
        // },
        {
          find: /^@babel\/runtime-corejs3\/core-js-stable$/,
          replacement: path.resolve(path.resolve(__dirname), 'node_modules/core-js-pure/es'),
        },
        {
          find: /^@babel\/runtime-corejs3\/core-js-stable\/json\/stringify$/,
          replacement: path.resolve(
            path.resolve(__dirname),
            'node_modules/core-js-pure/es/json/stringify'
          ),
        },
        //   {
        //     find: '@antv/x6',
        //     replacement: '@antv/x6/dist/x6.js',
        //   },
        //  {
        //     find: '@antv/x6-react-shape',
        //     replacement: '@antv/x6-react-shape/lib',
        //   },
        {
          find: 'lodash',
          replacement: 'lodash-es',
        },
        {
          find: '@antv/x6',
          replacement: '@antv/x6/lib',
        },
        {
          find: '@antv/x6-react-shape',
          replacement: '@antv/x6-react-shape/lib',
        },
      ],
    },

    plugins: [
      // basicSsl(),
      react({
        babel: {
          parserOpts: {
            plugins: ['decorators-legacy', 'classProperties'],
          },
          plugins: [
            // "@compiled/babel-plugin",
            // [
            //   '@babel/plugin-proposal-decorators',
            //   {
            //     legacy: true,
            //   },
            // ],
            // ['@babel/plugin-proposal-class-properties', { loose: true }],
            [
              '@ctrip/babel-plugin-class-to-css',
              {
                rules: [
                  // 文本
                  { reg: '^toe($|_.*)', to: 'text-overflow:ellipsis' },
                  { reg: /^blc([0-9a-fA-F]{3,8})($|_.*)/, to: 'border-left-color:#$1' },
                ],
                imgUrl: '//images3.c-ctrip.com/creditcard/xcode-shop/image',
                units: { '/pages/two12/': 'rem' },
              },
            ],
          ],
        },
      }),

      splitVendorChunkPlugin(),

      {
        ...vitePluginImp({
          libList: [
            {
              libName: 'antd',
              style: (name) => {
                return `antd/dist/antd.css`
              },
            },
          ],
        }),
        apply: 'serve',
      },
      monacoEditorPlugin({
        languageWorkers: ['json'],
      }),

      {
        ...styleImport({
          resolves: [AntdResolve()],
        }),
        apply: 'build',
      },

      zipPlugin(),
    ],
    esbuild: {
      pure: ['console.log', 'debugger'],
      loader: 'tsx',
    },
    build: {
      // target: ['es2018'],
      // do not set it as the context-path (this app uses "static")
      // assetsDir: 'assets',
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
          // manualChunks: {
          //   react: reactVendorPackages,
          //   redux: reduxVendorPackages,
          //   ...renderChunks(dependencies),
          // },
        },
      },
    },

    css: {
      preprocessorOptions: {
        less: {
          // 支持内联 JavaScript
          javascriptEnabled: true,
        },
      },
      // devSourcemap: true,
    },
    server: {
      port: 3005, // 你需要定义的端口号
      // "preinstall": "npx only-allow pnpm",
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
      include: [...Object.keys(dependencies), ...antdDeps],
      // exclude: ['@antv/x6','@antv/x6-react-shape'],
    },
  }
}
// @babel/runtime-corejs3/core-js-stable/json/stringify
