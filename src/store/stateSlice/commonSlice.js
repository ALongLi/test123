import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getUserInfo } from '@/services/user'
import { getContractDataType } from '@/services/cp-manager'
import {
  getEventPoint,
  getViConfigSelectList,
  getEventPointRoleMap,
  getWebSites,
} from '@/services/common'
import { getTreeData } from '@/services/feature-manage'
import { getDecisionCodeTreeData, getRuleCategoryTreeData } from '@/services/strategy-manage'
import { getNodeTypeSelectList } from '@/services/blood-line'
import { getAuthDomainKey } from '@/utils'
import { getCookie, setCookie } from '@ctrip/nfes-util'
import {
  getTenantGenerate,
  getTenantList,
  domainList,
  domainGenerate,
} from '@/services/tenant/tenAndUser'
import { getModelInputValueTreeDataMap } from '@/services/model-platform'
const authDomainKey = getAuthDomainKey() //取风险域的key名
export const exampleInitialState = {
  // 用户信息
  userInfo: {
    roles: [],
    bizRoles: [],
    authDomains: [],
  },
  //租户和风险域名相关值
  tenantDomain: {
    rsk_tenant_token: '',
    rsk_tenant_id: '',
    rsk_domain_token: '',
    rsk_domain_id: '',
  },
  // 枚举值
  enumList: {
    attributeCategorySelect: [], // 属性分类
    attributeDataTypeSelect: [], //属性类型
    attributeTypeSelect: [], // 数据来源
    riskDomainSelect: [], //风险类型（规则组）
    attributeValueSourceSelect: [], //取值来源
    eventPointSelect: [], //接入点列表
    // eventPointRead:{} , // 只读接入点列表
    // eventPointEdit:{},// 编辑/写入情况下接入点列表
    dataTypeSelect: [], // 数据类型列表
    //ruleGroupSelect: [], //规则团队
    contractDataType: [], // 契约管理数据类型
  },
  // 模型
  modelList: {
    modelInputValueMap: [],
    inputTypeMap: {},
  },
  // 特征
  featureList: {
    treeData: [], //特征分类树形数据
    levelOneList: [], // 特征分类一级
    levelTwoList: [], // 特征分类二级
    levelTwoListNew: [], // 特征分类二级
    featureEnum: [
      {
        value: 'STRING',
        // label: '字符型',
        label: 'STRING',
      },
      {
        value: 'LONG',
        // label: '整数型',
        label: 'LONG',
      },
      {
        value: 'DOUBLE',
        // label: '浮点型',
        label: 'DOUBLE',
      },
      {
        value: 'BOOLEAN',
        // label: '布尔型',
        label: 'BOOLEAN',
      },
    ],
  },
  // 规则分类
  ruleCategoryList: {
    treeData: [], //规则分类树形数据
    levelOneList: [], // 规则分类一级
    levelTwoList: [], // 规则分类二级
    levelTwoListNew: [], // 规则分类二级
  },
  // 决策码
  decisionCodeList: {
    treeData: [], //决策码树形数据
    levelOneList: [], //决策码一级
    levelTwoList: [], // 决策码二级
    levelTwoListNew: [], // 决策码二级
  },
  // 接入点
  eventPoint: {
    map: {},
    list: [],
  },
  // 通用的枚举类，如历史类型、规则类型、血缘节点类型等
  commonEnum: {
    nodeTypeSelect: [], // 血缘节点下拉框
  },
  //counter流量管理
  counter: {
    // counte统计精度
    counterTimeEnum: [
      {
        value: 'SECOND',
        label: '秒',
      },
      {
        value: 'MINUTE',
        label: '分钟',
      },
      {
        value: 'HOUR',
        label: '小时',
      },
      {
        value: 'DAY',
        label: '天',
      },
      {
        value: 'MONTH',
        label: '月',
      },
    ],
    // counte统计窗口-时间单位
    counterTimeEnum2: [
      {
        value: 'SECONDS',
        label: '秒',
      },
      {
        value: 'MINUTES',
        label: '分钟',
      },
      {
        value: 'HOURS',
        label: '小时',
      },
      {
        value: 'DAYS',
        label: '天',
      },
      {
        value: 'MONTH',
        label: '月',
      },
    ],
    // 统计方式
    counterTypeEnum: [
      {
        value: 'MAX',
        label: '最大值',
      },
      {
        value: 'MIN',
        label: '最小值',
      },
      {
        value: 'CNT',
        label: '次数',
      },
      {
        value: 'DIST_CNT',
        label: '去重次数',
      },
      {
        value: 'LIST',
        label: '清单',
      },
      {
        value: 'SUM',
        label: '求和',
      },
    ],
  },
}

//获取特征分类
export const getFeatureTreeData = createAsyncThunk('common/getFeatureTreeData', async () => {
  let featureList = {}
  const res = await getTreeData()
  if (res.code === '0') {
    let levelOneList = []
    let levelTwoList = []
    let levelTwoListNew = []
    res.body?.treeData?.forEach((items) => {
      levelOneList.push({
        label: items.title,
        value: items.value,
      })
      levelTwoList.push({
        title: items.title,
        value: items.value,
        children: items.children.map((item) => {
          return {
            value: item.value,
            title: item.title,
          }
        }),
      })
    })
    res.body?.newData?.forEach((items) => {
      levelTwoListNew.push({
        title: items.title,
        value: items.value,
        children: items.children.map((item) => {
          return {
            value: item.value,
            title: item.title,
          }
        }),
      })
    })
    featureList = {
      treeData: res.body?.treeData,
      levelOneList: levelOneList,
      levelTwoList: levelTwoList,
      levelTwoListNew,
    }
  }
  return featureList
})
// 获取模型输入参数下拉框
export const getModelInputValueTreeData = createAsyncThunk(
  'model/getModelInputValueTreeData',
  async () => {
    let modelList = {}
    const res = await getModelInputValueTreeDataMap()
    if (res.code === '0') {
      modelList = {
        modelInputValueMap: res.body,
      }
      try {
        let modelInputValueList = res?.body
        let inputTypeMap = {}
        modelInputValueList.forEach((typeArray) => {
          let type = typeArray?.key
          typeArray?.children.forEach((rule) => {
            inputTypeMap[rule?.value] = type
          })
        })
        modelList.inputTypeMap = inputTypeMap
      } catch (e) {
        console.log(e)
      }
    }
    return modelList
  }
)
// //获取决策码
export const getDecisionCode = createAsyncThunk('common/getDecisionCode', async () => {
  let decisionCodeList = {}
  const res = await getDecisionCodeTreeData() // 获取决策码管理的table数据
  if (res.code === '0') {
    let levelOneList = []
    let levelTwoList = []
    let levelTwoListNew = []
    res.body?.treeData?.forEach((items) => {
      levelOneList.push({
        label: items.title,
        value: items.value,
      })
      levelTwoList.push({
        title: items.title,
        value: items.value,
        children: items.children.map((item) => {
          return {
            value: item.value,
            title: item.title,
          }
        }),
      })
    })
    res.body?.newData?.forEach((items) => {
      levelTwoListNew.push({
        title: items.title,
        value: items.value,
        children: items.children.map((item) => {
          return {
            value: item.value,
            title: item.title,
          }
        }),
      })
    })
    decisionCodeList = {
      treeData: res.body?.treeData,
      levelOneList: levelOneList,
      levelTwoList: levelTwoList,
      levelTwoListNew,
    }
  }
  return decisionCodeList
})
// //获取规则分类
export const getRuleCategory = createAsyncThunk('common/getRuleCategory', async () => {
  let ruleCategoryList = {}
  const res = await getRuleCategoryTreeData()
  if (res.code === '0') {
    let levelOneList = []
    let levelTwoList = []
    let levelTwoListNew = []
    res.body?.treeData?.forEach((items) => {
      levelOneList.push({
        label: items.title,
        value: items.value,
      })
      levelTwoList.push({
        title: items.title,
        value: items.value,
        children: items.children.map((item) => {
          return {
            value: item.value,
            title: item.title,
          }
        }),
      })
    })
    res.body?.newData?.forEach((items) => {
      levelTwoListNew.push({
        title: items.title,
        value: items.value,
        children: items.children.map((item) => {
          return {
            value: item.value,
            title: item.title,
          }
        }),
      })
    })
    ruleCategoryList = {
      treeData: res.body?.treeData,
      levelOneList: levelOneList,
      levelTwoList: levelTwoList,
      levelTwoListNew,
    }
  }
  return ruleCategoryList
})
// 获取用户信息 rsk_tenant_token 存在租户获取，不存在则白户或者管理平台获取
export const getInfo = createAsyncThunk('common/getInfo', async (rsk_tenant_token) => {
  const userData = await getUserInfo(rsk_tenant_token)
  const { administrator, roles } = userData
  if (administrator) roles.push('administrator')
  return userData
})
export const tenantAndDomain = createAsyncThunk('user/tenant/list', async () => {
  let map = { tenantList: [] }
  const result = await getTenantList()
  if (result.code == '0' && result.body.length > 0) {
    try {
      map['tenantList'] = result.body
      const lastTent = map['tenantList'].filter((item) => {
        return item.lastLoginTenant == true
      })
      const tent = lastTent.length > 0 ? lastTent[0] : result.body[0] //上次切换过租户则依然用上次的，否则取数组中第一个
      const tenToken = await getTenantGenerate({ tenantId: tent.tenantId })
      //取风险域列表
      const domainlist = await domainList(
        {},
        { rsk_tenant_token: tenToken.body, rsk_tenant_id: tent.tenantId }
      )

      let domain, domainToken
      if (domainlist.body) {
        const authDomain = getCookie(authDomainKey)
        const workDomain = authDomain && JSON.parse(decodeURIComponent(authDomain)).code
        const lastDomain = domainlist.body.filter((item) => {
          return item.domainId == workDomain
        })
        domain = lastDomain.length > 0 ? lastDomain[0] : domainlist.body[0]
        domainToken = await domainGenerate(
          { domainId: domain.domainId },
          { rsk_tenant_token: tenToken.body, rsk_tenant_id: tent.tenantId }
        )
      }

      window.tenantAndDomain = {
        rsk_tenant_token: tenToken.body,
        rsk_tenant_id: tent.tenantId,
        rsk_domain_token: domainToken?.body,
        rsk_domain_id: domain?.domainId,
      }
      //把默认选中的风险域再塞到cookie中
      setCookie(
        authDomainKey,
        JSON.stringify({ code: domain?.domainId, title: domain?.domainName }),
        new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 7),
        '/',
        ''
      )
      return {
        rsk_tenant_token: tenToken.body,
        rsk_tenant_id: tent.tenantId,
        rsk_tenant_name: tent.tenantName,
        rsk_domain_token: domainToken?.body,
        rsk_domain_id: domain?.domainId,
        rsk_domain_name: domain?.domainName,
        tenantList: result.body,
        domainList: domainlist?.body,
      }
    } catch (e) {
      console.log('tenand---', e)
    }
  }
})

const waitTime = (time = 2000) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, time)
  })
}
// 获取枚举值和cp点
export const getEnumAndEP = createAsyncThunk('common/getEnumAndEP', async () => {
  let enumList = {},
    eventPoint = {
      list: [],
    },
    eventPointRead = {}, // CP只读列表
    eventPointWrite = {}, // CP写入列表
    eventPointRisk = {} // 事件查询CP列表
  const [{ body: valueEnumData }, cpNo, contractDataTypeRes, valueRoleMap] = await Promise.all([
    getViConfigSelectList(),
    getEventPoint(), // 获取接入点数据

    getContractDataType(),
    getEventPointRoleMap(),
  ])

  enumList = { ...valueEnumData }
  eventPointRead = valueRoleMap?.readMap
  eventPointWrite = valueRoleMap?.writeMap
  eventPointRisk = valueRoleMap?.riskMap
  if (contractDataTypeRes.code === '0') {
    Object.assign(enumList, {
      contractDataType: contractDataTypeRes.body,
    })
  }
  if (cpNo.list.length > 0) {
    eventPoint = { ...cpNo }
  }

  console.log('eventPoint接口返回的', eventPointRisk)
  // 模拟接口返回时间晚
  // await waitTime(5000)

  return { enumList, eventPoint, eventPointRead, eventPointWrite, eventPointRisk }
})
// 获取枚举值
export const setCommonEnum = createAsyncThunk('common/setCommonEnum', async () => {
  let commonEnum = {}
  const [nodeTypeData] = await Promise.all([getNodeTypeSelectList()])
  if (nodeTypeData.code === '0') {
    commonEnum = { nodeTypeSelect: nodeTypeData.body }
  }
  return commonEnum
})

// //获取决策码
export const getWebSiteList = createAsyncThunk('common/getWebSites', async () => {
  const { body } = await getWebSites() // 获取决策码管理的table数据

  return body || []
})
export const commonSlice = createSlice({
  name: 'common',
  initialState: {
    ...exampleInitialState,
    andOr: 'and',
    webSiteList: [],
  },
  reducers: {
    setInfo: (state, action) => {
      state.userInfo = action.payload
    },
    setTenant: (state, action) => {
      state.tenantAndDomain = action.payload
    },
    setAndOr: (state, action) => {
      state.andOr = action.payload
    },
    setEnumList: (state, action) => {
      state.enumList = action.payload
    },
    setEventPoint: (state, action) => {
      state.eventPoint = action.payload
    },
    setEnumAndEP: (state, action) => {
      state.eventPoint = action.payload.eventPoint
      state.enumList = action.payload.enumList
    },
    setAttr: (state, action) => {
      state.enumList = {
        ...state.enumList,
        attributeCategorySelect: [...state.enumList.attributeCategorySelect, action.payload],
      }
    },
  },
  extraReducers: {
    [getFeatureTreeData.fulfilled]: (state, action) => {
      state.featureList = {
        ...state.featureList,
        ...action.payload,
      }
    },
    [getModelInputValueTreeData.fulfilled]: (state, action) => {
      state.modelList = action.payload
    },
    [getDecisionCode.fulfilled]: (state, action) => {
      state.decisionCodeList = action.payload
    },
    [getRuleCategory.fulfilled]: (state, action) => {
      state.ruleCategoryList = action.payload
    },
    [getWebSiteList.fulfilled]: (state, action) => {
      state.webSiteList = action.payload
    },
    [getInfo.fulfilled]: (state, action) => {
      state.userInfo = action.payload
    },
    [tenantAndDomain.fulfilled]: (state, action) => {
      state.tenantDomain = action.payload
    },
    [getEnumAndEP.fulfilled]: (state, action) => {
      state.eventPoint = action.payload.eventPoint
      state.enumList = action.payload.enumList
      state.eventPointRead = action.payload.eventPointRead
      state.eventPointWrite = action.payload.eventPointWrite
      state.eventPointRisk = action.payload.eventPointRisk
    },
  },
})
export const { setTenant, setInfo, setEnumList, setEventPoint, setEnumAndEP, setAttr, setAndOr } =
  commonSlice.actions

export default commonSlice.reducer
