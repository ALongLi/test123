import React, { useState, useEffect } from 'react'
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
import CollapseText from '@/components/CollapseText'
import { useAsyncEffect } from 'ahooks'
import { getSimReport } from '@/services/emulation'
function Index(props) {
  const { tenantDomain, details, query } = props
  const { simId, eventId } = query
  const { rsk_tenant_id } = tenantDomain
  const isFinanceTenant = rsk_tenant_id === 'finance'

  const [mergeCell, setMergeCell] = useState({})
  const [featureList, setFeatureList] = useState({
    sync: [],
    async: [],
    all: [],
    simulation: [],
  })
  const [switchFeatureVal, setSwitchFeatureVal] = useState({
    sync: { isEmpty: true, isDefault: true, onlyDefault: false },
    async: { isEmpty: true, isDefault: true, onlyDefault: false },
    all: { isEmpty: true, isDefault: true, onlyDefault: false },
    simulation: { isEmpty: true, isDefault: true, onlyDefault: false },
  })
  const [featureTypeShow, setFeatureTypeShow] = useState('all') //默认展示正式
  const [featureMatchText, setFeatureMatchText] = useState('') //特征名称匹配文本
  const [featureTreeSelected, setFeatureTreeSelected] = useState({
    //记录特征tree选中
    sync: [],
    async: [],
    all: [],
    simulation: [],
  })
  const [featureTreeCollapsed, setFeatureTreeCollapsed] = useState({
    //记录特征tree展开/收缩
    sync: false,
    async: false,
    all: false,
    simulation: false,
  })
  const [simReport, setSimReport] = useState({ source: {}, filter: {} })

  //特征树--收缩/展开
  const handleFeatureCollapse = (type) => {
    const newCollapsed = {
      ...featureTreeCollapsed,
      [type]: !featureTreeCollapsed[type],
    }
    setFeatureTreeCollapsed(newCollapsed)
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
    const fm = details.featureMap
    let ftList = []
    if (type === 'sync') ftList = fm?.[0] || []
    else if (type === 'all') ftList = fm?.[2] || []
    else if (type === 'async') ftList = fm?.[1] || []
    else if (type === 'simulation') ftList = fm?.['-1'] ?? fm?.[-1] ?? []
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

    // newSyncSwitchVal = {
    //     ...newSyncSwitchVal,
    //     onlyDefault: checked,
    //     isDefault: checked ? false : newSyncSwitchVal.isDefault,
    //   }
    const feature = simReport.source.calculatedFeatures?.filter((item) => {
      let isCheck = true
      if (switchValMap.onlyDefault && switchValMap.isEmpty) {
        //勾选只看默认值、勾选不看空值
        isCheck = item.defaultValue == true && !!item.value
      }
      if (switchValMap.onlyDefault && switchValMap.isEmpty == false) {
        //勾选只看默认值、不勾不看空值
        isCheck = item.defaultValue == true
      }
      if (switchValMap.isDefault && switchValMap.isEmpty) {
        //勾选不看默认值 勾选不看空值
        isCheck = item.defaultValue == false && !!item.value
      }
      if (switchValMap.isDefault && switchValMap.isEmpty == false) {
        //勾选不看默认值 、不勾不看空值
        isCheck = item.defaultValue == false
      }
      if (
        switchValMap.isEmpty == true &&
        switchValMap.isDefault == false &&
        switchValMap.onlyDefault == false
      ) {
        isCheck = !!item.value
      }
      //一个都不勾选
      return isCheck
    })
    const featureHis = simReport.source.historicalFeatures?.filter((item) => {
      let isCheck = true
      if (switchValMap.onlyDefault && switchValMap.isEmpty) {
        //勾选只看默认值、勾选不看空值
        isCheck = item.defaultValue == true && !!item.value
      }
      if (switchValMap.onlyDefault && switchValMap.isEmpty == false) {
        //勾选只看默认值、不勾不看空值
        isCheck = item.defaultValue == true
      }
      if (switchValMap.isDefault && switchValMap.isEmpty) {
        //勾选不看默认值 勾选不看空值
        isCheck = item.defaultValue == false && !!item.value
      }
      if (switchValMap.isDefault && switchValMap.isEmpty == false) {
        //勾选不看默认值 、不勾不看空值
        isCheck = item.defaultValue == false
      }
      if (
        switchValMap.isEmpty == true &&
        switchValMap.isDefault == false &&
        switchValMap.onlyDefault == false
      ) {
        isCheck = !!item.value
      }
      //一个都不勾选
      return isCheck
    })

    setSimReport({
      ...simReport,
      filter: {
        ...simReport.filter,
        feature,
        featureHis,
      },
    })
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
        all = {},
        simulation = {}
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
      ;(featureArr.simulation || []).forEach((item, index) => {
        if (!simulation[item.categoryName]) {
          simulation[item.categoryName] = {
            index,
            length: featureArr.simulation.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      return { sync, async, all, simulation }
    }
    if (type == 'all') {
      const prop = propOpt()
      const { sync, async, all, simulation } = featureOpt()
      return {
        ...mergeCell,
        property: prop,
        sync,
        async,
        all,
        simulation,
      }
    } else if (type == 'property') {
      const prop = propOpt()
      return {
        ...mergeCell,
        property: prop,
      }
    } else if (type == 'feature') {
      const { sync, async, all, simulation } = featureOpt()
      return {
        ...mergeCell,
        sync,
        async,
        all,
        simulation,
      }
    }
  }
  useAsyncEffect(async () => {
    const { propertyList, featureMap } = details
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
    const simRaw = featureMap?.['-1'] ?? featureMap?.[-1] ?? []
    const newFeatureSimulation = isFinanceTenant
      ? simRaw.filter(
          (item) =>
            item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
        )
      : []
    let filteredFeatureList = {
      sync: newFeatureSync,
      async: newFeatureAsync,
      all: newFeatureAll,
      simulation: newFeatureSimulation,
    }

    //初始特征列表-如果存在当前风险域，数据过滤掉非当前风险域的
    setFeatureList(filteredFeatureList)

    const celldata = cellMergeOpt([], filteredFeatureList, 'all')
    setMergeCell({ ...celldata })

    const getEmulationData = async () => {
      const { code, body } = await getSimReport({ simId: simId, eventId: eventId })
      if (code == '0') {
        const filFeature = body.calculatedFeatures?.filter((item) => {
          return !!item.value && item.defaultValue == false //特征默认不看空值，不看默认值
        })
        const filFeatureHistory = body.historicalFeatures?.filter((item) => {
          return !!item.value && item.defaultValue == false //特征历史默认不看空值，不看默认值
        })
        setSimReport({
          source: {
            calculatedFeatures: body.calculatedFeatures,
            historicalFeatures: body.historicalFeatures,
          },
          filter: {
            feature: filFeature,
            featureHis: filFeatureHistory,
          },
        })
      }
    }

    if (simId) {
      getEmulationData()
    }
  }, [])

  return (
    <>
      <div className="flex justify-end">
        <Radio.Group
          block
          size="small"
          optionType="button"
          buttonStyle="solid"
          options={[
            { label: '全部', value: 'all' },
            { label: '正式', value: 'sync' },
            { label: '观察', value: 'async' },
            ...(isFinanceTenant ? [{ label: '仿真', value: 'simulation' }] : []),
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
            <div className="flex justify-end items-center">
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
          <div className="flex">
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
            <div className="flex justify-end items-center">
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
          <div className="flex" style={{ width: '100%' }}>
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
            <div className="flex justify-end items-center">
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
          <div className="flex">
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

      {isFinanceTenant && featureTypeShow == 'simulation' && (
        <Card
          title="仿真："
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
                    'simulation',
                    switchFeatureVal['simulation'],
                    featureTreeSelected['simulation']
                  )
                }}
              />
              <span className="ml20 mr5">只看默认值</span>
              <Switch
                checked={switchFeatureVal['simulation']['onlyDefault']}
                onChange={(checked) => {
                  let newSwitchVal = switchFeatureVal.simulation
                  newSwitchVal = {
                    ...newSwitchVal,
                    onlyDefault: checked,
                    isDefault: checked ? false : newSwitchVal.isDefault,
                  }
                  handleFeatureFilterSearch(
                    featureMatchText,
                    'simulation',
                    newSwitchVal,
                    featureTreeSelected['simulation']
                  )
                  setSwitchFeatureVal({
                    ...switchFeatureVal,
                    simulation: newSwitchVal,
                  })
                }}
              />
              <span className="ml20 mr5">不看空值</span>
              <Switch
                checked={switchFeatureVal['simulation']['isEmpty']}
                onChange={(checked) => {
                  let newSwitchVal = switchFeatureVal.simulation
                  newSwitchVal = {
                    ...newSwitchVal,
                    isEmpty: checked,
                  }
                  handleFeatureFilterSearch(
                    featureMatchText,
                    'simulation',
                    newSwitchVal,
                    featureTreeSelected['simulation']
                  )
                  setSwitchFeatureVal({
                    ...switchFeatureVal,
                    simulation: newSwitchVal,
                  })
                }}
              />
              <span className="ml20 mr5">不看默认值</span>
              <Switch
                checked={switchFeatureVal['simulation']['isDefault']}
                onChange={(checked) => {
                  let newSwitchVal = switchFeatureVal.simulation
                  newSwitchVal = {
                    ...newSwitchVal,
                    isDefault: checked,
                    onlyDefault: checked ? false : newSwitchVal.onlyDefault,
                  }
                  handleFeatureFilterSearch(
                    featureMatchText,
                    'simulation',
                    newSwitchVal,
                    featureTreeSelected['simulation']
                  )
                  setSwitchFeatureVal({
                    ...switchFeatureVal,
                    simulation: newSwitchVal,
                  })
                }}
              />
            </div>
          }>
          <div className="df">
            <div className="feature_tree_container">
              {featureTreeCollapsed.simulation && (
                <Tree
                  defaultExpandAll
                  selectedKeys={featureTreeSelected['simulation']}
                  onSelect={(selectedKeys) => {
                    handleTreeSelected('simulation', selectedKeys)
                  }}
                  treeData={details?.featureCategoryTreeMap?.['-1'] ?? []}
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
              <div onClick={() => handleFeatureCollapse('simulation')}>
                {featureTreeCollapsed.simulation ? (
                  <LeftOutlined title="收缩" className="collase_icon" />
                ) : (
                  <RightOutlined title="展开" className="collase_icon" />
                )}
              </div>
            </div>
            <div
              className={
                featureTreeCollapsed.simulation
                  ? 'feature_list_container'
                  : 'feature_list_container_allwidth'
              }>
              <Table
                dataSource={featureList.simulation}
                pagination={false}
                rowKey="name"
                scroll={{ y: window.innerHeight - 350 }}
                bordered
                columns={[
                  {
                    title: '特征分类',
                    dataIndex: 'categoryName',
                    render(_, row, index) {
                      if (mergeCell.simulation?.[row.categoryName]?.index == index) {
                        return {
                          props: {
                            rowSpan: mergeCell.simulation[row.categoryName].length,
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
      {simId && (
        <>
          <Card
            title="本次计算："
            variant="borderless"
            style={{
              marginTop: '20px',
            }}>
            <Table
              dataSource={simReport.filter.feature}
              rowKey="name"
              bordered
              rowClassName={(record, index) => {
                return record.diff == true ? 'eventquery-light' : ''
              }}
              columns={[
                {
                  title: '特征名称',
                  dataIndex: 'name',
                  copyable: true,
                  width: '20%',
                  render: (_, { attributeType, attributeKey, name }) => {
                    return (
                      <a target="_blank" style={{ wordBreak: 'break-word' }} rel="noreferrer">
                        {name}
                      </a>
                    )
                  },
                },
                {
                  title: '特征值',
                  dataIndex: 'value',
                  width: '40%',
                },
                {
                  title: '默认值',
                  dataIndex: 'defaultValue',
                  render: (text) => (text == true ? '是' : '否'),
                },
              ]}
              pagination={false}
            />
          </Card>
          <Card
            title="历史快照："
            variant="borderless"
            style={{
              marginTop: '20px',
            }}>
            <Table
              dataSource={simReport.filter.featureHis}
              rowKey="name"
              bordered
              rowClassName={(record, index) => {
                return record.diff == true ? 'eventquery-light' : ''
              }}
              columns={[
                {
                  title: '特征名称',
                  dataIndex: 'name',
                  copyable: true,
                  width: '20%',
                  render: (_, { attributeType, attributeKey, name }) => {
                    return (
                      <a target="_blank" style={{ wordBreak: 'break-word' }} rel="noreferrer">
                        {name}
                      </a>
                    )
                  },
                },
                {
                  title: '特征值',
                  dataIndex: 'value',
                  width: '40%',
                },
                {
                  title: '默认值',
                  dataIndex: 'defaultValue',
                  render: (text) => (text == true ? '是' : '否'),
                },
              ]}
              pagination={false}
            />
          </Card>
        </>
      )}
    </>
  )
}

export default Index
