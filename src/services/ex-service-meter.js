import { request, getRequest } from '@/config/request'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { InfoView, ConfirmView, ModalView } from '@/components/index'

export const getMeterList = async (searchParams = {}) => {
   // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    let params = {
        url: 'configs/ex-service-meter/list',
        param: searchParams,
        loading:true
    }
    let res = await request(params)
   // Loading.hide()
    if (res.code != '0') {
        return []
    }
    return res.body
}