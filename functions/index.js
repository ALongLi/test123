const fs = require('fs')
const path = require('path')
const html = fs.readFileSync(path.resolve(__dirname, '../dist/index.html'), 'utf-8')

module.exports = async function (ctx) {
  console.log('ctx.path', ctx.path)
  if (
    /(\/[^\\.]*|\.html)$/.test(ctx.path) &&
    !ctx.path.endsWith('nse-script-help.html') &&
    !ctx.path.endsWith('fact-monitor-help.html')
  ) {
    const { assetsPath } = ctx.assets
    console.log({
      assetsPath: assetsPath,
    })
    ctx.type = 'html'
    // return html
    const reg = /<link rel="stylesheet" href="\/assets\/css\/antd-[a-z0-9.">]+/ //antd css 重新调整位置
    const antdLink = html.match(reg)?.[0]
    return (
      html
        .replace('SERVERLESS_INJECT_PUBLIC_PATH', `SERVERLESS_INJECT_PUBLIC_PATH = '${assetsPath}'`)
        // .replace(antdLink, '')
        .replace('// SITE_ENV', ` window.SITE_ENV  = '${ctx.env}'`)
        .replace(/\/assets\//g, `${assetsPath}assets/`)
    )
  }
  // if (ctx.path === '/' || ctx.path === '/index.html') {
  //   const { assetsPath } = ctx.assets
  //   ctx.type = 'html'
  //   ctx.status = 200
  //   return html
  //   // return html
  //   //   .replace('SERVERLESS_INJECT_PUBLIC_PATH', `SERVERLESS_INJECT_PUBLIC_PATH = '${assetsPath}'`)
  //   //   .replace(/\/static\//g, `${assetsPath}static/`)
  // }
}
