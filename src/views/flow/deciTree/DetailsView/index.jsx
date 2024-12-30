import CommonHistoryList from '@/components/CommonHistoryList'
import { ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons'
import ProDescriptions from '@ant-design/pro-descriptions'
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  Modal,
  Popover,
  Radio,
  Row,
  Space,
  TreeSelect,
  Select,
  Tooltip,
  Checkbox,
} from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
const { Option } = Select
const { TextArea } = Input
const { warning } = Modal
import ProTable from '@ant-design/pro-table'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import GraphView from '@/components/Graph2'
import { ActionContent } from '@/components/TipsDesc/flow'
import {
  getAllVariable,
  getMerchantAction,
  getAllOnlineWideTables,
  getSingerWideTable,
} from '@/services/strategy-manage/action'
import { getDetailByEpNo } from '@/services/strategy-manage/rule-speed'
import { getAttrFeature } from '@/services/graph'
import { isCanOption } from '@/utils/member'
import { ACTIONS_TYPE, resultCode } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import { updateBusiData } from '@/utils/flow'
import './index.ctc.css'
import styles from './index.module.scss'
import './index.scss'
import { useAsyncEffect, useSetState } from 'ahooks'
import { WorksheetTypeEnum } from '@/config/strategyManager'
import { getExtDimensions, getFuzzyActions, getOfflineBlackTypes } from '@/services/common'
import { platformEnum, platform, debounce } from '@/utils'
import { cloneDeep } from 'lodash-es'

const customLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}
const riskLevelContent = (
  <div>
    <p>通过:0-80,90-99</p>
    <p>拒绝:200及以上</p>
    <p>事中审核:100-199</p>
    <p>核身:81-89</p>
  </div>
)
const unitList = ['MI', 'mi', 'HH', 'hh']
function DetailsView(props) {
  const { details, goto, roles, nodeDetail } = props

  let treeData = props.treeData
  if (treeData.length > 0) {
    treeData = cloneDeep(treeData)
    treeData.forEach((item) => {
      item.disabled = true
    })
  }
  const actionRef = useRef()

  const drawFormRef = useRef()
  const myGraphRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //决策树显示的状态标识
  const [deciVisible, setDeciVisible] = useState(false) //决策节点显示的状态标识
  const [defaultId, setDefaultId] = useState(0)
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
  const [decisionTable, setDecisionTable] = useState([])
  const [selectNos, setSelectNos] = useState('')
  const [actionsList, setActionsList] = useState([])

  const [riskLevelConfigId, setRiskLevelConfigId] = useState('')
  const [state, setState] = useSetState({
    bwList: [],
    varList: [],
    wideTableList: [],
    merchantList: [],
    dimensionList: [], // 扩展维度的枚举
    attrFeature: {},
    blackTypeList: [], // 录黑类型枚举下拉
  })
  const nestedColumns = [
    {
      title: '决策分',
      dataIndex: 'levelRange',
    },
    {
      title: '决策结果名称',
      dataIndex: 'code',
    },
    {
      title: '决策结果描述',
      dataIndex: 'name',
    },
    // {
    //   title: '备注',
    //   dataIndex: 'remark',
    // },
  ]
  const expandedRowRender = (record) => (
    <ProTable
      columns={nestedColumns}
      dataSource={record}
      search={false}
      options={false}
      pagination={false}
      headerTitle={false}
      rowKey={(record) => record?.levelRange}
    />
  )
  const riskLevelContent =
    decisionTable?.length > 0 ? (
      expandedRowRender(decisionTable)
    ) : (
      <div>
        <p>通过:0-80,90-99</p>
        <p>拒绝:200及以上</p>
        <p>人工审核:100-199</p>
        <p>核身:81-89</p>
      </div>
    )
  useAsyncEffect(async () => {
    const { body: allExtDimensions } = await getExtDimensions()
    const { body: blackTypeList } = await getOfflineBlackTypes()
    setState({
      dimensionList: allExtDimensions,
      blackTypeList,
    })
  }, [])
  useEffect(() => {
    ;(async () => {
      if (details && details?.epNos && details?.epNos?.length > 0) {
        const res = await getDetailByEpNo({ epNo: details?.epNos[0] })
        const { code, body } = res || { code: '', body: {} }
        console.log('res--', res)

        if (code == '0') {
          const { id, descriptions } = body || { id: '', descriptions: [] }
          setDecisionTable(descriptions)
          setRiskLevelConfigId(id)
        }
      }
    })()
  }, [details])
  useEffect(() => {
    ;(async () => {
      //所有变量
      const { body: allVar } = await getAllVariable()
      const varList = allVar.map((item) => ({
        label: item.name,
        value: item.name,
        columns: item.columns.map((colItem) => {
          return {
            ...colItem,
            label:
              colItem.name == 'data_key'
                ? `${colItem.name || colItem.comment}(主键)`
                : colItem.name || colItem.comment,
            value: colItem.name,
          }
        }),
      }))
      // 获取所有宽表表名
      const { body: allWideList } = await getAllOnlineWideTables()
      const wideTableList = allWideList.map((item) => ({
        label: item.tableName,
        value: item.tableName,
        inputs: item.inputs.map((colItem) => {
          return {
            ...colItem,
            label: colItem.columnName,
            value: colItem.columnName,
          }
        }),
        outputs: item.outputs.map((colItem) => {
          return {
            ...colItem,
            label: colItem.columnName,
            value: colItem.columnName,
          }
        }),
      }))
      //所有商户类型
      const { body: merchant } = await getMerchantAction()
      const merchantList = merchant.map((item) => ({
        label: `${item.value}(${item.label})`,
        value: item.value,
      }))

      //变量表用到的指标特征数据
      const attrFeature = await getAttrFeature({ masterDecisionFlowNo: '' })
      setState({
        varList,
        merchantList,
        wideTableList,
        attrFeature,
      })
    })()
  }, [])
  useEffect(() => {
    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.DECISION_TREE,
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      //onNodeClick: this.handleNodeClick,
      mode: 'view',
      onNodeClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
      onNodeEdit: (nodeId, data) => {
        nodeDbClick(nodeId, data, flow)
      },
      renderNodeContent: (nodeId, data) => {
        if (NODE_TYPE.DECISION == data.nodeData.type) {
          return data.busiData.desc || '决策'
        } else if (NODE_TYPE.ROUTE == data.nodeData.type) {
          return data.busiData.desc || '路由'
        } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
          return data.busiData.desc || 'default'
        }
      },
    })
    setFlow(flow)
    updateBusiData(flow, nodeDetail)
  }, [])

  const nodeDbClick = (nodeId, data, flow) => {
    //去掉高亮
    let newdata = Object.assign({}, data)
    flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        setCurrentNode({ nodeId, data })
        setVisible(true)
        break
      case NODE_TYPE.DECISION:
        if (!data.busiData.actions) {
          //初始决策操作给一个空数组
          newdata.busiData.actions = []
        }
        setCurrentNode({ nodeId, data })
        setDeciVisible(true)
        break
    }
  }

  const onClose = () => {
    setVisible(false)
    setDeciVisible(false)
  }
  const formatTime = (ttl) => {
    return isNaN(parseFloat(ttl)) ? '' : parseFloat(ttl)
  }
  const renderActions = (actions = []) => {
    console.log('actions---回显', actions)
    const actionDom = actions.map((item, index) => {
      let dom = React.createElement()
      switch (item.action) {
        case ACTIONS_TYPE.SEND_TRIPPAL:
          dom = (
            <div className="df mb20">
              <div className="w17b pr10 tar">决策操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'发送TP通知'} disabled />
                <Input
                  className="mb5"
                  addonBefore="TP账号"
                  placeholder="请输入群ID或者工号，多个账号英文逗号隔开"
                  defaultValue={item.subjectJson.receivers}
                />

                <div className="df mb5">
                  <span className="leftTitle">通知内容</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.content}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                  />
                </div>
              </div>
            </div>
          )
          break
        case ACTIONS_TYPE.SEND_QMQ:
          dom = (
            <div className="df mb20">
              <div className="w17b pr10 tar">决策操作{index + 1}:</div>
              <div className={`customerInput w70b`}>
                <Input className="mb5" addonBefore="类型" defaultValue={'发送QMQ消息'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">QMQ主题</span>
                  <TextArea rows={2} defaultValue={item.subjectJson.topic} />
                </div>
                <div className="df mb5">
                  <span className="leftTitle">消息内容</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.body}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                  />
                </div>
                <div className="df mb5">
                  <span className="leftTitle">payloadKey</span>
                  <TextArea rows={2} defaultValue={item.subjectJson.payloadKey} />
                </div>
              </div>
            </div>
          )
          break
        case ACTIONS_TYPE.SEND_EMAIL:
          dom = (
            <div className="df mb20">
              <div className="w17b pr10 tar">决策操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'发送邮件'} disabled />
                <Input
                  className="mb5"
                  addonBefore="收件人"
                  placeholder="如：chenql域账号"
                  suffix={
                    <Tooltip title="请输入域账号，如：chenql,xinlin">
                      <InfoCircleOutlined style={{ color: 'rgba(0,0,0,.45)' }} />
                    </Tooltip>
                  }
                  defaultValue={item.subjectJson.receivers}
                />
                <div className="df mb5">
                  <span className="leftTitle">邮件主题</span>
                  <TextArea rows={2} defaultValue={item.subjectJson.subject} />
                </div>
                <div className="df mb5">
                  <span className="leftTitle">邮件内容</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.content}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                  />
                </div>
              </div>
            </div>
          )
          break
        case ACTIONS_TYPE.CREATE_WORKSHEET:
          dom = (
            <div className="df mb20">
              <div className="w17b pr10 tar">决策操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'生成工单'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">工单类型</span>
                  <Input defaultValue={WorksheetTypeEnum[item.subjectJson.worksheetType]} />
                </div>
              </div>
            </div>
          )
          break
        case ACTIONS_TYPE.PUSH_ENGINE_LIST: {
          const { subjectJson, dataMap = [] } = item
          console.log('item--', item)
          if (dataMap?.length) {
            // 存在
          } else {
            for (const key in subjectJson) {
              if (Object.hasOwnProperty.call(subjectJson, key)) {
                const element = subjectJson[key]
                if (key.startsWith('dataMap.') && !key.endsWith('[script]')) {
                  dataMap.push({
                    key: key,
                    value: element,
                  })
                }
              }
            }
          }
          item.dataMap = dataMap
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.PUSH_ENGINE_LIST}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'推送引擎名单库'}
                  disabled
                />

                <div className="df mb5">
                  <span className="leftTitle">名单库编号</span>
                  <Input
                    style={{
                      width: '100%',
                    }}
                    defaultValue={item.subjectJson.listNo}
                  />
                </div>
                <div className="df mb5">
                  <div className="leftTitle">维度</div>
                  <div
                    style={{
                      width: '100%',
                    }}>
                    {dataMap?.map((dataMapItem, dataMapIndex) => {
                      console.log('dataMap', dataMap)
                      return (
                        <div key={dataMapItem.key}>
                          <Input
                            style={{
                              width: '50%',
                            }}
                            // options={state.bwList}
                            defaultValue={dataMapItem.key?.replace('dataMap.', '')}>
                            {/* {state[item.subjectJson.listNo]?.map((item) => (
                                  <Option key={item} value={'dataMap.' + item}>
                                    {item}
                                  </Option>
                                ))} */}
                          </Input>
                          <Input
                            style={{
                              width: '50%',
                            }}
                            showSearch
                            defaultValue={dataMapItem.value?.replace('$', '')}>
                            {/* {optionsList.map((item) => (
                                  <Option
                                    key={item.code}
                                    value={'$' + item.code}>{`${item.code} | ${item?.name}`}</Option>
                                ))} */}
                          </Input>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="df mb5">
                  <span className="leftTitle">录入描述</span>
                  <Input
                    rows={2}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    defaultValue={item.subjectJson.listHitDetail}
                  />
                </div>
                <Input
                  addonBefore="有效期"
                  defaultValue={
                    item.subjectJson.ttl
                      ? item.subjectJson.ttl == '-1d'
                        ? ''
                        : formatTime(item.subjectJson.ttl)
                      : ''
                  }
                  addonAfter={
                    <Tooltip
                      placement="topLeft"
                      title={
                        <>
                          <div>
                            决策操作设置名单永久有效期(代表截止时间为2099-12-31 23:59:59)，
                            <br />{' '}
                            若对应为counter名单库，在counter名单库下线之前，同步到counter名单库时永久对应有效期为50年(适配现counter名单库支持的最大时间)
                          </div>
                        </>
                      }>
                      <Select
                        defaultValue={
                          item.subjectJson.ttl == '-1d'
                            ? item.subjectJson.ttl
                            : unitList?.some((listItem) =>
                                item?.subjectJson.ttl?.includes(listItem)
                              )
                            ? item.subjectJson.ttl?.slice(-2)
                            : item.subjectJson.ttl?.slice(-1) || 'd'
                        }>
                        <Option value="mi">分</Option>
                        <Option value="hh">时</Option>
                        <Option value="d">天</Option>
                        <Option value="m">月</Option>
                        <Option value="y">年</Option>
                        <Option value="-1d">永久</Option>
                      </Select>
                    </Tooltip>
                  }
                />
                {/* 关联名单id */}
                <div className="df mb5" style={{ margin: '10px 0' }}>
                  <span className="leftTitle">关联名单id</span>
                  <TextArea
                    rows={2}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    defaultValue={item.subjectJson.relationId}
                    // 关联名单id change事件
                  />
                </div>

                {/* 扩展维度dom */}
                <div className="df mb5">
                  <div className="leftTitle">扩展维度</div>
                  <div
                    style={{
                      width: '100%',
                    }}>
                    {state?.dimensionList?.map((dataMapItem, dataMapIndex) => {
                      return (
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 5,
                            padding: 5,
                          }}
                          key={dataMapIndex}>
                          <div style={{ width: 100 }}>{dataMapItem?.label}</div>
                          <Input
                            placeholder={`请输入${dataMapItem?.desc}`}
                            defaultValue={
                              item?.subjectJson?.extDataMap
                                ? item?.subjectJson?.extDataMap[dataMapItem?.key]
                                : ''
                            }
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
          break
        }
        // 推送实时宽表
        case ACTIONS_TYPE.WIDE_TABLE:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.WIDE_TABLE}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'推送实时宽表'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">表名</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    disabled
                    defaultValue={item.subjectJson.tableName}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="df mb5">
                  <span className="leftTitle">入参</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['inputs']?.map((columnsItem, columnIndex) => {
                      const childData = state.wideTableList.filter((varItem) => {
                        return varItem.value == item.subjectJson.tableName
                      })
                      return (
                        <div
                          key={`${item.subjectJson.tableName}-${columnsItem.columnName}-${index}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            disabled
                            style={{ width: '250px' }}
                            options={childData[0]?.inputs}
                            defaultValue={columnsItem.columnName}></Select>
                          <Select
                            disabled
                            style={{ width: '50%', marginLeft: '3px' }}
                            defaultValue={columnsItem.columnValue}></Select>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="df mb5">
                  <span className="leftTitle">出参</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['outputs']?.map((columnsItem, columnIndex) => {
                      const childData = state.wideTableList.filter((varItem) => {
                        return varItem.value == item.subjectJson.tableName
                      })
                      return (
                        <div
                          key={`${item.subjectJson.tableName}-${columnsItem.columnName}-${index}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            disabled
                            style={{ width: '250px' }}
                            options={childData[0]?.outputs}
                            defaultValue={columnsItem.columnName}></Select>
                          <Select
                            disabled
                            style={{ width: '50%', marginLeft: '3px' }}
                            defaultValue={columnsItem.columnValue}></Select>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
          break
        // 推送实时变量
        case ACTIONS_TYPE.PUSH_VARIABLE:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.PUSH_VARIABLE}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'推送实时变量'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">表名</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    disabled
                    defaultValue={item.subjectJson.tableName}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="df mb5">
                  <span className="leftTitle">列数据</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['columns']?.map((columnsItem, columnIndex) => {
                      const childData = state.varList.filter((varItem) => {
                        return varItem.value == item.subjectJson.tableName
                      })
                      return (
                        <div
                          key={`${item.subjectJson.tableName}-${columnsItem.columnName}-${index}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            disabled
                            style={{ width: '250px' }}
                            options={childData[0]?.columns}
                            defaultValue={columnsItem.columnName}></Select>
                          <Select
                            disabled
                            style={{ width: '50%', marginLeft: '3px' }}
                            defaultValue={columnsItem.columnValue}></Select>
                          {columnsItem?.columnName === 'data_key' && (
                            <Checkbox
                              defaultChecked={columnsItem.splitKey}
                              style={{
                                marginLeft: '10px',
                                marginTop: '2px',
                                verticalAlign: 'middle',
                              }}
                              disabled={true}>
                              拆
                            </Checkbox>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
          break
        // 自动定性且录黑 决策子流dom处理
        case ACTIONS_TYPE.OFFLINE_AUTO_WORKSHEET: {
          const { subjectJson } = item
          const enumData = state?.blackTypeList
          const enumObject = enumData.reduce((result, item) => {
            result[item.key] = item.label
            return result
          }, {})
          const filteredColumnsA = item?.subjectJson?.columns.filter(
            (column) => column.columnName === 'judgeType' && column.columnValue === 'A'
          )
          const filteredColumnsM = item?.subjectJson?.columns.filter(
            (column) => column.columnName === 'judgeType' && column.columnValue === 'M'
          )
          console.log('filteredColumnsA--', filteredColumnsA, filteredColumnsM)
          if (filteredColumnsA.length > 0) {
            const newColumns = item?.subjectJson?.columns.filter(
              (column) => !(column.columnName === 'judgeType' && column.columnValue === 'A')
            )
            item.subjectJson = { columns: newColumns, judgeType: '自动定性' }
          } else if (filteredColumnsM.length > 0) {
            const newColumns = item?.subjectJson?.columns.filter(
              (column) => !(column.columnName === 'judgeType' && column.columnValue === 'M')
            )
            item.subjectJson = { columns: newColumns, judgeType: '生成工单' }
          }
          console.log('item---', item)

          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.OFFLINE_AUTO_WORKSHEET}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'自动定性且录黑服务'}
                  disabled
                />
                <div className="df mb5">
                  <span className="leftTitle">表名</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    disabled
                    defaultValue={item.subjectJson.judgeType}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="df mb5">
                  <span className="leftTitle">列数据(必填项)</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['columns']
                      .filter((item) => !item.columnName.includes('blackListData'))
                      ?.map((columnsItem, columnIndex) => {
                        return (
                          <div
                            key={`${item.subjectJson.judgeType}-${columnsItem?.columnName}-${columnIndex}`}
                            className="df">
                            <Select
                              placeholder="请选择"
                              disabled
                              style={{ width: '250px' }}
                              defaultValue={columnsItem?.columnName}
                            />
                            <div className="w250 ml3">
                              {columnsItem?.columnName === 'blackRemark' ||
                              columnsItem?.columnName === 'riskLevel' ? (
                                <Input disabled defaultValue={columnsItem.columnValue} />
                              ) : columnsItem?.columnName === 'blackType' ? (
                                <Select
                                  style={{ width: '100%' }}
                                  disabled
                                  defaultValue={enumObject[columnsItem?.columnValue]}></Select>
                              ) : (
                                <Select
                                  disabled
                                  style={{ width: '100%' }}
                                  defaultValue={columnsItem.columnValue}></Select>
                              )}
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
                {/* 列数据2  blackColumns*/}
                {item?.subjectJson['columns']?.filter((item) =>
                  item.columnName.includes('blackListData')
                )?.length > 0 && (
                  <div className="df mb5">
                    <div className="leftTitle">录黑内容</div>
                    <div
                      style={{
                        width: '100%',
                      }}
                      className="w100b infoBorderColor p5">
                      {item?.subjectJson['columns']
                        ?.filter((item) => item.columnName.includes('blackListData'))
                        ?.map((columnsItem, columnIndex) => {
                          return (
                            <div
                              key={`${item.subjectJson.judgeType}-${columnsItem.columnName}-${columnIndex}`}
                              className="df">
                              <Select
                                defaultValue={
                                  columnsItem?.columnName?.split('.')?.length > 1
                                    ? columnsItem?.columnName?.split('.')[1]
                                    : columnsItem?.columnName
                                }
                                disabled
                                style={{ width: '250px' }}></Select>

                              <div className="w250 ml3">
                                <Select
                                  disabled
                                  style={{ width: '100%' }}
                                  defaultValue={columnsItem?.columnValue}></Select>
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
          break
        }
        case ACTIONS_TYPE.MERCHANT_DISPOSAL:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.MERCHANT_DISPOSAL}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'商户综合处置服务'}
                  disabled
                />
                <div className="df mb5">
                  <span className="leftTitle">列数据</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['columns']?.map((columnsItem, columnIndex) => {
                      return (
                        <div key={`${columnsItem.columnName}-${index}`} className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            disabled
                            style={{ width: '250px' }}
                            defaultValue={columnsItem.columnName}
                            options={state.merchantList}></Select>
                          <div className="w250 ml3">
                            <Select
                              disabled
                              style={{ width: '100%' }}
                              defaultValue={columnsItem.columnValue}></Select>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
          break
        default:
          dom = ''
          break
      }
      return dom
    })
    return actionDom
  }
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { nodeData },
    } = currentNode
    //await drawFormRef.current.validateFields()
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      //路由节点的处理
      let result = await myGraphRef.current.getGraphData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="wsbs">{result.message.join('\n\r')}</div>,
        })
        return
      }
      const param = drawFormRef.current.getFieldValue()
      //更新节点中数据
      const id = defaultId + 1
      flowChart.updateNodeData(nodeId, {
        name: `${nodeData.type}_${id}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
      })
      setDefaultId(id)
    } else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理
      let isNotEmpty = true
      const param = drawFormRef.current.getFieldValue()
      const { desc, result, riskLevel, codes, actions = [] } = param
      actions.forEach((item) => {
        for (let key in item.subjectJson) {
          if (!item.subjectJson[key]) {
            isNotEmpty = false
          }
        }
      })
      if (!isNotEmpty) {
        warning({
          title: `决策操作项不可为空`,
          content: `决策操作项不可为空，请检查决策配置`,
        })
        return
      }
      //更新节点上文本
      //flowChart.updateNodeContent(nodeId, param.desc)
      const id = defaultId + 1
      flowChart.updateNodeData(nodeId, {
        name: `${nodeData.type}_${id}`,
        desc,
        result,
        riskLevel,
        codes,
        actions,
      })
      setDefaultId(id)
    }
    onClose()
  }

  const handleActionSearch = debounce(async (value) => {
    // if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions()
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)

  useAsyncEffect(async () => {
    // 量少,不用模糊搜索了,直接全量
    await handleActionSearch('')
  }, [])
  return (
    <div className={styles.fmDetails}>
      <Card title="基本信息" bordered={false}>
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '决策子流名称',
              dataIndex: 'treeNo',
            },
            {
              title: '决策子流描述',
              dataIndex: 'treeDesc',
            },
            {
              title: '接入点',
              dataIndex: 'epNos',
            },
            {
              title: '选择器名称',
              dataIndex: 'selectorNo',
            },
            {
              title: '所属主决策流',
              dataIndex: 'masterDecisionFlowNo',
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.DECISION_TREE} />}>
        <Row>
          <Col span={24} style={{ paddingBottom: '30px' }}>
            {/* 画布自适应 */}
            <div
              style={{
                width: '100%',
                height: '500px',
                flex: 1,
                display: 'flex',
                border: '1px solid #eaeaea',
              }}>
              <div id="flow-strategy" style={{ flex: 1 }}></div>
            </div>
          </Col>
        </Row>
      </Card>
      <Drawer
        title="路由节点详情"
        width={'70%'}
        destroyOnClose={true}
        onClose={onClose}
        open={visible}
        // bodyStyle={{ paddingBottom: 80 }}
        // extra={
        // }
      >
        <Form
          ref={drawFormRef}
          onFinish={onOK}
          initialValues={{
            ...currentNode.data.busiData,
          }}>
          <div className="fwb mb10">基本信息</div>
          <Row gutter={16} className={styles.borderBottom1}>
            <Col span={12}>
              <Form.Item name="name" label="节点名称">
                <Input readOnly placeholder="节点名称自动生成" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="desc"
                label="节点描述"
                rules={[{ required: true, message: '请输入节点描述' }]}>
                <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
              </Form.Item>
            </Col>
          </Row>
          <div className="fwb mb10">配置信息</div>
          <Col span={24}>
            <GraphView
              graphRef={myGraphRef}
              id="graph-strategy"
              masterFlowNo={details.masterDecisionFlowNo}
              graphData={currentNode.data.busiData.expressionJson}
              highlightID={[]}
              className={'mih500  w100b'}
            />
          </Col>
          <div className="jcfe mt10 df">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            {/* <Button type="primary" htmlType="submit">
              确定
            </Button> */}
          </div>
        </Form>
      </Drawer>

      <Drawer
        title={<b>决策节点详情</b>}
        width={'50%'}
        destroyOnClose={true}
        onClose={onClose}
        open={deciVisible}>
        <Form
          ref={drawFormRef}
          onFinish={onOK}
          initialValues={{
            ...currentNode.data.busiData,
            pushActionCodes: currentNode.data.busiData?.pushActionCodes || undefined,
          }}>
          <div className="fwb mb10">基本信息</div>
          <Col span={24}>
            <Form.Item name="name" label="节点名称" {...customLayout}>
              <Input readOnly placeholder="节点名称自动生成" />
            </Form.Item>
          </Col>
          <Col span={24} className={styles.borderBottom1}>
            <Form.Item
              {...customLayout}
              name="desc"
              label="节点描述"
              rules={[{ required: true, message: '请输入节点描述' }]}>
              <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          <div className="fwb mb10">配置信息</div>
          <Col span={24}>
            {decisionTable && decisionTable?.length > 0 ? (
              <Form.Item
                {...customLayout}
                name="result"
                label="决策结果"
                rules={[{ required: true, message: '请选择决策结果' }]}>
                <Radio.Group>
                  {decisionTable?.map((v) => {
                    return (
                      <Radio value={v.code} key={v.code + v.name}>
                        {v.name}
                      </Radio>
                    )
                  })}
                </Radio.Group>
              </Form.Item>
            ) : (
              <Form.Item
                {...customLayout}
                name="result"
                label="决策结果"
                rules={[{ required: true, message: '请选择决策结果' }]}>
                <span style={{ color: 'red' }}>
                  {' '}
                  该接入点下未配置决策分，请先去决策分管理配置。
                </span>
              </Form.Item>
            )}
          </Col>
          <Col span={24}>
            <Form.Item
              {...customLayout}
              name="riskLevel"
              label="决策分"
              rules={[{ required: true, message: '请输入决策分' }]}>
              <Input
                placeholder="请输入决策分"
                addonAfter={
                  <Popover content={riskLevelContent} title="分值说明">
                    <ExclamationCircleOutlined className="ml10" />
                  </Popover>
                }
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item {...customLayout} name="codes" label="决策码">
              <TreeSelect
                showSearch
                treeNodeFilterProp="title"
                allowClear
                dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                treeData={treeData}
                placeholder="请选择决策码"
                multiple
                treeDefaultExpandAll
              />
            </Form.Item>
          </Col>
          {platform == platformEnum.NSE && isCanOption(roles, ['B00000252']) && (
            // <Col span={24}>
            //   <div className="desc">
            //     <Popover content={<ActionContent />} title="输入说明">
            //       脚本说明
            //     </Popover>
            //   </div>
            //   {renderActions(currentNode.data.busiData.actions)}

            // </Col>
            <>
              <Col span={24}>
                <Form.Item label="Action配置编号:" name="pushActionCodes">
                  <Select
                    placeholder="请输入关键字搜索"
                    showSearch
                    style={{ width: '100%' }}
                    // onSearch={handleActionSearch}
                    allowClear
                    options={actionsList}
                    // fieldNames={{ label: 'code', value: 'code' }}
                    mode="multiple"></Select>
                </Form.Item>
              </Col>
            </>
          )}

          <div className="jcfe mt10 df pa b0 r10">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            {/* <Button type="primary" htmlType="submit">
              确定
            </Button> */}
          </div>
        </Form>
      </Drawer>

      <CommonHistoryList
        historyType="DECISION_TREE"
        ruleNo={details.treeNo}
        editAuth={isCanOption(roles, ['nse_decision_tree:edit', 'B00000051'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/flow/deciTree')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

function mapStateToProps(state) {
  const {
    eventPoint,
    decisionCodeList: { treeData },
  } = state.common
  return { eventPoint, treeData }
}
export default connect(mapStateToProps)(DetailsView)
