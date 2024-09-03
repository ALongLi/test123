/*
 * @Author: ziqian.wang
 * @Date: 2021/8/18
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { ConfirmView } from '@/components/index'
import { requestNSE as request } from '@/config/request'
import { CheckCircleTwoTone } from '@ant-design/icons'

export const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}

// 输入eventPoint条件为字符串，转为对象
export function getInitConditions(eventPoint) {
  if (!eventPoint || !eventPoint.clientRouteRule) {
    return {}
  } else {
    return {
      forwardCondition: convertStrToExpression(eventPoint.clientRouteRule.forwardCondition),
      forwardEventPoint: eventPoint.clientRouteRule.forwardEventPoint,
      discardCondition: convertStrToExpression(eventPoint.clientRouteRule.discardCondition),
      hashKeys: eventPoint.clientRouteRule.hashKeys,
    }
  }
}

export const onFinish = async (epNo, values, goto) => {
  ConfirmView({
    title: '确定保存接入点配置吗?',
    onOk: () => {
      onSave(epNo, values, goto)
    },
  })
}

const onSave = async (epNo, values, goto) => {
  let model = getClientRouteRuleModel(epNo, values)
  let res = await request({ url: 'ep/updateClientRouteRule', param: model, urlType: 'old' })
  ConfirmView({
    title: res.message,
    okText: '确定',
    cancelText: '返回',
    icon: <CheckCircleTwoTone twoToneColor="#52c41a" />,
    onOk: () => {
      // window.location.replace(`/basicconfig/eventpoint/eventpoint?epNo=${epNo}`)
      goto(`/basicconfig/eventpoint?epNo=${epNo}`)
    },
  })
}

function getClientRouteRuleModel(epNo, values) {
  return {
    epNo,
    forwardCondition: convertExpressionToStr(values.forwardCondition),
    forwardEventPoint: values.forwardEventPoint,
    discardCondition: convertExpressionToStr(values.discardCondition),
    hashKeys: values.hashKeys,
  }
}
