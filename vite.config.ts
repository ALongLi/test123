import { ConfigEnv, UserConfigExport, splitVendorChunkPlugin } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'
import fs from 'fs'
import monacoEditorPlugin from 'vite-plugin-monaco-editor'
import styleImport, { AntdResolve } from 'vite-plugin-style-import' // 由于 vite 本身已按需导入了组件库，因此仅样式不是按需导入的，因此只需按需导入样式即可。
import zipPlugin from './plugin/zip.mjs'

// import basicSsl from '@vitejs/plugin-basic-ssl'

import vitePluginImp from 'vite-plugin-imp' // 按需引入

// import { dependencies } from './package.json'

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

export default ({ command, mode }: ConfigEnv): UserConfigExport => {
  // const isBuild = command === 'build'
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
        languageWorkers: ['editorWorkerService', 'json'],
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
          manualChunks(id,{ getModuleInfo }) {
            if (id.includes('node_modules/antd') && id.includes('style')) {
              return 'antd'
            }
            if (id.includes('node_modules/@ant-design')) {
              return '@ant-design'
            }
            if (id.includes('node_modules/lodash')) {
              return 'lodash'
            }
            if (id.includes('node_modules/@reduxjs')) {
              return '@reduxjs'
            }
            if (id.includes('node_modules/@wangeditor/editor')) {
              return '@wangeditor/editor'
            }
            if (id.includes('node_modules/@wangeditor/editor-for-react')) {
              return '@wangeditor/editor-for-react'
            }
            if (id.includes('node_modules/react-router-dom')) {
              return 'react-router-dom'
            }
            if (id.includes('node_modules/react-dom')) {
              return 'react-dom'
            }

            if (id.includes('node_modules/moment')) {
              return 'moment'
            }
            if (id.includes('node_modules/@antv/x6')) {
              return 'antv/x6'
            }
            if (id.includes('node_modules/@antv/g2')) {
              return 'antv/g2'
            }
            if (id.includes('node_modules/@antv/g6-core')) {
              return '@antv/g6-core'
            }
            if (id.includes('node_modules/@antv/g6-element')) {
              return '@antv/g6-element'
            }
            if (id.includes('node_modules/@antv/g6-plugin')) {
              return '@antv/g6-plugin'
            }

            if (id.includes('node_modules/echarts')) {
              return 'echarts'
            }
            if (id.includes('node_modules/zrender')) {
              return 'zrender'
            }
            if (id.includes('node_modules/xlsx')) {
              return 'xlsx'
            }




            if (id.includes('node_modules/monaco-editor/esm/vs/')) {

              if (id.includes('basic-languages')) {
                return 'monaco-editor/basic-languages'
              }
              if (id.includes('language')) {
                return 'monaco-editor/language'
              }
              if (id.includes('base')) {
                return 'monaco-editor/base'
              }
              if (id.includes('platform')) {
                return 'monaco-editor/platform'
              }
              
              if (id.includes('editor')) {
                // if (id.includes('contrib')) {
                //   return 'monaco-editor/editor/contrib'
                // }

                // if (id.includes('base/browser')) {
                //   return 'monaco-editor/editor/base/browser'
                // }
                // if (id.includes('browser')) {
                //   return 'monaco-editor/editor/browser'
                // }
                // if (id.includes('base/common')) {
                //   return 'monaco-editor/editor/base/common'
                // }
                // if (id.includes('common')) {
                //   return 'monaco-editor/editor/common'
                // }

                return 'monaco-editor/editor'
              }
              return 'monaco-editor'
            }
            // 超过 200KB 的模块单独拆分
            const moduleInfo = getModuleInfo(id)
            const size = moduleInfo.code.lengths
            console.log('size---', size)
            if (size > 800 * 1024) {
              return `big-module-${path.basename(id, path.extname(id))}`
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
      include: [...antdDeps, 'jquery', 'jquery-mousewheel', 'mousetrap'],
      exclude: ['@antv/x6', '@antv/x6-react-shape'],
    },
  }
}
