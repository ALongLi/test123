import { viewEvent } from '@/services/event-query'
import { InfoCircleOutlined } from '@ant-design/icons'
import {
  Badge,
  Button,
  Card,
  Col,
  Collapse,
  Divider,
  Drawer,
  Popover,
  Radio,
  Row,
  Spin,
  Table,
  Tag,
  Timeline,
} from 'antd'
import React, { useEffect, useState } from 'react'
import { isCanOption } from '@/utils/member'
import FastRule from '../FastRule'
// import './index.ctc.css'
import './index.scss'

// DF: '决策流',
// DT: '决策树',
// RS: '识别树',
// RL: '规则集',
// DR: '深度规则',
// }

const { Panel } = Collapse
const AllPanelKey = ['']

export default function Index(props) {
  const [eventQueryRiskDetailMap, setEventQueryRiskDetailMap] = useState({})
  const [traceLogTmLnNodes, setTraceLogTmLnNodes] = useState(null)
  const [openPanels, setOpenPanels] = useState([])
  // const [currentDomain, setCurrentDomain] = useState({111:Object.keys(eventQueryRiskDetailMap)[0] || ''})
  // const [currentDomain, setCurrentDomain] = useState(Object.keys(eventQueryRiskDetailMap)[0] || '')
  const [currentDomain, setCurrentDomain] = useState('')
  // const [isModalVisible, setIsModalVisible] = useState(false)
  const [drawerSyncVisible, setDrawerSyncVisible] = useState(false)
  const [drawerAsyncVisible, setDrawerAsyncVisible] = useState(false)
  const [loading, setLoading] = useState(true)
  const [testDom, setTestDom] = useState()

  console.log({ 22222: currentDomain })
  // const treeData = generateTree(details, [])

  const domainChange = (e) => {
    const val = e.target.value
    setCurrentDomain(val)
    console.log({ 10101: currentDomain })
  }

  useEffect(() => {
    ;(async () => {
      const searchParams = new URL(location.href).searchParams
      const eventId = searchParams.get('eventId') || ''
      const bypass = searchParams.get('bypass') || 'false'
      // const eventId ="b9493e74-d817-4b3f-ade0-7a55fd201db4"

      const { body: deepSnapshot } = await viewEvent(eventId)
      console.log({ deepSnapshot: deepSnapshot })
      setTraceLogTmLnNodes(deepSnapshot?.traceLogTmLnNodes || {})
      setEventQueryRiskDetailMap(deepSnapshot?.eventQueryRiskDetailMap || {})
      setCurrentDomain(Object.keys(deepSnapshot?.eventQueryRiskDetailMap)?.[0] || '')
      setOpenPanels(AllPanelKey)
    })()
  }, [])

  useEffect(() => {
    // requestAnimationFrame,requestIdleCallback
    requestIdleCallback(
      () => {
        const dom = traceLogTmLnNodes?.map((item, index) => {
          var Str = item.data.logPrefix
          var pos1 = Str.lastIndexOf('[')
          var pos2 = Str.lastIndexOf(']')
          var anChorStr = Str.substring(pos1 + 1, pos2)
          if (Str.match('观察引擎')) {
            return <></>
          }
          return (
            <Timeline.Item
              key={item.dataIndex + item.data.logPrefix}
              id={anChorStr}
              style={{ marginTop: '5px', paddingTop: '3px' }}>
              <span>{item.data.logPrefix + '[' + item.data.ip + ']'}</span>
              <div>
                <span className={item.usage >= 1000 ? 'time-consum-err' : 'time-consum'}>
                  耗时:{item.usage}ms
                </span>
                <span>{item.data.createdAt + ' - ' + item.data.committedAt}</span>
              </div>
              {item.data.traceLoggerData &&
                renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix)}
              {/* <Collapse activeKey={openPanels} onChange={setOpenPanels}>
              <Panel header={<span>{item.data.logPrefix +'['+item.data.ip+']'}</span>} key={item.data.logPrefix}>
                <div>{'\n'+item.data.createdAt+' - '+item.data.committedAt}</div>
                {item.data.traceLoggerData && renderTraceLoggerDataList(item.data.traceLoggerData)}
              </Panel>
            </Collapse> */}
              {item.nodes && renderTimeLine(item.nodes, anChorStr, 'sync')}
            </Timeline.Item>
          )
        })
        setTestDom(<Timeline>{dom}</Timeline>)
      }
      // { timeout: 10 }
    )
  }, [traceLogTmLnNodes?.length])

  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  })

  const flowcontent = (item) => {
    return (
      <div>
        <p>名称 : {item.flowId}</p>
        <p>类型 : {item.flowType}</p>
        <p>耗时 : {item.timeUsage}ms</p>
      </div>
    )
  }

  const columnsDeci = [
    {
      title: '指标描述',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '指标值',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '异常类型',
      //dataIndex: IndicatorMap.get('exceptionType'),
      dataIndex: 'exceptionType',
      key: 'exceptionType',
    },
    {
      title: '耗时',
      dataIndex: 'timeUsage',
      key: 'timeUsage',
    },
  ]

  const columnsRoute = [
    {
      title: '条件描述',
      dataIndex: 'alias',
      key: 'alias',
    },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'desc',
      key: 'desc',
    },
    {
      title: '属性值',
      dataIndex: 'value',
      key: 'value',
    },
  ]
  const routeNodeContent = (item) => {
    return (
      <div className="popover_width">
        <Divider orientation="left">基本信息</Divider>
        <Row className="row_word_wrap" gutter={[8, 10]}>
          <Col className="gutter-row table_font_weight" span={4}>
            节点名称 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeId}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            节点类型 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeType}
          </Col>

          <Col className="gutter-row table_font_weight" span={4}>
            描述 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeDesc}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            耗时 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.timeUsage || item.usageTime}ms
          </Col>
        </Row>

        <Divider orientation="left">配置信息</Divider>
        <Table
          scroll={{ y: 200 }}
          dataSource={Object.values(item.eventQueryPropertyResults)}
          columns={columnsRoute}></Table>
      </div>
    )
  }

  const routeNodeTreeContent = (item) => {
    return (
      <div className="popover_width">
        <Divider orientation="left">基本信息</Divider>
        <Row className="row_word_wrap" gutter={[8, 10]}>
          <Col className="gutter-row table_font_weight" span={4}>
            节点名称 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeId}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            节点类型 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeType}
          </Col>

          <Col className="gutter-row table_font_weight" span={4}>
            描述 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeDesc}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            耗时 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.usageTime}ms
          </Col>
        </Row>

        <Divider orientation="left">配置信息</Divider>
        <Table
          scroll={{ y: 200 }}
          dataSource={Object.values(item.eventQueryPropertyResults)}
          columns={columnsRoute}></Table>
      </div>
    )
  }

  const deciMainFlowContent = (item) => {
    console.log(item.indicatorResults)
    console.log(Object.values(item.indicatorResults))
    return (
      <div className="popover_width">
        <Divider orientation="left">基本信息</Divider>
        <Row className="row_word_wrap" gutter={[8, 10]}>
          <Col className="gutter-row table_font_weight" span={4}>
            节点名称 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeId}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            节点类型 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeType}
          </Col>

          <Col className="gutter-row table_font_weight" span={4}>
            描述 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeDesc}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            流名称 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.flowId}
          </Col>

          <Col className="gutter-row table_font_weight" span={4}>
            流类型 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.flowType}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            耗时 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.timeUsage}ms
          </Col>
        </Row>
        <Divider orientation="left">决策指标</Divider>
        <Table
          scroll={{ y: 200 }}
          dataSource={Object.values(item.indicatorResults)}
          columns={columnsDeci}
        />
      </div>
    )
  }
  const nodecontent = (item) => {
    if (item.leftValue != null) {
      return (
        <div className="row_word_wrap">
          <p>节点名称 : {item.nodeId}</p>
          <p>节点类型 : {item.nodeType}</p>
          <p>描述：{item.nodeDesc}</p>
          <p>耗时 : {item.timeUsage}ms</p>
          <p>配置信息左值：{item.leftValue}</p>
        </div>
      )
    } else {
      return (
        <div className="row_word_wrap">
          <p>节点名称 : {item.nodeId}</p>
          <p>节点类型 : {item.nodeType}</p>
          <p>描述：{item.nodeDesc}</p>
          <p>耗时 : {item.timeUsage}ms</p>
        </div>
      )
    }
  }

  const treenodecontent = (item) => {
    if (item.leftValue != null) {
      return (
        <div className="row_word_wrap">
          <p>节点名称 : {item.nodeId}</p>
          <p>节点类型 : {item.nodeType}</p>
          <p>节点描述 : {item.nodeDesc}</p>
          <p>耗时 : {item.usageTime}ms</p>
          <p>配置信息左值：{item.leftValue}</p>
        </div>
      )
    } else {
      return (
        <div className="row_word_wrap">
          <p>节点名称 : {item.nodeId}</p>
          <p>节点类型 : {item.nodeType}</p>
          <p>节点描述 : {item.nodeDesc}</p>
          <p>耗时 : {item.usageTime}ms</p>
        </div>
      )
    }
  }

  const columnsRule = [
    {
      title: '规则名称',
      dataIndex: 'ruleName',
      key: 'ruleName',
    },
    {
      title: '风险分',
      dataIndex: 'ruleLevel',
      key: 'ruleLevel',
    },
    {
      title: '风险码',
      dataIndex: 'ruleCode',
      key: 'ruleCode',
    },
  ]

  const ruleSetNodeContent = (item) => {
    return (
      <div className="popover_width">
        <Divider orientation="left">基本信息</Divider>
        <Row className="row_word_wrap" gutter={[8, 10]}>
          <Col className="gutter-row table_font_weight" span={4}>
            节点名称 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeId}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            节点类型 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeType}
          </Col>

          <Col className="gutter-row table_font_weight" span={4}>
            描述 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.nodeDesc}
          </Col>
          <Col className="gutter-row table_font_weight" span={4}>
            耗时 :
          </Col>
          <Col className="gutter-row" span={8}>
            {item.usageTime}ms
          </Col>
        </Row>

        <Divider orientation="left">规则信息</Divider>
        <Table
          scroll={{ y: 200 }}
          dataSource={Object.values(item.eventQueryRuleResults)}
          columns={columnsRule}></Table>
      </div>
    )
  }

  // 渲染选择器
  const renderSelect = (selectornode, domain, executeEngine) => {
    const dom = selectornode.flowSelectorNodeResults.map((item, index) => {
      if (item.nodeId.match('RO')) {
        return (
          <div className="mr25 flex items-center selectBoder p10 float-left bgc1" key={item.nodeId}>
            <span>{item.nodeDesc + ' '}</span>
            {renderBadgeTimeUsage(item)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + item.nodeDesc + domain + executeEngine}
              style={{ marginLeft: '3px' }}>
              Log
            </a>
            <Popover
              content={routeNodeContent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      } else if (item.nodeId.match('RT')) {
        return (
          <div className="mr25 flex items-center selectBoder p10 float-left bgc5" key={item.nodeId}>
            <span>{item.nodeDesc + ' '}</span>
            {renderBadgeTimeUsage(item)}
            <Popover
              content={nodecontent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      } else {
        return (
          <div
            className="mr25 flex items-center selectBoder p10 float-left maindeciflownode_color"
            key={item.nodeId}>
            <span
              style={{ color: 'blue', cursor: 'pointer', fontWeight: '600' }}
              onClick={() => {
                window.open(
                  `/flow/deciFlow/detailsView?ruleNo=${item.nodeDesc}&ruleVersion=${item.flowVersion}`
                )
              }}>
              {item.nodeDesc + ' '}
            </span>
            {renderBadgeTimeUsage(item)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + item.nodeDesc + domain + executeEngine}
              style={{ marginLeft: '3px' }}>
              Log
            </a>
            <Popover
              content={deciMainFlowContent(item)}
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      }
    })

    return (
      <div className="mb25 pb15 selectBoder bgcwhite">
        <div className="flowwrapper">
          <Tag color="#108ee9">选择器</Tag>
        </div>
        <div className="flex items-center">
          <a
            className="pl8 pt6 pb10"
            style={{ color: 'blue', cursor: 'pointer', fontWeight: '600' }}
            onClick={() => {
              window.open(
                `/flow/selector/detailsView?ruleNo=${selectornode.flowId}&ruleVersion=${selectornode.flowVersion}`
              )
            }}>
            {selectornode.flowId + ' '}
          </a>
          {renderOuterBadge(selectornode)}
          <a
            className="LogButton"
            onClick={() => {
              showDrawer(executeEngine)
            }}
            href={'#' + selectornode.flowId + domain + executeEngine}
            style={{ marginLeft: '3px', marginBottom: '5px' }}>
            Log
          </a>
          <Popover
            content={flowcontent(selectornode)}
            title="详细信息"
            trigger="hover"
            color="#fcf6db"
            getPopupContainer={(triggerNode) => {
              return triggerNode.parentNode
            }}>
            <InfoCircleOutlined twoToneColor="#0049b0" className="infocircleout_css" />
          </Popover>
        </div>
        <div className="flex justify-center">{dom}</div>
      </div>
    )
  }

  const renderwrapper = (item) => {
    if (item.nodeType == '决策子流节点') {
      return (
        <div className="flowwrapper">
          <Tag color="#08979C">决策节点</Tag>
        </div>
      )
    } else
      return (
        <div className="flowwrapper">
          <Tag color="#935BE7">识别节点</Tag>
        </div>
      )
  }
  //渲染识别节点
  const renderMainFlowNodeResult = (decisionflownode, domain, executeEngine) => {
    // 识别节点包含自己的信息和 多条识别树
    const dom = decisionflownode.map((item, index) => {
      return (
        <div className="mb15 pb10 selectBoder bgcwhite2" key={item.nodeId}>
          {renderwrapper(item)}
          <div className="flex items-center ">
            <span className="pl8 pt6 pb10">{item.nodeDesc + ' '}</span>
            {renderOuterBadge(item)}
            <Popover
              content={nodecontent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircleout_css" />
            </Popover>
          </div>
          <div className="">
            {renderIdentificationTree(item.identificationflowList, domain, executeEngine)}
          </div>
        </div>
      )
    })
    return <div>{dom}</div>
  }

  //渲染识别节点中所有识别树/决策树
  const renderIdentificationTree = (item, domain, executeEngine) => {
    const dom = item.map((treeitem, index) => {
      return (
        <div className="pb8 selectBoder treecolor treenode_margin" key={treeitem.flowId}>
          <div className="flex items-center">
            <a
              className="pl8 pt6 pb10"
              style={{ color: 'blue', cursor: 'pointer', fontWeight: '600' }}
              onClick={() => {
                if (treeitem.flowType.match('识别子流')) {
                  window.open(
                    `/flow/recognition/detailsView?ruleNo=${treeitem.flowId}&ruleVersion=${treeitem.flowVersion}`
                  )
                } else {
                  window.open(
                    `/flow/deciTree/detailsView?ruleNo=${treeitem.flowId}&ruleVersion=${treeitem.flowVersion}`
                  )
                }
              }}>
              {treeitem.flowId + ' '}
            </a>
            {renderOuterBadge(treeitem)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + treeitem.flowId + domain + executeEngine}
              style={{ marginLeft: '3px', marginBottom: '5px' }}>
              Log
            </a>
            <Popover
              content={flowcontent(treeitem)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircleout_css" />
            </Popover>
          </div>
          <div className="flex justify-center">
            {renderRouteNode(treeitem, domain, executeEngine)}
          </div>
        </div>
      )
    })
    return <div>{dom}</div>
  }

  const renderRouteNode = (item, domain, executeEngine) => {
    const dom = item.identificationFlowNodeList.map((item, index) => {
      if (item.nodeId.match('RO')) {
        return (
          <div className="m10 flex items-center p10 selectBoder float-left bgc1 " key={item.nodeId}>
            <span className=".desc " href={'#' + item.nodeDesc + domain}>
              {item.nodeDesc + ' '}
            </span>
            {renderBadge(item)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + item.nodeDesc + domain + executeEngine}
              style={{ marginLeft: '3px' }}>
              Log
            </a>
            <Popover
              content={routeNodeTreeContent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      } else if (item.nodeId.match('DI')) {
        return (
          <div className="m10 flex items-center p10 selectBoder float-left bgc3" key={item.nodeId}>
            <span href={'#' + item.nodeDesc + domain}>{item.nodeDesc + ' '}</span>
            {renderBadge(item)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + item.nodeDesc + domain + executeEngine}
              style={{ marginLeft: '3px' }}>
              Log
            </a>
            <Popover
              content={treenodecontent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      } else if (item.nodeId.match('DE')) {
        return (
          <div className="m10 flex items-center p10 selectBoder float-left bgc4" key={item.nodeId}>
            <span href={'#' + item.nodeDesc + domain}>{item.nodeDesc + ' '}</span>
            {renderBadge(item)}
            {renderRiskLevel(item)}
            {renderRiskResult(item.riskResult)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + item.nodeDesc + domain + executeEngine}
              style={{ marginLeft: '3px' }}>
              Log
            </a>
            <Popover
              content={treenodecontent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      } else if (item.nodeId.match('RT')) {
        return (
          <div className="m10 flex items-center p10 selectBoder float-left bgc5" key={item.nodeId}>
            <span href={'#' + item.nodeDesc + domain}>{item.nodeDesc + ' '}</span>
            {renderBadge(item)}
            <Popover
              content={treenodecontent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      } else {
        //RuleSet
        return (
          <div className="m10 flex items-center p10 selectBoder float-left bgc2" key={item.nodeId}>
            <span
              style={{ color: 'blue', cursor: 'pointer', fontWeight: '600' }}
              onClick={() => {
                window.open(
                  `/strategy-manage/rule-depths/detailsView?ruleNo=${item.ruleSetId}&ruleVersion=${item.ruleSetVersion}`
                )
              }}>
              {item.nodeDesc + ' '}
            </span>
            {renderBadge(item)}
            <a
              className="LogButton"
              onClick={() => {
                showDrawer(executeEngine)
              }}
              href={'#' + item.nodeDesc + domain + executeEngine}
              style={{ marginLeft: '3px' }}>
              Log
            </a>
            <Popover
              content={ruleSetNodeContent(item)}
              title="详细信息"
              trigger="hover"
              color="#fcf6db"
              getPopupContainer={(triggerNode) => {
                return triggerNode.parentNode
              }}>
              <InfoCircleOutlined twoToneColor="#0049b0" className="infocircle_css" />
            </Popover>
          </div>
        )
      }
    })
    return <div>{dom}</div>
  }

  const renderRoute = () => {
    var pos1 = currentDomain?.indexOf('(')
    var pos2 = currentDomain?.indexOf(')')
    var domain = currentDomain?.substring(pos1 + 1, pos2)
    var executeEngine = 'sync'
    if (currentDomain.match('观察')) {
      executeEngine = 'async'
    }

    if (eventQueryRiskDetailMap[currentDomain].inAuthDomains == true) {
      return (
        <>
          {renderSelect(eventQueryRiskDetailMap[currentDomain].selectorNode, domain, executeEngine)}
          {renderMainFlowNodeResult(
            eventQueryRiskDetailMap[currentDomain].mainDecisionFlowNodeList,
            domain,
            executeEngine
          )}
        </>
      )
    } else {
      return (
        <>
          <p>{eventQueryRiskDetailMap[currentDomain].riskResult.riskResult}</p>
          <p>{eventQueryRiskDetailMap[currentDomain].riskResult.riskLevel}</p>
        </>
      )
    }
  }

  const renderBadge = (item) => {
    if (item.usageTime < 100) {
      return (
        <Badge
          count={item.usageTime + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: '#52c41a', margin: '0 0 0 2px' }}
        />
      )
    } else if (item.usageTime >= 100 && item.usageTime < 300) {
      return (
        <Badge
          count={item.usageTime + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: 'orange', margin: '0 0 0 2px' }}
        />
      )
    } else {
      return (
        <Badge
          count={item.usageTime + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: '#f50', margin: '0 0 0 2px' }}
        />
      )
    }
  }

  const renderBadgeTimeUsage = (item) => {
    if (item.timeUsage < 100) {
      return (
        <Badge
          count={item.timeUsage + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: '#52c41a', margin: '0 0 0 2px' }}
        />
      )
    } else if (item.timeUsage >= 100 && item.timeUsage < 300) {
      return (
        <Badge
          count={item.timeUsage + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: 'orange', margin: '0 0 0 2px' }}
        />
      )
    } else {
      return (
        <Badge
          count={item.timeUsage + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: '#f50', margin: '0 0 0 2px' }}
        />
      )
    }
  }

  const renderOuterBadge = (item) => {
    if (item.timeUsage < 100) {
      return (
        <Badge
          count={item.timeUsage + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: '#52c41a', margin: '0 0 4px 2px' }}
        />
      )
    } else if (item.timeUsage >= 100 && item.timeUsage < 300) {
      return (
        <Badge
          count={item.timeUsage + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: 'orange', margin: '0 0 4px 2px' }}
        />
      )
    } else {
      return (
        <Badge
          count={item.timeUsage + 'ms'}
          overflowCount={300}
          size="small"
          showZero
          style={{ backgroundColor: '#f50', margin: '0 0 4px 2px' }}
        />
      )
    }
  }

  const renderRiskLevel = (item) => {
    if (item.riskResult.riskResult == '拒绝')
      return (
        <Badge
          count={item.riskResult.riskLevel}
          overflowCount={500}
          size="small"
          showZero
          style={{ backgroundColor: '#f50', margin: '0 0 0 3px' }}
        />
      )
    else
      return (
        <Badge
          count={item.riskResult.riskLevel}
          overflowCount={500}
          size="small"
          showZero
          style={{ backgroundColor: '#52c41a', margin: '0 0 0 3px' }}
        />
      )
  }

  const renderRiskResult = (item) => {
    if (item.riskResult == '拒绝')
      return (
        <div className="pl10">
          <span style={{ color: '#f50', padding: '3px', fontWeight: 'bold' }}>
            {item.riskResult}
          </span>
        </div>
      )
    else
      return (
        <div className="pl10">
          <span style={{ color: '#52c41a', padding: '3px', fontWeight: 'bold' }}>
            {item.riskResult}
          </span>
        </div>
      )
    //return <Badge text={item.riskResult} status={'success'} />
  }

  const renderTraceLoggerDataList = (items, logPrefix) => {
    const dom = items.map((item, index) => {
      return <div key={index + logPrefix}>{item}</div>
    })
    const isshow = isCanOption(props.roles, ['risk_event_feature:view'])
    return (
      <div
        className="traceLoggerBorder"
        style={{ display: 'block' }}
        //  style={{ display: isshow ? 'block' : null }}
      >
        {dom}
      </div>
    )
  }

  const getPanelColor = (item) => {
    if (item.match('选择器')) {
      return '#108ee9'
    } else if (item.match('识别树')) {
      return '#935BE7'
    } else if (item.match('决策树')) {
      return '#08979C'
    } else if (item.match('规则集节点')) {
      return '#FA5C14'
    } else if (item.match('路由节点')) {
      return '#46D024'
    } else {
      return 'black'
    }
  }

  const showDrawer = (execEngine) => {
    if (execEngine == 'sync') setDrawerSyncVisible(true)
    else setDrawerAsyncVisible(true)
  }

  const showAsyncDrawer = () => {
    setDrawerAsyncVisible(true)
  }

  const onClose = (event) => {
    if (event.currentTarget.className == 'ant-drawer-close') {
      setDrawerSyncVisible(false)
      setDrawerAsyncVisible(false)
    }
    if (
      document.querySelector('.ant-drawer-open .ant-drawer-content-wrapper').contains(event.target)
    )
      return
    if (drawerSyncVisible == true || drawerAsyncVisible == true) {
      if (!event?.target?.className.match('LogButton')) {
        setDrawerSyncVisible(false)
        setDrawerAsyncVisible(false)
      }
    }
  }

  const renderTimeLine = (nodes, domain, execEngine) => {
    const dom = nodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      if (pos1 > 1 && Str[pos1 - 1] == '[') {
        // 决策子流中存在节点描述为‘[200,300)’ 这种情况会导致原来的超链接方式失效
        pos1 = pos1 - 1
      }
      var anChorStr = Str.substring(pos1 + 1, pos2)
      if (Str.match('风险域')) {
        domain = anChorStr
      }
      if (index == 0) {
        return (
          <Timeline.Item
            key={item.dataIndex + item.data.logPrefix}
            id={anChorStr + domain + execEngine}
            style={{ marginTop: '20px', paddingTop: '5px' }}>
            <span style={{ color: getPanelColor(item.data.logPrefix) }}>
              {item.data.logPrefix + '[' + item.data.ip + ']'}
            </span>
            <div>
              <span className={item.usage >= 1000 ? 'time-consum-err' : 'time-consum'}>
                耗时:{item.usage}ms
              </span>
              <span>{item.data.createdAt + ' - ' + item.data.committedAt}</span>
            </div>

            {item.data.traceLoggerData &&
              renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix)}
            {item.nodes && renderTimeLine(item.nodes, domain, execEngine)}
          </Timeline.Item>
        )
      } else {
        return (
          <Timeline.Item
            key={item.dataIndex + item.data.logPrefix}
            id={anChorStr + domain + execEngine}
            style={{ paddingTop: '5px' }}>
            <span style={{ color: getPanelColor(item.data.logPrefix) }}>
              {item.data.logPrefix + '[' + item.data.ip + ']'}
            </span>
            <div>
              <span className={item.usage >= 1000 ? 'time-consum-err' : 'time-consum'}>
                耗时:{item.usage}ms
              </span>
              <span>{item.data.createdAt + ' - ' + item.data.committedAt}</span>
            </div>
            {item.data.traceLoggerData &&
              renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix)}
            {item.nodes && renderTimeLine(item.nodes, domain, execEngine)}
          </Timeline.Item>
        )
      }
    })
    return <div>{dom}</div>
  }

  const getAllPanelKey = (nodes) => {
    const iterator = nodes?.map((item, index) => {
      AllPanelKey.push(item.data.logPrefix)
      {
        item.nodes && getAllPanelKey(item.nodes)
      }
    })
    return <>{iterator}</>
  }

  const renderSyncTraceTree = () => {
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    const dom = traceLogTmLnNodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      var anChorStr = Str.substring(pos1 + 1, pos2)
      if (Str.match('观察引擎')) {
        return <></>
      }
      return (
        <Timeline.Item
          key={item.dataIndex + item.data.logPrefix}
          id={anChorStr}
          style={{ marginTop: '5px', paddingTop: '3px' }}>
          <span>{item.data.logPrefix + '[' + item.data.ip + ']'}</span>
          <div>{'\n' + item.data.createdAt + ' - ' + item.data.committedAt}</div>
          {item.data.traceLoggerData &&
            renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix)}
          {/* <Collapse activeKey={openPanels} onChange={setOpenPanels}>
          <Panel header={<span>{item.data.logPrefix +'['+item.data.ip+']'}</span>} key={item.data.logPrefix}>
            <div>{'\n'+item.data.createdAt+' - '+item.data.committedAt}</div>
            {item.data.traceLoggerData && renderTraceLoggerDataList(item.data.traceLoggerData)}
          </Panel>
        </Collapse> */}
          {item.nodes && renderTimeLine(item.nodes, anChorStr, 'sync')}
        </Timeline.Item>
      )
    })
    // Loading.hide()
    return (
      <Drawer
        title="同步跟踪日志（携程）"
        mask={true}
        forceRender={true}
        onClose={onClose}
        destroyOnHidden={false}
        destroyOnClose={false}
        open={drawerSyncVisible}
        // getContainer={false}
        width={800}>
        <Timeline>{dom}</Timeline>
      </Drawer>
    )
  }

  const renderAsyncTraceTree = () => {
    const dom = traceLogTmLnNodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      var anChorStr = Str.substring(pos1 + 1, pos2)
      if (Str.match('观察引擎')) {
        return (
          <Timeline.Item
            key={item.dataIndex + item.data.logPrefix}
            id={anChorStr}
            style={{ marginTop: '5px', paddingTop: '3px' }}>
            <span>{item.data.logPrefix + '[' + item.data.ip + ']'}</span>
            <div>
              <span className={item.usage >= 1000 ? 'time-consum-err' : 'time-consum'}>
                耗时:{item.usage}ms
              </span>
              <span>{item.data.createdAt + ' - ' + item.data.committedAt}</span>
            </div>
            {item.data.traceLoggerData &&
              renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix)}
            {item.nodes && renderTimeLine(item.nodes, anChorStr, 'async')}
          </Timeline.Item>
        )
      }
    })
    return (
      <Drawer
        title="异步跟踪日志（携程）"
        closable={true}
        mask={false}
        onClose={onClose}
        open={drawerAsyncVisible}
        destroyOnHidden={true}
        destroyOnClose={true}
        // getContainer={false}
        width={1200}>
        <Timeline>{dom}</Timeline>
      </Drawer>
    )
  }

  return (
    <div>
      <div className="traceLogTree">
        {traceLogTmLnNodes && AllPanelKey.length == 1 && getAllPanelKey(traceLogTmLnNodes)}
        {/* {traceLogTmLnNodes && renderSyncTraceTree() } */}
        {traceLogTmLnNodes && renderAsyncTraceTree()}
      </div>
      <Spin spinning={loading}>
        <div className="testtest">
          <FastRule {...props} />
          <Card
            title="深度识别"
            variant="borderless"
            style={{
              marginTop: '20px',
            }}>
            <Row>
              <Col
                span={24}
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  marginBottom: '15px',
                }}>
                {/* <Button onClick={()=>{setOpenPanels(AllPanelKey)}}>全部展开</Button> */}
                <Button
                  onClick={() => {
                    showDrawer('sync')
                  }}
                  style={{ marginLeft: '10px', marginRight: '10px' }}>
                  同步日志
                </Button>
                <Button
                  onClick={() => {
                    showDrawer('async')
                  }}
                  style={{ marginLeft: '10px', marginRight: '10px' }}>
                  异步日志
                </Button>
                <Radio.Group
                  value={currentDomain}
                  buttonStyle="solid"
                  optionType="button"
                  options={Object.keys(eventQueryRiskDetailMap)}
                  onChange={domainChange}></Radio.Group>
              </Col>
              <Col className="detailCol" span={24}>
                <div className="eventRouteDetail">
                  {eventQueryRiskDetailMap && currentDomain && renderRoute()}
                </div>
              </Col>
              <Col
                span={24}
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  marginBottom: '15px',
                }}></Col>
              {/* <Col span={8} >{traceLogTmLnNodes && renderBuildTraceTree()}</Col> */}
            </Row>
          </Card>
          <Drawer
            title="同步跟踪日志（携程）"
            mask={true}
            forceRender={true}
            onClose={onClose}
            destroyOnHidden={false}
            destroyOnClose={false}
            open={drawerSyncVisible}
            // getContainer={false}
            width={1200}>
            {testDom}
          </Drawer>
        </div>
      </Spin>
    </div>
  )
}
// {"conditions":[{"alias":"","conditions":[{"id":"c_node1_row1","leftValue":"ztyx_0001","leftType":"FEATURE","operator":"eq","rightValue":"11"}],"logical":"OR"}],"logical":"AND"}c_node1_row1
