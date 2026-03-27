import { getDependChildren } from '@/services/event-query'
import { logBacktrace } from '@/services/script'
import {
  DownOutlined,
  CaretDownOutlined,
  LeftCircleOutlined,
  LeftOutlined,
  RightCircleOutlined,
  RobotOutlined,
  MenuFoldOutlined,
  DoubleLeftOutlined,
} from '@ant-design/icons'
import { Switch, Tooltip, Tree, message, Input, Empty, Spin } from 'antd'
import { debounce, throttle } from 'lodash-es'
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import './index.scss'
import ChatContent from '../../AI-chat/index'
import { isCanOption } from '@/components/AuthWrapper'

// 仅整段为「特征[名]」「属性[名]」的节点才视为特征/属性脚本节点（排除「属性一键补齐」等文案中含关键词的情况）
const FEATURE_OR_ATTRIBUTE_NODE_LOG_PREFIX = /^(特征|属性)\[[^\]]+\]$/

export default function logDetail(props) {
  const { logDetail = [], collapseLimit, attributeAndFeature, showChat, roles = [], isSyncTraceLogger } = props || {}
  const searchParams = new URL(location.href).searchParams
  const eventIdFromUrl = searchParams.get('eventId') || ''
  const canViewLogBacktrace = isCanOption(roles, ['P00000070'])
  // console.log('值数据', attributeAndFeature)
  const [allLayerToOneLayerMap, setAllLayerToOneLayerMap] = useState({}) //所有层级元素平铺一层，记录每个元素的父元素 {'10接入请求':{parentKey:'1正式引擎'}}
  const targetElementRef = useRef(null)
  const marginElementRef = useRef(null)
  const [isCollapsed, setIsCollapsed] = useState(true)
  const tooltipContainerRef = useRef(null) // 保存悬浮的数据
  const isHoverTooltipRef = useRef() //绑定是否悬浮节点上
  const timeoutRef = useRef(null) //绑定定时器，方便清除
  const tooltipListenersRef = useRef({ mouseenter: null, mouseleave: null }) //绑定监听的事件，方便清除

  // 拖拽相关的 ref
  const dragStateRef = useRef({
    startX: 0,
    startWidth: 0,
    throttledSetWidth: null,
  })

  useEffect(() => {
    return () => {
      // 清除定时器
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      //移除tooltipContainer的事件监听
      if (tooltipContainerRef.current) {
        const { mouseenter, mouseleave } = tooltipListenersRef.current
        tooltipContainerRef.current.removeEventListener('mouseenter', mouseenter)
        tooltipContainerRef.current.removeEventListener('mouseleave', mouseleave)
      }
      // 移除 tooltip这个DOM 元素
      if (tooltipContainerRef.current) {
        tooltipContainerRef.current.remove()
        tooltipContainerRef.current = null
      }
      isHoverTooltipRef.current = null
    }
  }, [])

  const calculateDelayTime = (createdAt, committedAt) => {
    return new Date(committedAt).getTime() - new Date(createdAt).getTime() || 0
  }
  const { TreeNode } = Tree
  const calculateAnChorStr = (logPrefix) => {
    const pos1 = logPrefix.lastIndexOf('[')
    const pos2 = logPrefix.lastIndexOf(']')
    return logPrefix.substring(pos1 + 1, pos2)
  }
  const generateTreeData = (traceLogTmLnNodes) => {
    let newOneLayerMap = {}
    const treeDataList = traceLogTmLnNodes?.map((item, index) => {
      const Str = item.data.logPrefix
      const anChorStr = calculateAnChorStr(Str)
      const delayTime = calculateDelayTime(item.data.createdAt, item.data.committedAt)
      const currentKey = item.dataIndex + item.data.logPrefix
      // 第一层，无父元素
      newOneLayerMap[currentKey] = {
        parentKey: null,
        expanded: true, //初始最外层默认展开
      }
      return {
        title: renderTreeNode({
          logPrefix: item.data.logPrefix,
          logTime: delayTime + 'ms',
          dataIndex: item.dataIndex + item.data.logPrefix,
        }),
        key: currentKey,
        contentId: item.dataIndex + item.data.logPrefix,
        children: item.nodes
          ? renderChildTree(item.nodes, anChorStr, 'sync', newOneLayerMap, currentKey)
          : null,
      }
    })
    setAllLayerToOneLayerMap(newOneLayerMap)
    return treeDataList
  }

  /**
   * 检测字符串大小
   */
  const checkSize = (inputText) => {
    const bytes = getStringSizeInBytes(inputText)
    const maxBytes = collapseLimit * 1024 * 1024 // 0.03MB=0.03*1024*1024
    return bytes < maxBytes
  }

  const getStringSizeInBytes = (str) => {
    // 使用 TextEncoder API 直接获取 UTF-8 字节长度（现代浏览器支持）
    if (window?.TextEncoder) {
      return new TextEncoder().encode(str).length
    }

    // 兼容旧浏览器的计算方式
    let bytes = 0
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i)
      if (code <= 0x7f) {
        bytes += 1
      } else if (code <= 0x7ff) {
        bytes += 2
      } else if (code <= 0xffff) {
        bytes += 3
      } else {
        bytes += 4
      }
    }
    return bytes
  }

  const LogDetailItem = React.memo(
    ({
      isGlobalSwitch,
      setIsGlobalSwitch,
      item,
      parentExpandState,
      onNodeClick,
      getExpandedKeys,
      firstLayerExpand,
      setFirstLayerExpand,
    }) => {
      const currentKey = item.dataIndex + item.data.logPrefix
      const delayTime = calculateDelayTime(item.data.createdAt, item.data.committedAt)
      const anChorStr = calculateAnChorStr(item.data.logPrefix)
      const isUpLimit = checkSize(item.data.traceLoggerData.join(','))
      const isHasChild = item.nodes && item.nodes.length != 0
      const isBacktraceNode = FEATURE_OR_ATTRIBUTE_NODE_LOG_PREFIX.test(item.data.logPrefix)

      const [isChildContentExpand, setIsChildContentExpand] = useState(true) //控制子节点的内容
      const [isContentExpand, setIsContentExpand] = useState(isUpLimit) //控制当前节点内容
      const [backtraceOpen, setBacktraceOpen] = useState(false)
      const [backtraceLoading, setBacktraceLoading] = useState(false)
      const [backtraceLocalVariables, setBacktraceLocalVariables] = useState([])
      const [backtraceTraceLog, setBacktraceTraceLog] = useState([])
      const [backtraceError, setBacktraceError] = useState('')
      const [backtraceKeyword, setBacktraceKeyword] = useState('')

      const getConfigNo = (logPrefix = '') => {
        const match = logPrefix.match(/\[([^\]]+)\]/)
        return match?.[1]?.trim() || ''
      }

      const getScriptSceneType = (logPrefix = '') => {
        if (logPrefix.includes('特征')) return 'Feature'
        if (logPrefix.includes('属性')) return 'Attribute'
        return ''
      }

      const getBacktraceTableData = () => {
        const tableData = []
          ; (backtraceLocalVariables || []).forEach((scope, scopeIndex) => {
            if (scope && typeof scope === 'object') {
              Object.keys(scope).forEach((key) => {
                const info = scope[key]
                tableData.push({
                  key: `${scopeIndex}_${key}`,
                  name: key,
                  type: info?.typeName || '',
                  value:
                    typeof info?.value === 'object'
                      ? JSON.stringify(info?.value)
                      : String(info?.value ?? ''),
                })
              })
            }
          })
        return tableData
      }

      const getFilteredBacktraceTableData = () => {
        const tableData = getBacktraceTableData()
        if (!backtraceKeyword) return tableData
        const lowerKeyword = backtraceKeyword.toLowerCase()
        return tableData.filter(
          (row) =>
            (row.name && row.name.toLowerCase().includes(lowerKeyword)) ||
            (row.type && row.type.toLowerCase().includes(lowerKeyword)) ||
            (row.value && row.value.toLowerCase().includes(lowerKeyword))
        )
      }

      const handleLogBacktraceClick = async (e) => {
        e.stopPropagation()
        const nextOpen = !backtraceOpen
        setBacktraceOpen(nextOpen)
        if (!nextOpen) return

        const logPrefixKey = (item.data.logPrefix || '').trim()
        const configNo = getConfigNo(logPrefixKey)
        const scriptSceneType = getScriptSceneType(logPrefixKey)

        if (!configNo || !scriptSceneType || !eventIdFromUrl || !logPrefixKey) {
          setBacktraceError('日志回溯参数不完整，无法发起请求')
          setBacktraceLocalVariables([])
          setBacktraceTraceLog([])
          return
        }

        try {
          setBacktraceLoading(true)
          setBacktraceError('')
          setBacktraceKeyword('')
          setBacktraceLocalVariables([])
          setBacktraceTraceLog([])
          const { code, message: msg, body, data } = await logBacktrace({
            configNo,
            eventId: eventIdFromUrl,
            scriptSceneType,
            isSyncTraceLogger,
            testPlatform: 'CTRIP',
            logPrefixKey,
          })
          const result = data || body || {}
          if (String(code) === '0') {
            setBacktraceLocalVariables(result.localVariables || [])
            setBacktraceTraceLog(Array.isArray(result.traceLog) ? result.traceLog : [])
          } else {
            setBacktraceLocalVariables([])
            setBacktraceTraceLog([])
            setBacktraceError(msg || '日志回溯请求失败')
          }
        } catch (error) {
          setBacktraceLocalVariables([])
          setBacktraceTraceLog([])
          setBacktraceError(error?.message || '日志回溯请求失败')
        } finally {
          setBacktraceLoading(false)
        }
      }

      useEffect(() => {
        // console.log('currentKey',currentKey)
        // debugger
        setIsContentExpand(
          isGlobalSwitch ? parentExpandState : parentExpandState ? isUpLimit : parentExpandState
        )
        setIsChildContentExpand(parentExpandState)
      }, [parentExpandState]) // 只监听 parentExpandState

      const handleMouseEnter = debounce(async (event, nodeInfo) => {
        // 请求子节点信息
        let innerHtml
        const { eventPoint, logPrefix, traceLoggerData } = nodeInfo
        // 仅「特征[x]」「属性[x]」格式才展示子节点 tooltip，与日志回溯节点判定一致
        const isShowTip = FEATURE_OR_ATTRIBUTE_NODE_LOG_PREFIX.test(logPrefix)
        if (isShowTip) {
          const versionPattern = /version\s*:\s*(.*)/i
          const version = traceLoggerData[0].match(versionPattern)[1].trim() //提取version
          const nodePattern = /^([^\[]+)\[([^\]]+)\]$/
          const match = logPrefix.match(nodePattern)
          if (version) {
            const {
              code,
              body,
              message: msg,
            } = await getDependChildren({
              eventPoint,
              version,
              nodeType: match[1].trim() == '特征' ? 'feature' : 'attribute',
              nodeName: match[2].trim(),
            })
            if (code == '0') {
              const { attributes, features } = body
              const innerAttributesHtmlArr =
                attributes.length != 0
                  ? attributes?.map((item) => {
                    let returnValue = attributeAndFeature?.[item]?.value
                    return returnValue
                      ? `<div>
              属性[${item}]: ${returnValue}
              </div>`
                      : ''
                  })
                  : []

              const innerFeaturesHtmlArr =
                features.length != 0
                  ? features?.map((item) => {
                    let returnValue = attributeAndFeature?.[item]?.value
                    return returnValue
                      ? `<div>
              特征[${item}]: ${attributeAndFeature?.[item]?.value}
              </div>`
                      : ''
                  })
                  : []

              innerHtml =
                [...innerAttributesHtmlArr, ...innerFeaturesHtmlArr].join('') || '无子节点返回值'
            } else {
              message.info(msg || '当前节点的子节点获取失败')
              innerHtml = `<div>当前节点的子节点获取失败<div>`
            }
          }

          if (tooltipContainerRef.current) {
            tooltipContainerRef.current.style.display = `block`
            tooltipContainerRef.current.innerHTML = `<div>${innerHtml}</div`
            tooltipContainerRef.current.style.left = `${event.clientX + 20}px`
            tooltipContainerRef.current.style.top = `${event.clientY}px`
          } else {
            //为空，初始化一个div
            const tooltipContainer = document.createElement('div')
            // 监听进入/出tooltip
            const handleTooltipEnter = () => (isHoverTooltipRef.current = true)
            const handleTooltipLeave = () => {
              isHoverTooltipRef.current = false
              tooltipContainer.style.display = 'none'
            }
            tooltipContainer.addEventListener('mouseenter', handleTooltipEnter)
            tooltipContainer.addEventListener('mouseleave', handleTooltipLeave)
            // 存储监听的引用，方便在卸载时清除
            tooltipListenersRef.current = {
              mouseenter: handleTooltipEnter,
              mouseleave: handleTooltipLeave,
            }

            tooltipContainer.className = 'children_result_tips_container'
            tooltipContainer.innerHTML = `<div>${innerHtml}<div>`
            tooltipContainer.style.backgroundColor = '#fff'
            tooltipContainer.style.padding = '8px'
            tooltipContainer.style.maxHeight = '300px'
            tooltipContainer.style.overflowY = 'auto'
            tooltipContainer.style.position = 'absolute'
            tooltipContainer.style.border = '0.5px solid #ccc'
            tooltipContainer.style.borderRadius = '6px'
            tooltipContainer.style.boxShadow = '0 8px 12px 0 rgb(149 147 147)'
            tooltipContainer.style.left = `${event.clientX}px`
            tooltipContainer.style.top = `${event.clientY}px`
            tooltipContainerRef.current = tooltipContainer
            const root = document.querySelector('#root')
            root.appendChild(tooltipContainer)
            tooltipContainerRef.current = tooltipContainer //绑定ref
          }
        }
      }, 500)

      const handleMouseLeave = (event) => {
        timeoutRef.current = setTimeout(() => {
          if (tooltipContainerRef.current && !isHoverTooltipRef?.current) {
            //同时鼠标未进入tooltip区域
            tooltipContainerRef.current.style.display = 'none'
          }
        }, 100)
      }

      return (
        <div>
          <div id={currentKey} className="timeLineCon">
            <div
              className="timeTop"
              onClick={() => {
                // 控制左边tree的展开项 --如果当前tree是折叠的，递归向上，将父也展开，否则看不见高亮的这项
                if (isCollapsed == false) {
                  //左侧树展开时，才会联动左侧高亮,节省性能
                  isGlobalSwitch ? setIsGlobalSwitch(false) : null
                  let newOneLayerMap = { ...allLayerToOneLayerMap }
                  const parentKey = newOneLayerMap[currentKey].parentKey

                  const upDealExpand = (targetKey, newExpandedKeys, newOneLayerMap) => {
                    newExpandedKeys = [...newExpandedKeys, targetKey]
                    let parentKey = newOneLayerMap[targetKey]?.parentKey || null
                    if (parentKey) {
                      newExpandedKeys = upDealExpand(parentKey, newExpandedKeys, newOneLayerMap)
                    }
                    return newExpandedKeys
                  }

                  const expandedKeys = getExpandedKeys()
                  if (parentKey) {
                    const newExpandedKeys = upDealExpand(parentKey, expandedKeys, newOneLayerMap)
                    handleRightNodeClick(currentKey, newExpandedKeys)
                  } else {
                    handleRightNodeClick(currentKey, expandedKeys)
                  }
                }
              }}>
              <div
                onMouseEnter={(e) =>
                  handleMouseEnter(e, {
                    eventPoint: item.data.epNo,
                    logPrefix: item.data.logPrefix,
                    traceLoggerData: item.data.traceLoggerData,
                  })
                }
                onMouseLeave={handleMouseLeave}>
                <span className="logPre">{item.data.logPrefix}</span>
              </div>
              <span className="logPre">{'[' + item.data.ip + ']'}</span>
              <span
                className="delayTime"
                style={{ background: getTimeBack(delayTime), color: getTimeColor(delayTime) }}>
                {'耗时：' + delayTime + 'ms'}
              </span>
              <span className="logPre">{item.data.createdAt + ' - ' + item.data.committedAt}</span>

              <div className="btn-container">
                {isBacktraceNode && canViewLogBacktrace && (
                  <div
                    className="contentCollapse"
                    onClick={handleLogBacktraceClick}>
                    [日志回溯]
                  </div>
                )}
                {isHasChild && (
                  <div
                    className="contentCollapse"
                    onClick={(e) => {
                      if (isHasChild) {
                        //才会有展开 收缩的箭头图标
                        isGlobalSwitch ? setIsGlobalSwitch(false) : null
                        if (Object.keys(firstLayerExpand).includes(currentKey)) {
                          setFirstLayerExpand((prevState) => ({
                            ...prevState,
                            [currentKey]: !isChildContentExpand,
                          }))
                        }
                        setIsChildContentExpand(!isChildContentExpand)
                        setIsContentExpand(!isChildContentExpand)
                        e.stopPropagation()
                      }
                    }}>
                    {isChildContentExpand ? '[收缩节点]' : '[展开节点]'}
                  </div>
                )}
                <div
                  className="contentCollapse"
                  onClick={(e) => {
                    setIsContentExpand(!isContentExpand)
                    e.stopPropagation()
                  }}>
                  {isContentExpand ? (
                    <div className="collapse-btn">[收缩内容]</div>
                  ) : !isUpLimit ? (
                    <Tooltip title="日志内容较大,默认收缩,点击展开">[展开内容]</Tooltip>
                  ) : (
                    <div className="collapse-btn">[展开内容]</div>
                  )}
                </div>
              </div>

              {isHasChild && (
                <div>
                  {isChildContentExpand ? (
                    <DownOutlined className="collapseIcon" />
                  ) : (
                    <LeftOutlined className="collapseIcon" />
                  )}
                </div>
              )}
            </div>

            <div className="logDetail">
              <div className="detailContent">
                {item.data.traceLoggerData &&
                  isContentExpand &&
                  renderTraceLoggerDataList(item.data.traceLoggerData, item.data.logPrefix)}
                {isBacktraceNode && canViewLogBacktrace && backtraceOpen && (
                  <div className="log-backtrace-panel">
                    <Spin spinning={backtraceLoading} tip="加载回溯数据中...">
                      {backtraceError ? (
                        <div className="log-backtrace-panel__body">
                          <div className="log-backtrace-panel__status log-backtrace-panel__status--error">
                            {backtraceError}
                          </div>
                        </div>
                      ) : (
                        <>
                          <>
                            <div className="log-backtrace-panel__title">Trace 日志</div>
                            <div className="log-backtrace-panel__body log-backtrace-panel__body--trace">
                              {backtraceLoading ? (
                                <div className="log-backtrace-panel__trace-lines">
                                  <div className="log-backtrace-panel__trace-placeholder">
                                    正在加载 trace 日志…
                                  </div>
                                </div>
                              ) : backtraceTraceLog.length > 0 ? (
                                <div className="log-backtrace-panel__trace-lines">
                                  {backtraceTraceLog.map((line, idx) => (
                                    <div key={idx} className="log-backtrace-panel__trace-line">
                                      {line}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <Empty
                                  className="log-backtrace-panel__empty"
                                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                                  imageStyle={{ height: 26 }}
                                  description="暂无 trace 日志"
                                />
                              )}
                            </div>
                          </>
                          <div className="log-backtrace-panel__title">本地变量回溯</div>
                          <div className="log-backtrace-panel__body">
                            {!backtraceLoading && (
                              <Input.Search
                                className="log-backtrace-panel__search"
                                placeholder="搜索变量名、类型或值"
                                allowClear
                                value={backtraceKeyword}
                                onChange={(e) => setBacktraceKeyword(e.target.value)}
                              />
                            )}
                            {!backtraceLoading && getFilteredBacktraceTableData().length === 0 ? (
                              <Empty
                                className="log-backtrace-panel__empty"
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                imageStyle={{ height: 26 }}
                                description="无本地变量"
                              />
                            ) : !backtraceLoading ? (
                              <table className="log-backtrace-panel__table">
                                <thead>
                                  <tr>
                                    <th>变量名</th>
                                    <th>值</th>
                                    <th>类型</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {getFilteredBacktraceTableData().map((row) => (
                                    <tr key={row.key}>
                                      <td>{row.name}</td>
                                      <td>{row.value}</td>
                                      <td>{row.type}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : null}
                          </div>
                        </>
                      )}
                    </Spin>
                  </div>
                )}
                {isHasChild && isChildContentExpand && (
                  <LogDetailList
                    nodes={item.nodes}
                    domain={anChorStr}
                    parentExpandState={isChildContentExpand}
                    onNodeClick={onNodeClick}
                    getExpandedKeys={getExpandedKeys}
                    firstLayerExpand={firstLayerExpand}
                    setFirstLayerExpand={setFirstLayerExpand}
                    isGlobalSwitch={isGlobalSwitch}
                    setIsGlobalSwitch={setIsGlobalSwitch}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )
    },
    (prevProps, nextProps) => {
      // 核心比较逻辑：仅当 parentExpandState 变化时触发
      return prevProps.parentExpandState === nextProps.parentExpandState
    }
  )

  const LogDetailList = ({
    isGlobalSwitch,
    setIsGlobalSwitch,
    nodes,
    domain,
    parentExpandState,
    onNodeClick,
    getExpandedKeys,
    firstLayerExpand,
    setFirstLayerExpand,
  }) => {
    return nodes.map((item, index) => (
      <LogDetailItem
        item={item}
        key={item.dataIndex + item.data.logPrefix}
        parentExpandState={parentExpandState}
        onNodeClick={onNodeClick}
        getExpandedKeys={getExpandedKeys}
        firstLayerExpand={firstLayerExpand}
        setFirstLayerExpand={setFirstLayerExpand}
        isGlobalSwitch={isGlobalSwitch}
        setIsGlobalSwitch={setIsGlobalSwitch}
      />
    ))
  }

  //  加载一级树节点
  const renderTreeNode = (title) => {
    return (
      <div className="titleCon">
        <div className="boldText">{title?.logPrefix}</div>
        <div
          className="titleTimes"
          style={{ background: getTimeBack(title?.logTime), color: getTimeColor(title?.logTime) }}>
          {title?.logTime}
        </div>
      </div>
    )
  }
  // 加载子级树节点
  const renderChildNode = (title) => {
    return (
      <div className="titleCon">
        <div className="titleText">{title?.logPrefix}</div>
        <div
          className="titleTimes"
          style={{ background: getTimeBack(title?.logTime), color: getTimeColor(title?.logTime) }}>
          {title?.logTime}
        </div>
      </div>
    )
  }
  // 导航树子节点设置
  const renderChildTree = (nodes, domain, execEngine, newOneLayerMap, parentKey) => {
    const treeChildNode = nodes.map((item, index) => {
      var Str = item.data.logPrefix
      var pos1 = Str.lastIndexOf('[')
      var pos2 = Str.lastIndexOf(']')
      var delayTime = calculateDelayTime(item.data.createdAt, item.data.committedAt)
      let currentKey = item.dataIndex + item.data.logPrefix
      // 记录每层元素的状态
      newOneLayerMap[currentKey] = {
        parentKey,
        expanded: true,
      }
      let childrenData = []
      if (pos1 > 1 && Str[pos1 - 1] == '[') {
        // 决策子流中存在节点描述为‘[200,300)’ 这种情况会导致原来的超链接方式失效
        pos1 = pos1 - 1
      }
      var anChorStr = Str.substring(pos1 + 1, pos2)
      if (Str.match('风险域')) {
        domain = anChorStr
      }
      if (Str.match('补齐特征') || Str.match('补齐属性') || Str.match('推送流量统计')) {
        childrenData = []
      } else {
        childrenData = item.nodes
          ? renderChildTree(item.nodes, anChorStr, 'sync', newOneLayerMap, currentKey)
          : null
      }
      return {
        title: renderChildNode({
          logPrefix: item.data.logPrefix,
          logTime: delayTime + 'ms',
          dataIndex: item.dataIndex + item.data.logPrefix,
        }),
        key: item.dataIndex + item.data.logPrefix,
        contentId: currentKey,
        children: childrenData,
      }
    })
    return treeChildNode
  }
  // 耗时的背景色设置
  const getTimeBack = (itemVal) => {
    const item = parseFloat(itemVal)
    if (item < 100) {
      return '#369090'
    } else if (item > 300) {
      return '#FA5C14'
    } else {
      return '#f6ff00'
    }
  }
  // 耗时的字体颜色设置
  const getTimeColor = (itemVal) => {
    const item = parseFloat(itemVal)
    if (item < 100) {
      return '#fff'
    } else if (item > 300) {
      return '#fff'
    } else {
      return '#000'
    }
  }
  // DEBUG 数据展示
  const renderTraceLoggerDataList = (items, logPrefix) => {
    const dom = items.map((item, index) => {
      return (
        <div
          key={index + logPrefix}
          style={{ wordBreak: 'break-all', padding: '0px 4px', wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}>
          {item}
        </div>
      )
    })

    return (
      <div className="traceLoggerBorder" style={{ display: 'block' }}>
        {dom}
      </div>
    )
  }

  const treeData = useMemo(() => {
    const generatedTreeData = generateTreeData(logDetail)
    // 遍历生成的树形数据，确保所有一级节点都有 children 属性
    function ensureChildren(nodes) {
      return nodes.map((node) => {
        // 对于没有 children 的节点，为其分配一个空数组
        if (!node.children) {
          node.children = []
        }
        // 如果节点有子节点，递归地确保这些子节点也有 children 属性
        if (node.children) {
          node.children = ensureChildren(node.children)
        }
        return node
      })
    }

    // 对顶级节点调用 ensureChildren 函数
    return ensureChildren(generatedTreeData)
  }, [logDetail]) // 修复依赖项，确保logDetail变化时重新计算

  // 简化的样式计算，避免依赖leftSiderWidth
  const rightConStyle = useMemo(
    () => ({
      marginLeft: isCollapsed ? '50px' : '360px', // 使用固定值，避免动态计算
      width: isCollapsed ? 'calc(100% - 50px)' : 'calc(100% - 370px)',
    }),
    [isCollapsed]
  )

  const handleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

  // 渲染树的子节点
  const renderTreeNodes = (data) =>
    data?.map((item) => {
      if (item.children) {
        return (
          <TreeNode title={item.title} key={item.key}>
            {renderTreeNodes(item.children)}
          </TreeNode>
        )
      }
      return <TreeNode {...item} key={item.key} />
    })

  const DetailLog = React.memo(({ logDetail, onNodeClick, getExpandedKeys }) => {
    let outerLayerExpand = {}
    logDetail?.map(
      (firstLayer) => (outerLayerExpand[firstLayer.dataIndex + firstLayer.data.logPrefix] = true)
    )
    const [firstLayerExpand, setFirstLayerExpand] = useState(outerLayerExpand) //控制第一层的收缩，后面每一层都依赖上一层
    const [isGlobalSwitch, setIsGlobalSwitch] = useState(false) //表明是全局切换展开/折叠，此时大日志也默认展开，其余情况都默认收缩

    return (
      <>
        <div className="headCon">
          跟踪日志
          <div className="switchContainer">
            <Switch
              checkedChildren="展开"
              unCheckedChildren="收缩"
              defaultChecked
              onChange={(checked) => {
                let newFirstLayerExpand = { ...firstLayerExpand }
                Object.keys(newFirstLayerExpand).map((key) => (newFirstLayerExpand[key] = checked))
                setIsGlobalSwitch(true)
                setFirstLayerExpand(newFirstLayerExpand)
              }}
            />
          </div>
        </div>
        <div
          className="site-layout-background"
          style={{
            padding: 0,
            margin: 0,
            minHeight: 280,
          }}>
          <div>
            {logDetail?.map((item) => (
              <LogDetailItem
                key={item.dataIndex + item.data.logPrefix}
                item={item}
                parentExpandState={firstLayerExpand[item.dataIndex + item.data.logPrefix]}
                onNodeClick={onNodeClick}
                getExpandedKeys={getExpandedKeys}
                firstLayerExpand={firstLayerExpand}
                setFirstLayerExpand={setFirstLayerExpand}
                isGlobalSwitch={isGlobalSwitch}
                setIsGlobalSwitch={setIsGlobalSwitch}
              />
            ))}
          </div>
        </div>
        {/* {showChat && <ChatContent />} */}
      </>
    )
  })

  // 创建一个独立的左侧面板组件，包含所有拖拽逻辑，不能把leftSiderWidth放在父组件中，否则每次更新促使整个页面重新渲染
  //将左侧树的状态单独隔离开
  const leftTreeRef = useRef()
  const LeftSiderPanel = React.memo(() => {
    const [leftSiderWidth, setLeftSiderWidth] = useState(350) // 左侧面板宽度状态移到内部
    // const [isResizing, setIsResizing] = useState(false) // 是否正在拖拽调整大小
    const [selectedKeys, setSelectedKeys] = useState([])
    const [expandedKeys, setExpandedKeys] = useState(treeData?.map((item) => item.key) || []) //初始只有第一层是展开的

    // 拖拽相关的 ref
    const dragStateRef = useRef({
      startX: 0,
      startWidth: 0,
      throttledSetWidth: null,
    })

    // 当treeData变化时，更新expandedKeys--初始只展开第一层key
    useEffect(() => {
      if (treeData?.length > 0 && expandedKeys.length === 0) {
        setExpandedKeys(treeData.map((item) => item.key))
      }
    }, [treeData])

    // 导航部分拖拽---鼠标移动事件处理
    const handleMouseMove = useCallback((e) => {
      const { startX, startWidth, throttledSetWidth } = dragStateRef.current
      const newWidth = startWidth + (e.clientX - startX)
      throttledSetWidth(newWidth)
    }, [])

    // 导航部分拖拽---结束拖拽事件处理
    const handleMouseUp = useCallback(() => {
      // setIsResizing(false)
      const { throttledSetWidth } = dragStateRef.current
      throttledSetWidth?.cancel() // 取消待执行的节流函数
      // 清理拖拽相关的监听器和状态
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = 'default'
      document.body.style.userSelect = 'auto'
    }, [handleMouseMove])

    // div绑定的鼠标按下事件
    const handleMouseDown = useCallback(
      (e) => {
        if (isCollapsed) return // 收缩状态下不允许拖拽
        e.preventDefault()
        // setIsResizing(true)

        // 设置拖拽初始状态
        dragStateRef.current.startX = e.clientX
        dragStateRef.current.startWidth = leftSiderWidth

        // 创建节流函数，注意这里不会影响expandedKeys状态
        dragStateRef.current.throttledSetWidth = throttle((newWidth) => {
          // 限制最小和最大宽度
          const minWidth = 350
          const clampedWidth = Math.max(minWidth, newWidth)
          setLeftSiderWidth(clampedWidth)
        }, 16)

        // 监听鼠标移动事件
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
        // 确保鼠标按下时，在拖拽过程中的样式
        document.body.style.cursor = 'col-resize' //左右双向箭头的样式
        document.body.style.userSelect = 'none' //禁用了页面上的文本选择功能
      },
      [isCollapsed, leftSiderWidth, handleMouseMove, handleMouseUp, expandedKeys]
    )

    // 暴露方法给父组件 ,让右侧的日志部分能够获取/设置 左侧Tree的展开/高亮
    useImperativeHandle(
      leftTreeRef,
      () => ({
        updateTreeState: (selectedKey, parentKeys = []) => {
          setSelectedKeys([selectedKey]) //设置高亮
          setExpandedKeys((prev) => [...new Set([...prev, ...parentKeys])]) //设置展开
        },
        expandTreeByGivenKeys: (keys = []) => {
          setExpandedKeys(keys)
        },
        getExpandedKeys: () => expandedKeys,
      }),
      [expandedKeys]
    )

    const leftSiderStyle = {
      width: isCollapsed ? '30px' : `${leftSiderWidth}px`,
      zIndex: 1000,
    }

    return (
      <div className="leftSider" style={leftSiderStyle} ref={targetElementRef}>
        <div className="leftTreeCon">
          <div className="headCon">
            {!isCollapsed && <div>快捷导航</div>}
            <div onClick={handleCollapse}>
              {isCollapsed ? (
                <RightCircleOutlined title="展开" />
              ) : (
                <div>
                  {leftSiderWidth > 350 && (
                    <DoubleLeftOutlined
                      title="导航栏宽度格式化"
                      style={{ marginRight: '8px' }}
                      onClick={(e) => {
                        e.stopPropagation() // 阻止事件冒泡
                        setLeftSiderWidth(350) // 还原导航栏宽度为初始值
                      }}
                    />
                  )}
                  <LeftCircleOutlined title="收起" />
                </div>
              )}
            </div>
          </div>

          {!isCollapsed && (
            <div className="treeBox">
              <Tree
                showLine={true}
                switcherIcon={<CaretDownOutlined />}
                selectedKeys={selectedKeys}
                expandedKeys={expandedKeys}
                onSelect={(selectedKeys, { node }) => {
                  setSelectedKeys([node.key])
                  document.getElementById(node.key)?.scrollIntoView({ behavior: 'smooth' })
                }}
                onExpand={setExpandedKeys}>
                {renderTreeNodes(treeData)}
              </Tree>
            </div>
          )}
        </div>

        {/* 导航栏右侧，用户点击该div开始拖拽 */}
        {!isCollapsed && (
          <div
            className="resize-handle"
            onMouseDown={handleMouseDown}
            style={{
              position: 'absolute',
              right: '-3px',
              top: 0,
              bottom: 0,
              width: '6px',
              cursor: 'col-resize',
              borderRight: '1px solid #d9d9d9',
              zIndex: 1001,
            }}
          />
        )}
      </div>
    )
  })

  //点击右侧日志，更新左侧tree状态
  const handleRightNodeClick = useCallback((key, parentKeys) => {
    leftTreeRef.current?.updateTreeState(key, parentKeys)
  }, [])

  const getExpandedKeys = useCallback(() => {
    if (leftTreeRef.current) {
      return leftTreeRef.current.getExpandedKeys()
    }
    return []
  }, [])

  return (
    <div className="runlog-detail">
      <div className="detailCon" style={{ display: 'flex' }}>
        <LeftSiderPanel />

        {/* 这是一个leftSider的占位节点，为什么呢？因为leftSider fixed已经脱离文档流了；
        如果右侧也设置absolute，那么整个高度都为0,背景的白色无法生效
        =>设置了一个占位节点，让右侧日志div的marginLeft起作用 */}
        {/* {
          !isCollapsed && ( */}
        <div className="placeDiv" style={{ width: '0px', height: '600px' }}></div>
        {/* )
        } */}
        {/* 右侧内容区 */}
        <div className="rightCon" style={rightConStyle} ref={marginElementRef}>
          <DetailLog
            logDetail={logDetail}
            onNodeClick={handleRightNodeClick}
            getExpandedKeys={getExpandedKeys}
          />
        </div>
      </div>
    </div>
  )
}
