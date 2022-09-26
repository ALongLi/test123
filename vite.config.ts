import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'
// import styleImport, { AntdResolve } from 'vite-plugin-style-import'
import zipPlugin from './plugin/zip'

// import basicSsl from '@vitejs/plugin-basic-ssl'

import vitePluginImp from 'vite-plugin-imp'

// import usePluginImport from 'vite-plugin-importer'

// import monacoEditorPlugin from 'vite-plugin-monaco-editor'
import { viteMockServe } from 'vite-plugin-mock'

const reactVendorPackages = ['react', 'react-dom', 'react-router-dom']
const reduxVendorPackages = ['@reduxjs/toolkit', 'react-redux']

 const target = 'http://nseconfig.backend.fat78.qa.nt.ctripcorp.com/'
//const target = 'http://nseconfig.backend.risk.ctripcorp.com/'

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
  return {
    resolve: {
      // alias: {
      //   '@': path.resolve(__dirname, './src'),
      // },
      alias: [
        {
          find: '@',
          replacement: path.resolve(path.resolve(__dirname), 'src'),
        },
        {
          find: '~antd',
          replacement: path.resolve(path.resolve(__dirname), 'node_modules/antd'),
        },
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
        // {
        //   find: /^@babel\/runtime-corejs3$/,
        //   replacement: path.resolve(path.resolve(__dirname), 'node_modules/core-js-pure/es'),
        // },
        // {
        //   find: /^@material-ui\/pickers$/,
        //   replacement: resolve(__dirname, "./node_modules/@material-ui/pickers/esm"),
        // }
        // {
        //   find: '@babel/runtime-corejs3/core-js-stable/json/stringify',
        //   replacement: 'SOME_PACKAGE_NAME/dist/xxx.es.js',
        // },
      ],
    },

    plugins: [
      // basicSsl(),
      react({
        babel: {
          plugins: [
            [
              '@babel/plugin-proposal-decorators',
              {
                legacy: true,
              },
            ],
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
            ['@babel/plugin-proposal-optional-chaining'], //解析 可选链式语法
          ],
        }
      }),
      // monacoEditorPlugin(),
      viteMockServe({
        // default
        mockPath: 'mock',
        localEnabled: command === 'serve',
      }),
      splitVendorChunkPlugin(),
      vitePluginImp({
        libList: [
          {
            libName: 'antd',
            style: (name) => `antd/es/${name}/style/index`,
          },
        ],
      }),
      // styleImport({
      //   resolves: [AntdResolve()],
      // }),
      zipPlugin(),
    ],
    esbuild: {
      pure: ['console.log', 'debugger'],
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
      devSourcemap: true,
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
      include: [
        'react-router-dom',
        'axios',
        'react-redux',
        'react',
        'react-dom',
        'redux-persist',
        'lodash-es',
        'spark-md5',
      ],
    },
  }
}
// @babel/runtime-corejs3/core-js-stable/json/stringify
