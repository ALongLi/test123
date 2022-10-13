import { PluginOption } from 'vite'
import fs from 'fs'
import path from 'path'
import JSZip from 'jszip'
import moment from 'moment';
export interface Options {
  fileName?: string
}
export default function zipPack(options?: Options): PluginOption {
  const defaultFileName=moment().format('YYYYMMDDhhmm');
  let fileName = options?.fileName || defaultFileName
  const output = path.resolve(__dirname, '../dist')
  fileName += '.zip'

  const makeZip = function () {
    const html = fs.readFileSync(path.resolve(output, './index.html'), 'utf-8')
    const reg = /<link rel="stylesheet" href="\/assets\/css\/antd-[a-z0-9.">]+/ //antd css 重新调整位置
    const antdLink = html.match(reg)?.[0]
    const replacedHtml = html
      .replace(antdLink as string, '')
      .replace('<!-- antd-ui-style -->', antdLink as string)
    fs.writeFileSync(path.resolve(output, './index.html'), replacedHtml)
    console.log('html', replacedHtml)
    const zip = new JSZip()
    const distPath = path.resolve(output)
    const readDir = function (zip: any, dirPath: string) {
      // 读取dist下的根文件目录
      const files = fs.readdirSync(dirPath)
      files.forEach((fileName) => {
        const fillPath = path.join(dirPath, './', fileName)
        const file = fs.statSync(fillPath)
        // 如果是文件夹的话需要递归遍历下面的子文件
        if (file.isDirectory()) {
          const dirZip = zip.folder(fileName)
          readDir(dirZip, fillPath)
        } else {
          // 读取每个文件为buffer存到zip中
          zip.file(fileName, fs.readFileSync(fillPath))
        }
      })
    }
    const removeExistedZip = () => {
      const dest = path.join(distPath, './' + fileName)
      if (fs.existsSync(dest)) {
        fs.unlinkSync(dest)
      }
    }
    const zipDir = function () {
      readDir(zip, distPath)
      zip
        .generateAsync({
          type: 'nodebuffer', // 压缩类型
          compression: 'DEFLATE', // 压缩算法
          compressionOptions: {
            // 压缩级别
            level: 9,
          },
        })
        .then((content) => {
          const dest = path.join(distPath, './' + fileName)
          removeExistedZip()
          // 把zip包写到硬盘中，这个content现在是一段buffer
          fs.writeFileSync(dest, content)
        })
    }
    removeExistedZip()
    zipDir()
  }
  return {
    name: 'vite-plugin-auto-zip',
    apply: 'build',
    closeBundle() {
      makeZip()
    },
  }
}
// export default function zipPack
