const qconfig = require('tripcore').qconfig

const handler = async (ctx) => {
  const { appID = '100040417', fileName = 'domain', fileType = 'json' } = ctx.request.query

  const configFileName = appID + ':' + fileName + '.' + fileType
  console.log('QConfig configFileName:', configFileName)
  let _qconfig = qconfig.getConfig(configFileName)
  console.log('QConfig :', _qconfig)
  if (_qconfig) {
    try {
      let qconfigData = await _qconfig.get()
      console.log('QConfig Datas:', qconfigData)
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
