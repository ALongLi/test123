const fs = require('fs')
const path = require('path')
const html = fs.readFileSync(path.resolve(__dirname, '../dist/index.html'), 'utf-8')
const { foundationFramework: ff, qconfig } = require('tripcore')
const util = require('@ctrip/nfes-util')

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
  const configFileName = AppID + ':domain.json'

  let DOMAIN_MAP_DATA = {}
  try {
    const _qconfig = qconfig.getConfig(configFileName)

    DOMAIN_MAP_DATA = await _qconfig.get()
    console.log('QConfig Datas:', DOMAIN_MAP_DATA)
    for (const key in DOMAIN_MAP_DATA) {
      if (subEnv && env == 'fws') {
        DOMAIN_MAP_DATA[key] = DOMAIN_MAP_DATA[key].replace(
          '.fws.',
          '.' + subEnv.toLocaleLowerCase() + '.'
        )
      }
      console.log(key)
    }
  } catch (error) {
    console.log('QConfig Error:', error)
  }
  const customEnv = util.querystring('customEnv', ctx.req.url)
  const SITE_ENV = {
    subEnv,
    env,
    AppID,
    customEnv
  }
  console.log('ctx.path', ctx.path)
  if (
    /(\/[^\\.]*|\.html)$/.test(ctx.path) &&
    !ctx.path.endsWith('nse-script-help.html') &&
    !ctx.path.endsWith('fact-monitor-help.html')
  ) {
    const { assetsPath } = ctx.assets
    // 去掉尾部斜杠再参与替换，避免 assetsPath 自带尾部 / 时出现双斜杠
    const base = (assetsPath || '').replace(/\/+$/, '')
    console.log({
      assetsPath: assetsPath,
    })
    ctx.type = 'html'
    // return html
    return (
      html
        .replace('SERVERLESS_INJECT_PUBLIC_PATH', `SERVERLESS_INJECT_PUBLIC_PATH = '${base}/'`)
        .replace(/\/__dynamic_base__\//g, `${base}/`)
        // .replace(antdLink, '')
        .replace('// SITE_ENV', ` window.SITE_ENV  = ${JSON.stringify(SITE_ENV)}`)
        .replace(
          '// DOMAIN_MAP',
          ` window.DOMAIN_MAP  = ${JSON.stringify(DOMAIN_MAP_DATA, null, 2)}`
        )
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
