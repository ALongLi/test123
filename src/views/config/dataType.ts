export const dataTypeMap = { STRING: 'STRING', LONG: 'LONG', DOUBLE: 'DOUBLE', BOOLEAN: 'BOOLEAN' }
export const resultCode = [
  {
    label: '通过',
    value: 'pass',
  },
  {
    label: '拒绝',

    value: 'refuse',
  },
  {
    label: '事中审核',
    value: 'review',
  },
  {
    label: '核身',
    value: 'authentic',
  },
]
export const cloudOrigin = [
  {
    label: '海外',
    value: 'SIN',
  },
  {
    label: '国内',
    value: 'CHN',
  },
]

export enum RESULTCODE_TYPE {
  PASS = 'pass',
  REFUSE = 'refuse',
  REVIEW = 'review',
  AUTHENTIC = 'authentic',
}
export const actions = [
  { key: 'SEND_QMQ', value: 'SEND_QMQ', label: '发送QMQ消息' },
  { key: 'SEND_EMAIL', value: 'SEND_EMAIL', label: '发送邮件' },
  { key: 'PUSH_ENGINE_LIST', value: 'PUSH_ENGINE_LIST', label: '推送引擎名单库' },
  // { key: 'CREATE_WORKER_ORDER', value: 'CREATE_WORKER_ORDER', label: '创建工单' }
]
export const actionsMap = {
  PUSH_ENGINE_LIST: '推送引擎名单库',
  SEND_QMQ: '发送QMQ消息',
  SEND_EMAIL: '发送邮件',
}

export enum ACTIONS_TYPE {
  PUSH_ENGINE_LIST = 'PUSH_ENGINE_LIST',
  SEND_QMQ = 'SEND_QMQ',
  SEND_EMAIL = 'SEND_EMAIL',
  CREATE_WORKER_ORDER = 'CREATE_WORKER_ORDER',
}
export enum NODE_NAME_TYPE {
  // 开始
  START = 'ST',
  // 路由
  ROUTE = 'RO',
  ROUTE_DEFAULT = 'RT',
  /** 决策流 */
  DECISION_FLOW = 'DF',
  /** 识别集 */
  RECOGNITION_SET = 'IS', //IDENTIFICATION_SET
  /** 决策树 */
  DECISION_TREE = 'DT',
  /** 规则集 */
  RULE_SET = 'RL',
  /** 决策指标 */
  DECISION_METRICS = 'DI', //决策指标后端叫DECISION_INDICATOR
  /** 赋值 */
  ASSIGN = 'AS',
  /** 决策 */
  DECISION = 'DE',
}

export const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}
export const layout2 = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 10,
  },
}
export const customLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 21,
  },
}
export const layoutLong = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}

export enum FlowNodeType{
  SELECTOR = 'FLOW_SELECTOR',  //选择器
  MASTER_DECISION='MASTER_DECISION_FLOW',  //主决策流
  IDENTIFICATION_TREE = 'IDENTIFICATION_TREE', //识别子流
  DECISION_TREE = 'DECISION_TREE'   //决策子流
}