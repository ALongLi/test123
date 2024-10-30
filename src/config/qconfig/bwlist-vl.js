//名单库配置
const bwList = {
  sourceList: [
    { desc: '征信数据', value: '2', key: 'sourceList_2' },
  ],
  bwScenesQueryRule: ['bwlist_detail:edit','B00000201'], //名单查询人工录入按钮权限
  bwScenesDeleteRule: ['bw_scenes_query:delOp'], //名单查询禁用按钮权限
  bwScenesConfigEdit: ['list_library:edit','B00000194'], //名单库定义和服务场景配置编辑权限
  bwScenesConfigDisable: ['list_library:disable:enable','B00000196'], //名单库定义和服务场景配置启用禁用权限
}

export default bwList
