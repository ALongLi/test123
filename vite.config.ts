import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'
import monacoEditorPlugin from 'vite-plugin-monaco-editor'
import zipPlugin from './plugin/zip.mjs'

// import basicSsl from '@vitejs/plugin-basic-ssl'

export default ({ command, mode }: ConfigEnv): UserConfigExport => {
  return {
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

      splitVendorChunkPlugin(),

      monacoEditorPlugin({
        languageWorkers: ['editorWorkerService', 'json'],
      }),

      zipPlugin(),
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
            if (id.includes('node_modules/antd')) {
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
      // 简化依赖优化配置，只包含必要的第三方库
      include: [
        'antd/es/locale/zh_CN',
        'jquery',
        'jquery-mousewheel',
        'mousetrap'
      ],
      exclude: ['@antv/x6', '@antv/x6-react-shape'],
    },
  }
}

