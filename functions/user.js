const { CtripCas2: CtripCas } = require('tripcore').cas
import {mock_UserInfo} from '../mock/userinfo'
const cas = new CtripCas({
  detail: false,
})
const redirectUrl = '/'
const loginRedirectContent = 'Redirect To Login Page'

module.exports = async function (ctx) {
  const action = ctx.params.action
  if (action === 'logout') {
    await new Promise(() => cas.logout(ctx.req, ctx.res, redirectUrl))
  }
  if (action === 'login') {
    await new Promise((resolve) =>
      cas.login(
        ctx.req,
        ctx.res,
        (err) => {
          const ticket = ctx.request.query.ticket
          // 删除ticket并重定向到原来url
          if (!err && ticket) {
            ctx.res.writeHead(302, {
              'Content-Type': 'text/plain; charset=utf-8',
              Location: ctx.request.query.redirect || redirectUrl,
            })
            ctx.res.end()
          }
          resolve()
        },
        loginRedirectContent
      )
    )
  }
  if (action === 'info') {
    const casinfo = await new Promise((resolve) => {
      cas.client
        .validate(ctx.req)
        .then((casinfo) => {
          resolve(casinfo)
        })
        .catch(() => {
          resolve('null')
        })
    })
  }
}
