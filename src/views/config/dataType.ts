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
export enum RESULTCODE_TYPE {
  PASS = 'pass',
  REFUSE = 'refuse',
  REVIEW = 'review',
  AUTHENTIC = 'authentic',
}
export const actions = [
  { key: 'SEND_TRIPPAL', value: 'SEND_TRIPPAL', label: '发送飞书消息' },
  { key: 'SEND_QMQ', value: 'SEND_QMQ', label: '发送QMQ消息' },
  { key: 'SEND_EMAIL', value: 'SEND_EMAIL', label: '发送邮件' },
  { key: 'PUSH_ENGINE_LIST', value: 'PUSH_ENGINE_LIST', label: '推送引擎名单库' },
  { key: 'MERCHANT_DISPOSAL', value: 'MERCHANT_DISPOSAL', label: '商户综合处置服务' },
  { key: 'WIDE_TABLE', value: 'WIDE_TABLE', label: '推送实时宽表（推荐）' },
  { key: 'PUSH_VARIABLE', value: 'PUSH_VARIABLE', label: '推送实时变量' },
  { key: 'CREATE_WORKSHEET', value: 'CREATE_WORKSHEET', label: '创建工单' },
  { key: 'OFFLINE_AUTO_WORKSHEET', value: 'OFFLINE_AUTO_WORKSHEET', label: '自动定性且录黑服务' },
  { key: 'PROCESS_TIPS', value: 'PROCESS_TIPS', label: '处理提示' },
  { key: 'PUSH_GRAPH_CONFIG', value: 'PUSH_GRAPH_CONFIG', label: '推送图配置服务' },
  { key: 'ANTIBOT_BLOCK_UNBLOCK', value: 'ANTIBOT_BLOCK_UNBLOCK', label: '鲸盾封禁解封' },
  { key: 'TRIP_ACCOUNT_DISPOSAL', value: 'TRIP_ACCOUNT_DISPOSAL', label: 'Trip账号处置' },
]
// 好像没有被引用
export const actionsMap = {
  PUSH_ENGINE_LIST: '推送引擎名单库',
  SEND_QMQ: '发送QMQ消息',
  SEND_EMAIL: '发送邮件',
  SEND_TRIPPAL: '发送飞书消息',
}

// 决策操作下拉框的决策类型
export enum ACTIONS_TYPE {
  PUSH_ENGINE_LIST = 'PUSH_ENGINE_LIST',
  SEND_QMQ = 'SEND_QMQ',
  SEND_EMAIL = 'SEND_EMAIL',
  SEND_TRIPPAL = 'SEND_TRIPPAL',
  CREATE_WORKSHEET = 'CREATE_WORKSHEET',
  PUSH_VARIABLE = 'PUSH_VARIABLE',
  WIDE_TABLE = 'WIDE_TABLE', // 推送实时宽表
  MERCHANT_DISPOSAL = 'MERCHANT_DISPOSAL',
  OFFLINE_AUTO_WORKSHEET = 'OFFLINE_AUTO_WORKSHEET', // 自动定性且录黑
  PUSH_GRAPH_CONFIG = 'PUSH_GRAPH_CONFIG', // 推送图配置服务
  ANTIBOT_BLOCK_UNBLOCK = 'ANTIBOT_BLOCK_UNBLOCK', // 鲸盾封禁解封
  TRIP_ACCOUNT_DISPOSAL = 'TRIP_ACCOUNT_DISPOSAL', // Trip账号处置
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
  /** 子契约 */
  SUB_CONTRACT = 'SC',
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
