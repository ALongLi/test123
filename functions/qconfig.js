/*
 * @Author: binbinyu
 * @Date: 2025-07-17 17:13:27
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-07-31 10:34:23
 * @FilePath: \cloudweb\functions\qconfig.js
 * @Description: 
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved. 
 */
const qconfig = require('tripcore').qconfig
const ff = require('tripcore').foundationFramework

const handler = async (ctx) => {
  const currentAppID = ff.getAppID()
  const { appID = currentAppID, fileName = 'domain', fileType = 'json' } = ctx.request.query
  const subEnv = await ff.getSubEnv()
  const env = await ff.getEnv()

  const configFileName = appID + ':' + fileName + '.' + fileType
  console.log('QConfig configFileName:', configFileName)
  let _qconfig = qconfig.getConfig(configFileName)
  console.log('QConfig :', _qconfig)
  if (_qconfig) {
    try {
      let qconfigData = await _qconfig.get()
      console.log('QConfig Datas:', qconfigData)
      // for (let key in qconfigData) {
      //   if (subEnv && env == 'fws') {
      //     qconfigData[key] = qconfigData[key].replace(
      //       '.fws.',
      //       '.' + subEnv.toLocaleLowerCase() + '.'
      //     )
      //   }
      //   console.log(key)
      // }
      return {
        isBase64Encoded: false,
        statusCode: 200,
        // body: {
        code: 0,
        message: '操作成功',
        data: qconfigData,
        // },
        headers: {
          'content-type': 'application/json',
        },
      }
    } catch (error) {
      console.log('QConfig Error:', error)
      return {
        isBase64Encoded: false,
        statusCode: 200,
        // body: {
        code: 1,
        message: '获取qconfig数据失败',
        data: {},
        // },
        headers: {
          'content-type': 'application/json',
        },
      }
    }
  }
}

module.exports = handler
