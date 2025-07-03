import { get, post } from '@/services/request'
function custom({ type, title, message, addInfo = {} }) {
  return post({
    url: 'clogging/clog',
    urlType: 'clogging',
    data: {
      type,
      title,
      message,
      addInfo: Object.assign({}, addInfo, { appid: '100040417' }),
    },
  })
}
const customClog = custom
export { custom }

export default customClog
