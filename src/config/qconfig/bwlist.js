//名单库配置
const bwList = {
  sourceList: [
    { label: '通用', value: '13' },
    { label: '人行变量', value: '1', key: 'sourceList_1' },
    { label: '征信数据', value: '2', key: 'sourceList_2' },
    { label: '接入点数据', value: '3', key: 'sourceList_3' },
    { label: 'DW', value: '4', key: 'sourceList_4' },
    { label: '运营', value: '9', key: 'sourceList_9' },
    { label: '机票名单库', value: '10', key: 'sourceList_10' },
    { label: ' OFFLINE支付名单库', value: '5', key: 'sourceList_5' },
    { label: 'COUNTER黑名单', value: '6', key: 'sourceList_6' },
    { label: 'OFFLINE业务名单库', value: '8', key: 'sourceList_8' },
    { label: '安全中心', value: '11', key: 'sourceList_11' },
  ],
  bwScenesQueryRule: ['bwlist_detail:edit','B00000201'], //名单查询人工录入按钮权限
  bwScenesDeleteRule: ['bw_scenes_query:delOp'], //名单查询禁用按钮权限
  bwScenesConfigEdit: ['list_library:edit','B00000196'], //名单库定义和服务场景配置编辑权限
  bwScenesConfigDisable: ['list_library:disable:enable','B00000196'], //名单库定义和服务场景配置启用禁用权限
}

export default bwList
