import { getNodeTypeSelectList } from '@/services/blood-line'
import {
  getEventPoint,
  getEventPointRoleMap,
  getViConfigSelectList,
  siteCorps,
  webSiteTrans,
} from '@/services/common'
import { getContractDataType } from '@/services/cp-manager'
import { getTreeData } from '@/services/feature-manage'
import { getModelInputValueTreeDataMap } from '@/services/model-platform'
import { getDecisionCodeTreeData, getRuleCategoryTreeData } from '@/services/strategy-manage'
import { getUserInfo } from '@/services/user'
import * as clogging from '@/utils/clogging'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const exampleInitialState = {
  // 用户信息
  userInfo: {
    roles: [],
    bizRoles: [],
    authDomains: [],
  },
  webSite: { map: {}, list: [] }, //站点，数据格式：[{label:"1",value:"sg-新加坡"}]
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
        clogging.custom({
          type: 'error',
          title: '获取模型输入参数下拉框失败',
          message: e.message,
        })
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
  const tag = '[getInfo]'
  console.log(tag, 'start', {
    hasToken: !!rsk_tenant_token,
    tenantId: window.tenantAndDomain?.rsk_tenant_id,
    SITE_ENV: window.SITE_ENV,
  })
  let userData = {}
  try {
    userData = (await getUserInfo(rsk_tenant_token)) || {}
    console.log(tag, 'after getUserInfo', {
      account: userData?.account,
      userName: userData?.userName,
      rolesLen: userData?.roles?.length,
    })
  } catch (e) {
    console.error(tag, 'getUserInfo throw', e)
    throw e
  }

  const {
    rsk_tenant_token: rsk_token,
    rsk_tenant_id,
    rsk_domain_token,
    rsk_domain_id,
  } = window.tenantAndDomain || {}

  try {
    console.log(tag, 'enableRskChatbot before', {
      typeofFn: typeof enableRskChatbot,
      hasSITE_ENV: !!window.SITE_ENV,
      env: window.SITE_ENV?.env,
    })
    enableRskChatbot({
      title: '决策引擎智能小助手',
      // baseUrl: 'http://localhost.nse.qa.nt.ctripcorp.com:5175',
      isDev: window.SITE_ENV?.env != 'pro',
      headers: {
        rsk_system_id: 'nse',
        rsk_tenant_token: rsk_token,
        rsk_tenant_id,
        rsk_domain_token,
        rsk_domain_id,
      },
    })
    console.log(tag, 'enableRskChatbot after(sync ok)')
  } catch (e) {
    console.error(tag, 'enableRskChatbot throw', e)
    clogging.custom({
      type: 'error',
      title: 'enableRskChatbot失败',
      message: e?.message || String(e),
    })
  }
  console.log(tag, 'return userData', {
    account: userData?.account,
    userName: userData?.userName,
  })
  return userData
})
// 获取站点信息
export const getWebSite = createAsyncThunk('common/webSite', async () => {
  const site = await siteCorps()
  let map = {},
    list = []
  if (site.code == '0') {
    const newdata = site.body.forEach((item) => {
      list.push({ label: webSiteTrans[item.name] || item.name, value: item.name, code: item.code })
      map[item.name] = webSiteTrans[item.name] || item.name
    })
  }
  return {
    map,
    list,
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
  eventPoint['code'] = '0' //加个标识，说明接口已返回结果了，这个字段在layout里renderContent函数用到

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

export const commonSlice = createSlice({
  name: 'common',
  initialState: {
    ...exampleInitialState,
    andOr: 'and',
    webSite: {
      list: [],
      map: {},
    },
  },
  reducers: {
    setInfo: (state, action) => {
      state.userInfo = action.payload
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
    [getInfo.fulfilled]: (state, action) => {
      console.log('[getInfo.fulfilled]', {
        hasPayload: !!action.payload,
        account: action.payload?.account,
        userName: action.payload?.userName,
      })
      if (action.payload) {
        state.userInfo = action.payload
      } else {
        console.warn('[getInfo.fulfilled] empty payload, skip write userInfo')
      }
    },
    [getInfo.rejected]: (state, action) => {
      console.error('[getInfo.rejected]', action?.error?.message || action?.error, action)
    },
    [getEnumAndEP.fulfilled]: (state, action) => {
      console.log('[getEnumAndEP.fulfilled]', {
        eventPointCode: action.payload?.eventPoint?.code,
        epListLen: action.payload?.eventPoint?.list?.length,
      })
      state.eventPoint = action.payload.eventPoint
      state.enumList = action.payload.enumList
      state.eventPointRead = action.payload.eventPointRead
      state.eventPointWrite = action.payload.eventPointWrite
      state.eventPointRisk = action.payload.eventPointRisk
    },
    [getEnumAndEP.rejected]: (state, action) => {
      console.error('[getEnumAndEP.rejected]', action?.error?.message || action?.error, action)
    },
    [getWebSite.fulfilled]: (state, action) => {
      state.webSite = action.payload
    },
  },
})
export const { setInfo, setEnumList, setEventPoint, setEnumAndEP, setAttr, setAndOr } =
  commonSlice.actions

export default commonSlice.reducer
