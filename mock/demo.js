const qconfig = require('tripcore').qconfig

const config = qconfig.getConfig('100057650:domain.json')
config.get().then((result) => {
  console.log(result)
})
