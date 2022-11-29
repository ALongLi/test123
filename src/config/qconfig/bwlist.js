//名单库配置
const  bwList = {
    sourceList: [
      // { desc: '人行变量', value: '1', key: 'sourceList_1' },
      { desc: '征信数据', value: '2', key: 'sourceList_2' },
      // { desc: '接入点数据', value: '3', key: 'sourceList_3' },
      // { desc: 'DW', value: '4', key: 'sourceList_4' },
      // { desc: '运营', value: '9', key: 'sourceList_9' },
      // { desc: '机票名单库', value: '10', key: 'sourceList_10' },
      // { desc: ' OFFLINE支付名单库', value: '5', key: 'sourceList_5' },
      // { desc: 'COUNTER黑名单', value: '6', key: 'sourceList_6' },
      // { desc: 'OFFLINE业务名单库', value: '8', key: 'sourceList_8' },
      // { desc: '安全中心', value: '11', key: 'sourceList_11' },
      // { desc: 'MAXX变量库', value: '12', key: 'sourceList_12' },
    ],
    bwScenesQueryRule: ['bwlist_detail:edit'], //名单查询人工录入按钮权限
    bwScenesDeleteRule: ['bw_scenes_query:delOp'], //名单查询禁用按钮权限
    bwScenesConfigEdit: ['list_library:edit'], //名单库定义和服务场景配置编辑权限
    bwScenesConfigDisable: ['list_library:disable:enable'], //名单库定义和服务场景配置启用禁用权限
  }
  
export default bwList
