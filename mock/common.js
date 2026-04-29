const ok = (body) => ({ code: '0', message: '操作成功', body })

export default [
  { url: '/common/getEventPoints', method: 'get', response: () => ok([{ code: 'CP0001001', name: '支付适配' }, { code: 'CP0002001', name: '信用风险' }]) },
  { url: '/common/getSceneContractSelectList', method: 'get', response: () => ok({}) },
  { url: '/common/getEventPointRoleMap', method: 'get', response: () => ok({ bizRuleR: [], bizRuleW: [], riskEventR: [] }) },
  { url: '/common/contractDataType', method: 'get', response: () => ok([]) },
  { url: '/common/platForms', method: 'get', response: () => ok([]) },
  { url: '/qconfig', method: 'get', response: () => ok({}) },
  { url: '/history/canDirectSave', method: 'get', response: () => ok(true) },
]
