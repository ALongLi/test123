const fs = require('fs')
const path = require('path')
const html = fs.readFileSync(path.resolve(__dirname, '../dist/index.html'), 'utf-8')
const ff = require('tripcore').foundationFramework

// 获取 AppID，Env 等环境变量
// (async () => {
//     try {
//         console.log('AppID:', ff.getAppID());
//         console.log('Env:' await ff.getEnv());
//         console.log('IDC:', await ff.getIDC());
//         console.log('Host IP:', ff.getHostIP());

//         console.log('All serverProperties:', await ff.getServerProperties('*'));
//         console.log('All serverProperties:', await ff.getServerProperties('host_type'));

//         console.log('All configs(Region):', await ff.getConfig('*'));
//         console.log('CAT config(Region):', await ff.getConfig('cat.server.host'));
//     } catch (e) {
//         console.log('something wrong happened in ff:', e);
//     }
// })();

module.exports = async function (ctx) {
  const subEnv = await ff.getSubEnv()
  const env = await ff.getEnv()
  const AppID = ff.getAppID()

  const SITE_ENV = {
    subEnv,
    env,
    AppID,
  }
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
        .replace('// SITE_ENV', ` window.SITE_ENV  = ${JSON.stringify(SITE_ENV)}`)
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
