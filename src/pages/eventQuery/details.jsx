import { withNavigation } from '@/components/BasePage'
import React, { useState, useEffect } from 'react'
import { view } from '@/services/event-query'
import { getQConfig } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
import {
  Card,
  Table,
  Tabs,
  Button,
  Tag,
  Switch,
  Typography,
  message,
  Radio,
  Input,
  Tree,
  Empty,
} from 'antd'
import { RightOutlined, LeftOutlined } from '@ant-design/icons'
const { Paragraph } = Typography
import EventPath from './components/EventPath'
import RuleDetail from './components/RuleDetail'
import SynclogDetails from './components/RunlogDetails/sync'
import AsynclogDetails from './components/RunlogDetails/async'
import { isCanOption } from '@/utils/member'
import { platformEnum, platform, getFatEnv } from '@/utils'
import ReactJson from 'react-json-view'
import { getDetailByEpNo } from '@/services/event-query'
import { resultCode } from '@/components/flow/config'
// const { TabPane } = Tabs
import { getDetailLink } from '@/utils/common'
import CollapseText from '../publish/report/components/CollapseText'
import './index.scss'
import './details.ctc.css'
import EventSplit from './components/EventSplit'
import * as clogging from '@/utils/clogging'
import ChatContent from './components/AI-chat/index'
import { useSelector } from 'react-redux'
export const frontSiteType=()=>{
  const hostname=location.hostname.split('.')
  return hostname[0]
}
export const frontSite=frontSiteType()
export default withNavigation(({ query, roles, tenantDomain }) => {
  const { rsk_tenant_id } = tenantDomain
  function callback(key) {
    setTabKey(key)
  }


  // risklabel默认actionKey设置为7
  const { eventId, actionKey = rsk_tenant_id === 'risklabel' ? '7' : '1' } = query || {}

  const oldLink = `http://configs.infosec.ctripcorp.com/event/${eventId}`

  const [tabKey, setTabKey] = useState(actionKey)
  const [details, setDetails] = useState({})
  const [evenType, setEvenType] = useState('')
  const [propertyList, setPropertyList] = useState([])
  const [mergeCell, setMergeCell] = useState({})
  const [decisionResult, setDecisionResult] = useState(resultCode || [])
  const [showChat, setShowChat] = useState(false)

  //属性列表切换
  const [switchVal, setSwitchVal] = useState({
    onlyDefault: false, //只看默认值
    isEmpty: true, //不看控制
    isDefault: true, //不看默认值
  })

  // 特征列表相关
  const [featureList, setFeatureList] = useState({
    sync: [],
    async: [],
    all: [],
  })
  const [switchFeatureVal, setSwitchFeatureVal] = useState({
    sync: { isEmpty: true, isDefault: true, onlyDefault: false },
    async: { isEmpty: true, isDefault: true, onlyDefault: false },
    all: { isEmpty: true, isDefault: true, onlyDefault: false },
  })
  const [featureTypeShow, setFeatureTypeShow] = useState('all') //默认展示正式
  const [featureMatchText, setFeatureMatchText] = useState('') //特征名称匹配文本
  const [featureTreeSelected, setFeatureTreeSelected] = useState({
    //记录特征tree选中
    sync: [],
    async: [],
    all: [],
  })
  const [featureTreeCollapsed, setFeatureTreeCollapsed] = useState({
    //记录特征tree展开/收缩
    sync: false,
    async: false,
    all: false,
  })
  const [attributeCollapsed, setAttributeCollapsed] = useState({
    //记录属性tree展开/收缩
    all: false,
  })
  const [attributeTreeSelected, setAttributeTreeSelected] = useState({
    //记录属性tree选中
    all: [],
  })

  //日志大文件上限
  const [logContentCollapseLimit, setLogContentCollapseLimit] = useState()
  const userInfo = useSelector((state) => state.common?.userInfo)

  useAsyncEffect(async () => {
    // qconfig请求日志折叠的上限
    const { code: limitCode, data: limitData } = await getQConfig('logLimit')
    setLogContentCollapseLimit(Number(limitData['up-limit']) || 0.03)

    const { eventId } = query || {}
    let details = {}
    // const eventId ="b9493e74-d817-4b3f-ade0-7a55fd201db4"
    const { body } = await view(eventId)
    body.riskFact.finalResult = JSON.stringify(body?.riskFact?.finalResult)
    body.riskFact.finalResultGroupByScene = JSON.stringify(body?.riskFact?.finalResultGroupByScene)
    body.riskFact.finalResult4Async = JSON.stringify(body?.riskFact?.finalResult4Async)
    body.riskFact.finalResultGroupByScene4Async = JSON.stringify(
      body?.riskFact?.finalResultGroupByScene4Async
    )
    body.decisionFlowIndicators = body?.decisionFlowIndicators?.sort(
      (a, b) => b.indicators.length - a.indicators.length
    )
    details = body
    const { nse_switch_async_request, syncEngineByPass } = details.riskFact.ext
    const { eventPoint = '' } = details?.riskFact || {}
    const res = await getDetailByEpNo(eventPoint)
    if (res.code == '0') {
      console.log(res?.body?.descriptions)
      const decisionList = res?.body?.descriptions.map((item) => ({
        value: item.code,
        label: item.name,
      }))
      setDecisionResult(decisionList)
    }
    if (nse_switch_async_request) {
      // 场景迁移
      setEvenType('(场景迁移)')
    } else if (syncEngineByPass) {
      // 旁路
      setEvenType('(旁路)')
    } else {
      // 正式
      setEvenType('(正式)')
    }
    const { propertyList, featureMap } = details
    let filteredPropertyList
    if (platformEnum.NSE == platform && rsk_tenant_id == 'finance') {
      const transPropertyList = details?.propertyList
        ?.map((item) => ({
          ...item,
          categoryName: item.multiLevelCategoryName,
        }))
        ?.sort((a, b) => a.categoryName?.localeCompare(b.categoryName))
      setDetails({ ...details, propertyList: transPropertyList })
      filteredPropertyList = transPropertyList.filter(
        (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
      )
      setPropertyList(filteredPropertyList)
    } else {
      setDetails(details)
      // 初始的属性列表--默认不看空值、且不看默认值
      filteredPropertyList = propertyList.filter(
        (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
      )
      setPropertyList(filteredPropertyList)
    }
    //初始特征列表--默认不看空值、且不看默认值
    const newFeatureSync = (featureMap?.[0] || []).filter(
      (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
    )
    const newFeatureAsync = (featureMap?.[1] || []).filter(
      (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
    )
    const newFeatureAll = (featureMap?.[2] || []).filter(
      (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
    )
    let filteredFeatureList = {
      sync: newFeatureSync,
      async: newFeatureAsync,
      all: newFeatureAll,
    }
    // let allFeatureCategory = { 'sync': [], 'async': [] } //树的所有项
    // Object.keys(filteredFeatureList).map(type => {
    //   for (const item of filteredFeatureList[type]) {
    //     allFeatureCategory[type].push(item?.categoryName)
    //     const dashIndex = item?.categoryName.indexOf('-')
    //     const domainPart = dashIndex > -1 ? item?.categoryName.slice(dashIndex + 1) : item?.categoryName
    //   }
    // })

    //初始特征列表-如果存在当前风险域，数据过滤掉非当前风险域的
    setFeatureList(filteredFeatureList)
    const celldata = cellMergeOpt(filteredPropertyList, filteredFeatureList, 'all')
    setMergeCell({ ...celldata })

    if (actionKey != '1') {
      //如果跳过来是其它选项卡，手动触发下切换事件
      callback(actionKey)
    }
  }, [])

  const genRequestInfo = () => {
    const riskFact = details.riskFact || {}
    const data = {
      eventPoint: riskFact.eventPoint,
      eventId: riskFact.eventId,
      appId: riskFact.appId,
      eventBody: riskFact.eventBody,
      ext: riskFact.ext,
      requestTime: riskFact.requestTime,
      requestReceive: riskFact.requestReceive,
    }

    return data
  }

  //合并单元格用的函数
  const cellMergeOpt = (propertyArr, featureArr, type) => {
    function propOpt() {
      let property = {}
      propertyArr?.forEach((item, index) => {
        if (!property[item.categoryName]) {
          property[item.categoryName] = {
            index,
            length: propertyArr.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      return property
    }
    function featureOpt() {
      let sync = {},
        async = {},
        all = {}
      featureArr.sync.forEach((item, index) => {
        if (!sync[item.categoryName]) {
          sync[item.categoryName] = {
            index,
            length: featureArr.sync.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      featureArr.async.forEach((item, index) => {
        if (!async[item.categoryName]) {
          async[item.categoryName] = {
            index,
            length: featureArr.async.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      featureArr.all.forEach((item, index) => {
        if (!all[item.categoryName]) {
          all[item.categoryName] = {
            index,
            length: featureArr.all.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      return { sync, async, all }
    }
    if (type == 'all') {
      const prop = propOpt()
      const { sync, async, all } = featureOpt()
      return {
        ...mergeCell,
        property: prop,
        sync,
        async,
        all,
      }
    } else if (type == 'property') {
      const prop = propOpt()
      return {
        ...mergeCell,
        property: prop,
      }
    } else if (type == 'feature') {
      const { sync, async, all } = featureOpt()
      return {
        ...mergeCell,
        sync,
        async,
        all,
      }
    }
  }
  const genRequestAndProp = () => {
    const { riskFact = {} } = details
    const data = {
      eventPoint: riskFact.eventPoint,
      eventId: riskFact.eventId,
      appId: riskFact.appId,
      eventBody: riskFact.eventBody,
      ext: riskFact.ext,
      requestTime: riskFact.requestTime,
      requestReceive: riskFact.requestReceive,
      properties: riskFact.properties,
    }

    return data
  }
  const isEmptyChange = (checked) => {
    const selectedCategory = attributeTreeSelected.all[0] || ''

    const data =
      details.propertyList?.filter((item) => {
        // 分类路径过滤
        const categoryMatch =
          selectedCategory === '' || item.categoryName.startsWith(selectedCategory)

        const value = item.value + ''
        let valueCondition = true

        if (checked) {
          if (switchVal['isDefault']) {
            valueCondition = value != '' && value != 'null' && item.isDefaultValue == false
          } else if (switchVal['onlyDefault']) {
            valueCondition = value != '' && value != 'null' && item.isDefaultValue == true
          } else {
            valueCondition = value != '' && value != 'null'
          }
        } else {
          if (switchVal['onlyDefault']) {
            valueCondition = item.isDefaultValue == true
          } else if (switchVal['isDefault']) {
            valueCondition = item.isDefaultValue == false
          } else {
            valueCondition = true
          }
        }

        return categoryMatch && valueCondition
      }) || []

    setPropertyList(data)
    const celldata = cellMergeOpt(data, '', 'property')
    setMergeCell({ ...celldata })
    setSwitchVal({ ...switchVal, isEmpty: checked })
  }

  // 属性列表不看默认值切换方法（整合分类路径过滤）
  const isDefaultChange = (checked, isOnlyDefalut) => {
    const selectedCategory = attributeTreeSelected.all[0] || ''

    const data = details.propertyList?.filter((item) => {
      // 分类路径过滤
      const categoryMatch =
        selectedCategory === '' || item.categoryName.startsWith(selectedCategory)

      const value = item.value + ''
      let valueCondition = true

      if (checked) {
        if (isOnlyDefalut === 'onlyDefault') {
          if (switchVal['isEmpty']) {
            valueCondition = item.isDefaultValue == true && value != '' && value != 'null'
          } else {
            valueCondition = item.isDefaultValue == true
          }
        } else {
          if (switchVal['isEmpty']) {
            valueCondition = item.isDefaultValue == false && value != '' && value != 'null'
          } else {
            valueCondition = item.isDefaultValue == false
          }
        }
      } else {
        if (switchVal['isEmpty']) {
          valueCondition = value != '' && value != 'null'
        } else {
          valueCondition = true
        }
      }

      return categoryMatch && valueCondition
    })

    setPropertyList(data)
    const celldata = cellMergeOpt(data, null, 'property')
    setMergeCell({ ...celldata })

    if (isOnlyDefalut === 'onlyDefault') {
      setSwitchVal({
        ...switchVal,
        onlyDefault: checked,
        isDefault: checked ? false : switchVal.isDefault,
      })
    } else {
      setSwitchVal({
        ...switchVal,
        isDefault: checked,
        onlyDefault: checked ? false : switchVal.onlyDefault,
      })
    }
  }

  /**特征列表筛选条件：文本模糊匹配+不看空值、不看默认值、只看默认值 + 左侧树选中的节点
   * 删去之前写的三个筛选函数，合为一个
   * matchText 搜索框模糊匹配
   * type  同步/异步
   * switchVal  对应的三个开关的值
   * selectedKeys:左侧树选中的节点
   */
  const handleFeatureFilterSearch = (
    matchText = featureMatchText,
    type,
    switchValMap,
    selectedKeys
  ) => {
    const { onlyDefault, isEmpty, isDefault } = switchValMap
    const ftList =
      (type == 'sync'
        ? details.featureMap?.[0]
        : type == 'all'
        ? details.featureMap?.[2]
        : details.featureMap?.[1]) || []
    let filteredList = ftList
    //step1:特征名称文本匹配
    if (matchText && matchText.length != 0) {
      filteredList = filteredList.filter((item) => item.name.indexOf(matchText) > -1)
    }
    // step2:onlyDefault/isDefault 看是否有哪一个的值为true,不可能同时为true
    let defaultFilterCondition = onlyDefault ? 'onlyDefault' : isDefault ? 'isDefault' : ''
    if (defaultFilterCondition.length != 0) {
      //表明onlyDefault/isDefault 必定有一个有值
      filteredList = filteredList.filter((item) => {
        if (isEmpty) {
          //step3:不看空值是否启用
          return (
            item.isDefaultValue == (defaultFilterCondition == 'onlyDefault' ? true : false) &&
            item.value + '' != '' &&
            item.value + '' != 'null'
          )
        } else {
          return item.isDefaultValue == (defaultFilterCondition == 'onlyDefault' ? true : false)
        }
      })
    } else {
      //判断不看空值有无启用
      filteredList = isEmpty
        ? filteredList.filter((item) => item.value + '' != '' && item.value + '' != 'null')
        : filteredList
    }
    //step3:左侧树选中的key存在
    if (selectedKeys.length != 0) {
      filteredList = filteredList.filter((item) => {
        const parts = item.categoryName.split(selectedKeys[0]) //防止点击叶子结点“业务风控-业务风险-测试”时，叶子节点“业务风控-业务风险-测试1”也被筛出来
        const filterExtraCon =
          parts.slice(1).join('').length > 0 ? parts.slice(1).join('').includes('-') : true
        return item.categoryName.indexOf(selectedKeys[0]) > -1 && filterExtraCon
      })
    }
    const fetData = {
      ...featureList,
      [type]: filteredList,
    }
    setFeatureList(fetData)
    const celldata = cellMergeOpt(null, fetData, 'feature')
    setMergeCell({ ...celldata })
  }

  /**
   * 处理树点选中事件
   * type 同步/异步
   * selectedKeys  树选中的节点
   */
  const handleTreeSelected = (type, selectedKeys) => {
    setFeatureTreeSelected({
      ...featureTreeSelected,
      [type]: selectedKeys,
    })
    // table内容更新
    handleFeatureFilterSearch(featureMatchText, type, switchFeatureVal[type], selectedKeys)
  }
  const handleAttributeTreeSelected = (type, selectedKeys) => {
    setAttributeTreeSelected({
      ...attributeTreeSelected,
      [type]: selectedKeys,
    })

    const selectedCategory = selectedKeys[0] || ''
    const { isEmpty, isDefault, onlyDefault } = switchVal

    const filtered = details.propertyList.filter((item) => {
      // 分类路径匹配
      const categoryMatch =
        selectedCategory === '' || item.categoryName.startsWith(selectedCategory)

      // 值条件过滤
      const value = String(item.value)
      let valueCondition = true

      if (isEmpty) {
        valueCondition = value !== '' && value !== 'null'
      }

      if (onlyDefault) {
        valueCondition = valueCondition && item.isDefaultValue
      } else if (isDefault) {
        valueCondition = valueCondition && !item.isDefaultValue
      }

      return categoryMatch && valueCondition
    })

    setPropertyList(filtered)
    const celldata = cellMergeOpt(filtered, null, 'property')
    setMergeCell((prev) => ({
      ...prev,
      property: celldata.property,
    }))
  }

  // 修改reactjson组件中默认的复制的逻辑--改成不带引号
  const handleCopy = (copyitem) => {
    const copyContent = copyitem['src']
    handleCopyInfo(copyContent)
  }

  // 复制功能
  const handleCopyInfo = (leftValue) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(leftValue) //https下才能用
        .then(() => {
          message.success('复制成功')
        })
        .catch((error) => {
          clogging.custom({
            type: 'error',
            title: '复制失败',
            message: error.message,
          })
          message.error('复制失败', error)
        })
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = leftValue
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      message.success('复制成功')
    }
  }

  //特征树--收缩/展开
  const handleFeatureCollapse = (type) => {
    const newCollapsed = {
      ...featureTreeCollapsed,
      [type]: !featureTreeCollapsed[type],
    }
    setFeatureTreeCollapsed(newCollapsed)
  }

  const handleAttributeCollapse = (type) => {
    const newCollapsed = {
      ...attributeCollapsed,
      [type]: !attributeCollapsed[type],
    }
    setAttributeCollapsed(newCollapsed)
  }

  const transformTree = (data, parentLevel = -1) => {
    return data.map((node) => {
      const currentLevel = parentLevel + 1
      return {
        code: node.categoryCode,
        name: node.categoryName,
        path: node.categoryName,
        level: currentLevel + 1,
        children: node.children?.length ? transformTree(node.children, currentLevel) : [],
      }
    })
  }

  console.log(
    '🚀 ~   transformTree(details?.attributeCategoryTreeMap || []):',
    transformTree(details?.attributeCategoryTreeMap || [])
  )
  const items = [
    {
      label: '接入请求',
      key: '1',
      children: (
        <>
          <div className="df mt10">
            <Paragraph
              className="mr10 fs14 fwb"
              style={{ color: '#0909e1' }}
              copyable={{ text: JSON.stringify(genRequestInfo()) }}>
              复制报文
            </Paragraph>
            <Paragraph
              className="mr10  fs14 fwb"
              style={{ color: '#0909e1' }}
              copyable={{ text: JSON.stringify(genRequestAndProp()) }}>
              复制报文(含属性和特征)
            </Paragraph>
          </div>
          <ReactJson src={genRequestInfo()} style={{ wordBreak: 'break-all' }} />
        </>
      ),
    },
    {
      label: '属性列表',
      key: '2',
      children: (
        <>
          <div className="df jcfe" style={{ marginBottom: '10px' }}>
            <span className="ml20 mr5">只看默认值</span>
            <Switch
              checked={switchVal['onlyDefault']}
              onChange={(checked) => isDefaultChange(checked, 'onlyDefault')}
            />
            <span className="ml20 mr5">不看空值</span>
            <Switch checked={switchVal['isEmpty']} onChange={isEmptyChange} />
            <span className="ml20 mr5">不看默认值</span>
            <Switch
              checked={switchVal['isDefault']}
              onChange={(checked) => isDefaultChange(checked, 'notDefault')}
            />
          </div>
          <div className="df">
            {platformEnum.NSE == platform && rsk_tenant_id == 'finance' && (
              <div
                className="attribute_tree_container"
                style={attributeCollapsed.all ? {} : { border: 'none' }}>
                {attributeCollapsed.all && (
                  <Tree
                    defaultExpandAll
                    selectedKeys={attributeTreeSelected['all']}
                    onSelect={(selectedKeys) => {
                      handleAttributeTreeSelected('all', selectedKeys)
                    }}
                    treeData={transformTree(details?.attributeCategoryTreeMap || [])}
                    fieldNames={{ title: 'path', key: 'path', children: 'children' }}
                    titleRender={(nodeData) => {
                      return nodeData.level == 1 ? (
                        <div style={{ fontWeight: '600' }}>{nodeData?.path}</div>
                      ) : (
                        <div>{nodeData?.path}</div>
                      )
                    }}
                  />
                )}
                <div onClick={() => handleAttributeCollapse('all')}>
                  {attributeCollapsed.all ? (
                    <LeftOutlined title="收缩" className="attribute_collase_icon" />
                  ) : (
                    <RightOutlined title="展开" className="attribute_collase_icon" />
                  )}
                </div>
              </div>
            )}
            <div
              className={
                attributeCollapsed.all
                  ? 'attribute_list_container'
                  : 'attribute_list_container_allwidth'
              }>
              <Table
                dataSource={propertyList}
                rowKey="name"
                bordered
                scroll={{ y: window.innerHeight - 350 }}
                columns={[
                  {
                    title: '属性分类',
                    dataIndex: 'categoryName',
                    width: '15%',
                    render(_, row, index) {
                      if (mergeCell.property?.[row.categoryName].index == index) {
                        return {
                          props: {
                            rowSpan: mergeCell.property[row.categoryName].length,
                          },
                          children: <span>{row.categoryName}</span>,
                        }
                      } else {
                        return {
                          props: {
                            rowSpan: 0,
                          },
                          children: <span>{row.categoryName}</span>,
                        }
                      }
                    },
                  },
                  {
                    title: '属性名称',
                    dataIndex: 'name',
                    copyable: true,
                    width: '20%',
                    render: (_, { attributeType, attributeKey, name }) => {
                      return (
                        <a
                          href={getDetailLink(attributeType, attributeKey)}
                          target="_blank"
                          style={{ wordBreak: 'break-word' }}
                          rel="noreferrer">
                          {name}
                        </a>
                      )
                    },
                  },
                  {
                    title: '属性描述',
                    dataIndex: 'desc',
                    valueType: 'select',
                    width: '200',
                    render: (_, { desc }) => {
                      return desc && desc.length != 0 ? (
                        <CollapseText content={desc} maxLength={50} />
                      ) : (
                        <></>
                      )
                    },
                  },
                  {
                    title: '属性值',
                    dataIndex: 'value',
                    width: '40%',
                    render: (text) => text?.toString(),
                  },
                  {
                    title: '默认值',
                    dataIndex: 'isDefaultValue',
                    render: (text) => (text.toString() == 'true' ? '是' : '否'),
                  },
                ]}
                pagination={false}
              />
            </div>
          </div>
        </>
      ),
    },
    // 后端说这个权限是sc的，直接去掉
    // isCanOption(roles, ['risk_event_feature:view']) && {
    {
      label: '特征列表',
      key: '3',
      children: (
        <>
          <div className="df jcfe">
            <Radio.Group
              block
              size="small"
              optionType="button"
              buttonStyle="solid"
              options={[
                { label: '全部', value: 'all' },
                { label: '正式', value: 'sync' },
                { label: '观察', value: 'async' },
              ]}
              defaultValue="all"
              onChange={(e) => {
                setFeatureTypeShow(e.target.value)
                setFeatureMatchText('')
                handleFeatureFilterSearch(
                  '',
                  e.target.value,
                  switchFeatureVal[e.target.value],
                  featureTreeSelected[e.target.value]
                )
              }}
            />
          </div>

          {featureTypeShow == 'all' && (
            <Card
              title="全部："
              variant="borderless"
              style={{
                marginTop: '20px',
              }}
              extra={
                <div className="df jcfe aic">
                  <span className="mr5">特征名称</span>
                  <Input
                    style={{ width: '200px' }}
                    placeholder="请输入"
                    onChange={(e) => {
                      const value = e.target.value.trim()
                      setFeatureMatchText(value)
                      handleFeatureFilterSearch(
                        value,
                        'all',
                        switchFeatureVal['all'],
                        featureTreeSelected['all']
                      )
                    }}
                  />
                  <span className="ml20 mr5">只看默认值</span>
                  <Switch
                    checked={switchFeatureVal['all']['onlyDefault']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.all
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        onlyDefault: checked,
                        isDefault: checked ? false : newSyncSwitchVal.isDefault,
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'all',
                        newSyncSwitchVal,
                        featureTreeSelected['all']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        all: newSyncSwitchVal,
                      })
                    }}
                  />
                  <span className="ml20 mr5">不看空值</span>
                  <Switch
                    checked={switchFeatureVal['all']['isEmpty']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.all
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        isEmpty: checked,
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'all',
                        newSyncSwitchVal,
                        featureTreeSelected['all']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        all: newSyncSwitchVal,
                      })
                    }}
                  />
                  <span className="ml20 mr5">不看默认值</span>
                  <Switch
                    checked={switchFeatureVal['all']['isDefault']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.all
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        isDefault: checked,
                        onlyDefault: checked ? false : newSyncSwitchVal.onlyDefault, //如果不看默认值启用，只看默认值必须关闭
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'all',
                        newSyncSwitchVal,
                        featureTreeSelected['all']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        all: newSyncSwitchVal,
                      })
                    }}
                  />
                </div>
              }>
              <div className="df">
                <div className="feature_tree_container">
                  {featureTreeCollapsed.all && (
                    <Tree
                      defaultExpandAll
                      selectedKeys={featureTreeSelected['all']}
                      onSelect={(selectedKeys) => {
                        handleTreeSelected('all', selectedKeys)
                      }}
                      treeData={details?.featureCategoryTreeMap?.['2']}
                      fieldNames={{ title: 'path', key: 'path', children: 'children' }}
                      titleRender={(nodeData) => {
                        return nodeData.level == 1 ? (
                          <div style={{ fontWeight: '600' }}>{nodeData?.path}</div>
                        ) : (
                          <div>{nodeData?.path}</div>
                        )
                      }}
                    />
                  )}
                  <div onClick={() => handleFeatureCollapse('all')}>
                    {featureTreeCollapsed.all ? (
                      <LeftOutlined title="收缩" className="collase_icon" />
                    ) : (
                      <RightOutlined title="展开" className="collase_icon" />
                    )}
                  </div>
                </div>
                <div
                  className={
                    featureTreeCollapsed.all
                      ? 'feature_list_container'
                      : 'feature_list_container_allwidth'
                  }>
                  <Table
                    dataSource={featureList.all}
                    pagination={false}
                    rowKey="name"
                    scroll={{ y: window.innerHeight - 350 }}
                    bordered
                    columns={[
                      {
                        title: '特征分类',
                        dataIndex: 'categoryName',
                        render(_, row, index) {
                          if (mergeCell.all?.[row.categoryName].index == index) {
                            return {
                              props: {
                                rowSpan: mergeCell.all[row.categoryName].length,
                              },
                              children: <span>{row.categoryName}</span>,
                            }
                          } else {
                            return {
                              props: {
                                rowSpan: 0,
                              },
                              children: <span>{row.categoryName}</span>,
                            }
                          }
                        },
                      },
                      {
                        title: '特征名称',
                        dataIndex: 'name',
                        width: '20%',
                        render: (_, { name }) => {
                          return (
                            <a
                              href={`/feature-manage/feature/detailsView?ruleNo=${name}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{ wordBreak: 'break-word' }}>
                              {name}
                            </a>
                          )
                        },
                      },
                      {
                        title: '特征描述',
                        dataIndex: 'desc',
                        valueType: 'select',
                        width: '20%',
                        render: (_, { desc }) => {
                          return desc && desc.length != 0 ? (
                            <CollapseText content={desc} maxLength={50} />
                          ) : (
                            <></>
                          )
                        },
                      },
                      {
                        title: '特征值',
                        dataIndex: 'value',
                        width: '35%',
                        render: (text) => text?.toString(),
                      },
                      {
                        title: '默认值',
                        dataIndex: 'isDefaultValue',
                        width: 80,
                        fixed: 'right',
                        render: (text) => (text.toString() == 'true' ? '是' : '否'),
                      },
                    ]}
                  />
                </div>
              </div>
            </Card>
          )}

          {featureTypeShow == 'sync' && (
            <Card
              title="正式："
              variant="borderless"
              style={{
                marginTop: '20px',
              }}
              extra={
                <div className="df jcfe aic">
                  <span className="mr5">特征名称</span>
                  <Input
                    style={{ width: '200px' }}
                    placeholder="请输入"
                    onChange={(e) => {
                      const value = e.target.value.trim()
                      setFeatureMatchText(value)
                      handleFeatureFilterSearch(
                        value,
                        'sync',
                        switchFeatureVal['sync'],
                        featureTreeSelected['sync']
                      )
                    }}
                  />
                  <span className="ml20 mr5">只看默认值</span>
                  <Switch
                    checked={switchFeatureVal['sync']['onlyDefault']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.sync
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        onlyDefault: checked,
                        isDefault: checked ? false : newSyncSwitchVal.isDefault,
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'sync',
                        newSyncSwitchVal,
                        featureTreeSelected['sync']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        sync: newSyncSwitchVal,
                      })
                    }}
                  />
                  <span className="ml20 mr5">不看空值</span>
                  <Switch
                    checked={switchFeatureVal['sync']['isEmpty']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.sync
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        isEmpty: checked,
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'sync',
                        newSyncSwitchVal,
                        featureTreeSelected['sync']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        sync: newSyncSwitchVal,
                      })
                    }}
                  />
                  <span className="ml20 mr5">不看默认值</span>
                  <Switch
                    checked={switchFeatureVal['sync']['isDefault']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.sync
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        isDefault: checked,
                        onlyDefault: checked ? false : newSyncSwitchVal.onlyDefault, //如果不看默认值启用，只看默认值必须关闭
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'sync',
                        newSyncSwitchVal,
                        featureTreeSelected['sync']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        sync: newSyncSwitchVal,
                      })
                    }}
                  />
                </div>
              }>
              <div className="df" style={{ width: '100%' }}>
                <div className="feature_tree_container">
                  {featureTreeCollapsed.sync && (
                    <Tree
                      defaultExpandAll
                      selectedKeys={featureTreeSelected['sync']}
                      onSelect={(selectedKeys) => {
                        handleTreeSelected('sync', selectedKeys)
                      }}
                      treeData={details?.featureCategoryTreeMap?.['0']}
                      fieldNames={{ title: 'path', key: 'path', children: 'children' }}
                      titleRender={(nodeData) => {
                        return nodeData.level == 1 ? (
                          <div style={{ fontWeight: '600' }}>{nodeData?.path}</div>
                        ) : (
                          <div>{nodeData?.path}</div>
                        )
                      }}
                    />
                  )}
                  <div onClick={() => handleFeatureCollapse('sync')}>
                    {featureTreeCollapsed.sync ? (
                      <LeftOutlined title="收缩" className="collase_icon" />
                    ) : (
                      <RightOutlined title="展开" className="collase_icon" />
                    )}
                  </div>
                </div>
                <div
                  className={
                    featureTreeCollapsed.sync
                      ? 'feature_list_container'
                      : 'feature_list_container_allwidth'
                  }>
                  <Table
                    dataSource={featureList.sync}
                    pagination={false}
                    rowKey="name"
                    bordered
                    scroll={{ y: window.innerHeight - 350 }}
                    columns={[
                      {
                        title: '特征分类',
                        dataIndex: 'categoryName',
                        render(_, row, index) {
                          if (mergeCell.sync?.[row.categoryName].index == index) {
                            return {
                              props: {
                                rowSpan: mergeCell.sync[row.categoryName].length,
                              },
                              children: <span>{row.categoryName}</span>,
                            }
                          } else {
                            return {
                              props: {
                                rowSpan: 0,
                              },
                              children: <span>{row.categoryName}</span>,
                            }
                          }
                        },
                      },
                      {
                        title: '特征名称',
                        dataIndex: 'name',
                        copyable: true,
                        width: '20%',
                        render: (_, { name }) => {
                          return (
                            <a
                              href={`/feature-manage/feature/detailsView?ruleNo=${name}`}
                              target="_blank"
                              style={{ wordBreak: 'break-word' }}
                              rel="noreferrer">
                              {name}
                            </a>
                          )
                        },
                      },
                      {
                        title: '特征描述',
                        dataIndex: 'desc',
                        valueType: 'select',
                        width: '20%',
                        render: (_, { desc }) => {
                          return desc && desc.length != 0 ? (
                            <CollapseText content={desc} maxLength={50} />
                          ) : (
                            <></>
                          )
                        },
                      },
                      {
                        title: '特征值',
                        dataIndex: 'value',
                        width: '35%',
                        valueType: 'jsonCode',
                        render: (text) => text.toString(),
                      },

                      {
                        title: '默认值',
                        dataIndex: 'isDefaultValue',
                        width: 80,
                        fixed: 'right',
                        render: (text) => (text.toString() == 'true' ? '是' : '否'),
                      },
                    ]}
                  />
                </div>
              </div>
            </Card>
          )}

          {featureTypeShow == 'async' && (
            <Card
              title="异步："
              variant="borderless"
              style={{
                marginTop: '20px',
              }}
              extra={
                <div className="df jcfe aic">
                  <span className="mr5">特征名称</span>
                  <Input
                    style={{ width: '200px' }}
                    placeholder="请输入"
                    onChange={(e) => {
                      const value = e.target.value.trim()
                      setFeatureMatchText(value)
                      handleFeatureFilterSearch(
                        value,
                        'async',
                        switchFeatureVal['async'],
                        featureTreeSelected['async']
                      )
                    }}
                  />
                  <span className="ml20 mr5">只看默认值</span>
                  <Switch
                    checked={switchFeatureVal['async']['onlyDefault']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.async
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        onlyDefault: checked,
                        isDefault: checked ? false : newSyncSwitchVal.isDefault,
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'async',
                        newSyncSwitchVal,
                        featureTreeSelected['async']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        async: newSyncSwitchVal,
                      })
                    }}
                  />
                  <span className="ml20 mr5">不看空值</span>
                  <Switch
                    checked={switchFeatureVal['async']['isEmpty']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.async
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        isEmpty: checked,
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'async',
                        newSyncSwitchVal,
                        featureTreeSelected['async']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        async: newSyncSwitchVal,
                      })
                    }}
                  />
                  <span className="ml20 mr5">不看默认值</span>
                  <Switch
                    checked={switchFeatureVal['async']['isDefault']}
                    onChange={(checked) => {
                      let newSyncSwitchVal = switchFeatureVal.async
                      newSyncSwitchVal = {
                        ...newSyncSwitchVal,
                        isDefault: checked,
                        onlyDefault: checked ? false : newSyncSwitchVal.onlyDefault, //如果不看默认值启用，只看默认值必须关闭
                      }
                      handleFeatureFilterSearch(
                        featureMatchText,
                        'async',
                        newSyncSwitchVal,
                        featureTreeSelected['async']
                      )
                      setSwitchFeatureVal({
                        ...switchFeatureVal,
                        async: newSyncSwitchVal,
                      })
                    }}
                  />
                </div>
              }>
              <div className="df">
                <div className="feature_tree_container">
                  {featureTreeCollapsed.async && (
                    <Tree
                      defaultExpandAll
                      selectedKeys={featureTreeSelected['async']}
                      onSelect={(selectedKeys) => {
                        handleTreeSelected('async', selectedKeys)
                      }}
                      treeData={details?.featureCategoryTreeMap?.['1']}
                      fieldNames={{ title: 'path', key: 'path', children: 'children' }}
                      titleRender={(nodeData) => {
                        return nodeData.level == 1 ? (
                          <div style={{ fontWeight: '600' }}>{nodeData?.path}</div>
                        ) : (
                          <div>{nodeData?.path}</div>
                        )
                      }}
                    />
                  )}
                  <div onClick={() => handleFeatureCollapse('async')}>
                    {featureTreeCollapsed.async ? (
                      <LeftOutlined title="收缩" className="collase_icon" />
                    ) : (
                      <RightOutlined title="展开" className="collase_icon" />
                    )}
                  </div>
                </div>
                <div
                  className={
                    featureTreeCollapsed.async
                      ? 'feature_list_container'
                      : 'feature_list_container_allwidth'
                  }>
                  <Table
                    dataSource={featureList.async}
                    pagination={false}
                    rowKey="name"
                    scroll={{ y: window.innerHeight - 350 }}
                    bordered
                    columns={[
                      {
                        title: '特征分类',
                        dataIndex: 'categoryName',
                        render(_, row, index) {
                          if (mergeCell.async?.[row.categoryName].index == index) {
                            return {
                              props: {
                                rowSpan: mergeCell.async[row.categoryName].length,
                              },
                              children: <span>{row.categoryName}</span>,
                            }
                          } else {
                            return {
                              props: {
                                rowSpan: 0,
                              },
                              children: <span>{row.categoryName}</span>,
                            }
                          }
                        },
                      },
                      {
                        title: '特征名称',
                        dataIndex: 'name',
                        width: '20%',
                        render: (_, { name }) => {
                          return (
                            <a
                              href={`/feature-manage/feature/detailsView?ruleNo=${name}`}
                              target="_blank"
                              style={{ wordBreak: 'break-word' }}
                              rel="noreferrer">
                              {name}
                            </a>
                          )
                        },
                      },
                      {
                        title: '特征描述',
                        dataIndex: 'desc',
                        valueType: 'select',
                        width: '20%',
                        render: (_, { desc }) => {
                          return desc && desc.length != 0 ? (
                            <CollapseText content={desc} maxLength={50} />
                          ) : (
                            <></>
                          )
                        },
                      },
                      {
                        title: '特征值',
                        dataIndex: 'value',
                        width: '35%',
                        render: (text) => text?.toString(),
                      },
                      {
                        title: '默认值',
                        dataIndex: 'isDefaultValue',
                        width: 80,
                        fixed: 'right',
                        render: (text) => (text.toString() == 'true' ? '是' : '否'),
                      },
                    ]}
                  />
                </div>
              </div>
            </Card>
          )}
        </>
      ),
    },
    rsk_tenant_id == 'finance'
      ? {
          label: '指标列表',
          key: '4',
          children: (
            <>
              {(details?.decisionFlowIndicators || []).map((item) => {
                return (
                  <Card
                    title={item.flowId + '(' + (item.async ? '观察' : '正式') + ')'}
                    key={item.flowId}
                    variant="borderless"
                    style={{
                      marginTop: '20px',
                    }}>
                    <Table
                      dataSource={item.indicators}
                      pagination={false}
                      rowKey="name"
                      columns={[
                        {
                          title: '指标名称',
                          dataIndex: 'name',
                          copyable: true,
                          width: '20%',
                        },
                        {
                          title: '指标描述',
                          dataIndex: 'desc',
                          valueType: 'select',
                          width: '15%',
                        },
                        {
                          title: '指标值',
                          dataIndex: 'value',
                          width: '35%',
                          render: (text) => text.toString(),
                        },
                        {
                          title: '是否为默认值',
                          dataIndex: 'isDefaultValue',
                          render: (text) => text.toString(),
                        },
                      ]}
                    />
                  </Card>
                )
              })}
            </>
          ),
        }
      : null,
    {
      label: '稽核路径',
      key: '5',
      children: (
        <>
          {tabKey == 5 && (
            <RuleDetail
              tabKey={tabKey}
              dataSource={details}
              sync={0}
              oldLink={oldLink}
              decisionResult={decisionResult}
              roles={roles}></RuleDetail>
          )}
        </>
      ),
    },

    details.hasSplitEvent
      ? {
          label: '拆分事件结果',
          key: 'hasSplitEvent',
          children: (
            <>
              <EventSplit eventId={eventId} />
            </>
          ),
        }
      : null,

    isCanOption(roles, ['system_tools_d:view', 'B00000235'])
      ? {
          label: '稽核路径（开发版）',
          key: '6',
          children: (
            <>
              <EventPath
                tabKey={tabKey}
                oldLink={oldLink}
                dataSource={details}
                sync={0}
                decisionResult={decisionResult}
                roles={roles}
              />
            </>
          ),
        }
      : null,
    {
      label: '同步日志详情',
      key: '7',
      children: (
        <>
          {tabKey == 7 && (
            <SynclogDetails
              attributeAndFeature={{
                ...details?.riskFact?.attributes,
                ...details?.riskFact?.features,
              }}
              requestReceive={details?.riskFact?.requestReceive}
              roles={roles}
              collapseLimit={logContentCollapseLimit}
              showChat={showChat}
            />
          )}
        </>
      ),
    },
    {
      label: '异步日志详情',
      key: '8',
      children: (
        <>
          {tabKey == 8 && (
            <AsynclogDetails
              attributeAndFeature={{
                ...details?.riskFact?.attributes,
                ...details?.riskFact?.features,
              }}
              requestReceive={details?.riskFact?.requestReceive}
              roles={roles}
              collapseLimit={logContentCollapseLimit}
              showChat={showChat}
            />
          )}
        </>
      ),
    },
    {
      label: '契约校验',
      key: '9',
      children: (
        <>
          {/* 请求校验 */}
          <Card title="请求校验" variant="borderless" style={{ marginBottom: '20px' }}>
            {details?.riskFact?.contractValidationResults?.request?.length > 0 ? (
              details.riskFact.contractValidationResults.request.map((contract, contractIndex) => (
                <Card
                  key={contractIndex}
                  title={`${contract.scene}`}
                  size="small"
                  style={{ marginBottom: '16px' }}
                  type="inner">
                  <Table
                    dataSource={contract.itemResults || []}
                    pagination={false}
                    rowKey={(record, index) => `${contract.scene}-request-${index}`}
                    size="small"
                    columns={[
                      {
                        title: '字段路径',
                        dataIndex: 'path',
                        width: '40%',
                        sorter: (a, b) => a.path.localeCompare(b.path),
                        render: (text) => <span style={{ fontFamily: 'monospace' }}>{text}</span>,
                      },
                      {
                        title: '校验结果',
                        dataIndex: 'result',
                        width: '20%',
                        sorter: (a, b) => {
                          // false排在true前面（错误在前）
                          if (a.result === b.result) return a?.path?.localeCompare(b?.path)
                          return a.result ? 1 : -1
                        },
                        defaultSortOrder: 'ascend',
                        render: (result) => (
                          <Tag color={result ? 'green' : 'red'}>{result ? '通过' : '拒绝'}</Tag>
                        ),
                      },
                      {
                        title: '错误描述',
                        dataIndex: 'errorMessage',
                        width: '40%',
                        render: (text) => text || '-',
                      },
                    ]}
                  />
                </Card>
              ))
            ) : (
              <Empty description="暂无请求校验数据" />
            )}
          </Card>

          {/* 结果校验 */}
          <Card title="结果校验" variant="borderless">
            {details?.riskFact?.contractValidationResults?.result?.length > 0 ? (
              details.riskFact.contractValidationResults.result.map((contract, contractIndex) => (
                <Card
                  key={contractIndex}
                  title={`${contract.scene}`}
                  size="small"
                  style={{ marginBottom: '16px' }}
                  type="inner">
                  <Table
                    dataSource={contract.itemResults || []}
                    pagination={false}
                    rowKey={(record, index) => `${contract.scene}-result-${index}`}
                    size="small"
                    columns={[
                      {
                        title: '字段路径',
                        dataIndex: 'path',
                        width: '40%',
                        sorter: (a, b) => a.path.localeCompare(b.path),
                        render: (text) => <span style={{ fontFamily: 'monospace' }}>{text}</span>,
                      },
                      {
                        title: '校验结果',
                        dataIndex: 'result',
                        width: '20%',
                        sorter: (a, b) => {
                          // false排在true前面（错误在前）
                          if (a.result === b.result) return a.path.localeCompare(b.path)
                          return a.result ? 1 : -1
                        },
                        defaultSortOrder: 'ascend',
                        render: (result) => (
                          <Tag color={result ? 'green' : 'red'}>{result ? '通过' : '拒绝'}</Tag>
                        ),
                      },
                      {
                        title: '错误描述',
                        dataIndex: 'errorMessage',
                        width: '40%',
                        render: (text) => text || '-',
                      },
                    ]}
                  />
                </Card>
              ))
            ) : (
              <Empty description="暂无结果校验数据" />
            )}
          </Card>
        </>
      ),
    },
  ].filter(Boolean)
  useEffect(() => {
    const isAllow = async () => {
      try {
        const { data: allowList } = await getQConfig('attrbuteApprover')
        const aiChatAllowList = allowList.aiChatAllowList
        const isAiAuth = aiChatAllowList.includes(userInfo.employeeNo)
        setShowChat(isAiAuth)
      } catch (error) {
        console.error('检查用户权限时出错:', error)
        clogging.custom({
          type: 'error',
          title: '检查用户权限出错',
          message: error.message,
        })
        return false
      }
    }
    isAllow()
  }, [])

  return (
    <>
      <div className="main-con">
        <h3
          className="main-title"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingRight: '24px',
            fontSize: '16px',
          }}>
          <div>
            事件查询详情
            <span
              style={{
                color: 'red',
                display: 'inline-block',
                marginLeft: '5px',
              }}>
              {evenType}
            </span>
            <span style={{ marginLeft: '5px' }}>
              {details.tags?.map((item, i) => {
                return (
                  <Tag key={i} color={item.colorCode}>
                    {item.desc}
                  </Tag>
                )
              })}
            </span>
          </div>
          <div>
            {details.riskFact?.ext?.timeout && (
              <Tag
                style={{
                  height: '24px',
                  lineHeight: '24px',
                  fontSize: '14px',
                }}
                key="timeout"
                color={'#d6261d'}>
                超时事件
              </Tag>
            )}

            {platformEnum.NSE == platform && rsk_tenant_id == 'finance' && (
              <>
            {details.originEventId && (
              <Button
                type="primary"
                size="small"
                style={{
                  marginRight: '12px', 
                  backgroundColor: 'rgb(195,57,1)',
                  borderColor: 'rgb(195,57,1)'
                }}
                onClick={() => {
                  if (frontSite === platformEnum.AML) {
                    window.parent.postMessage({
                      type: 'openPage',
                      url: `detailsView?eventId=${details.originEventId}&label=${details.originEventId}`
                    }, '*');
                  } else {
                    window.open(`detailsView?eventId=${details.originEventId}`);
                  }
                }}
              >
                命中缓存
              </Button>
            )}

                <Button
                  type="primary"
                  size="small"
                  onClick={() => {
                    const fatEnv = getFatEnv()
                    if (fatEnv) {
                      window.open(
                        `http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/${eventId}`
                      )
                    } else {
                      window.open(`http://configs.infosec.ctripcorp.com/event/${eventId}`)
                    }
                  }}>
                  查看旧版
                </Button>
              </>
            )}
          </div>
        </h3>
        <div className="con-bg event-detail">
          <Tabs
            defaultActiveKey={actionKey}
            onChange={callback}
            items={items}
            destroyInactiveTabPane
             destroyOnHidden={true}
          destroyOnClose={true}
            ></Tabs>
        </div>
      </div>
      {/* {showChat && <ChatContent />} */}
    </>
  )
})
