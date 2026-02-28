import React, { useEffect, useState, useRef } from 'react'
import { Card, Spin, message, Button, Table, Row, Col, Modal, Select, Form } from 'antd'
import { ArrowLeftOutlined, FullscreenOutlined, FullscreenExitOutlined, ReloadOutlined } from '@ant-design/icons'
import { getGraphDataDetail, deleteNode, deleteNodeSingle,
   markSample, deleteSample, queryLabelData } from '@/services/graph-data'
import G6 from '@antv/g6'

export default function GraphDataDetail(props) {
  const { goto } = props
  const [loading, setLoading] = useState(false)
  const [detailData, setDetailData] = useState(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [labelList, setLabelList] = useState([])
  const [markModalVisible, setMarkModalVisible] = useState(false)
  const [unmarkModalVisible, setUnmarkModalVisible] = useState(false)
  const [currentNodeId, setCurrentNodeId] = useState(null)
  const [currentNodeValue, setCurrentNodeValue] = useState(null)
  const [markForm] = Form.useForm()
  const [unmarkForm] = Form.useForm()
  const graphRef = useRef(null)
  const containerRef = useRef(null)
  const fullscreenContainerRef = useRef(null)
  const initialLayoutRef = useRef(null) // 保存初始布局位置
  const [mockMode, setMockMode] = useState('none') // none | demo | perf
  const isMockMode = mockMode !== 'none'
  const isMockDemoMode = mockMode === 'demo'
  const isMockPerfMode = mockMode === 'perf'
  const [mockDetailData, setMockDetailData] = useState({ demo: null, perf: null })
  const MOCK_DEMO_MEDIUM_COUNT = 12
  const MOCK_PERF_EXTRA_COUNT = 50

  // 从URL获取参数
  const urlParams = new URLSearchParams(window.location.search)
  const configId = urlParams.get('configId')
  const clusterId = urlParams.get('clusterId')
  const vertexName = urlParams.get('vertexName')
  const vertexValue = urlParams.get('vertexValue')

  // 配置 message 的 z-index，确保在全屏模式下也能显示
  useEffect(() => {
    message.config({
      top: 100,
      duration: 2,
      maxCount: 3,
      getContainer: () => document.body,
    })
  }, [])

  useEffect(() => {
    if (configId && clusterId && vertexName && vertexValue) {
      fetchDetail()
      fetchLabelList()
    } else {
      message.error('缺少必要参数')
    }
  }, [configId, clusterId, vertexName, vertexValue, mockMode])

  const buildMockBaseData = () => {
    const nodes = []
    const edges = []
    const relatedLeafNodesDetail = {}

    const groupNodes = [
      { type: 'GROUP', value: 'event-id:01', labels: [] },
      { type: 'GROUP', value: 'event-id:02', labels: [] },
      { type: 'GROUP', value: 'event-id:03', labels: [] },
    ]
    nodes.push(...groupNodes)

    const groupPairs = [
      [0, 1],
      [0, 2],
      [1, 2],
    ]
    groupPairs.forEach(([fromIndex, toIndex]) => {
      edges.push({
        source: groupNodes[fromIndex].value,
        target: groupNodes[toIndex].value,
        edgeName: 'relation',
      })
    })

    const elementNodes = [
      { value: 'oaid:01#1', displayValue: 'oaid:01', groupId: 'event-id:01' },
      { value: 'bootid:01', displayValue: 'bootid:01', groupId: 'event-id:01' },
      { value: 'clientid:01', displayValue: 'clientid:01', groupId: 'event-id:01' },
      { value: 'sbid:01', displayValue: 'sbid:01', groupId: 'event-id:01' },
      { value: 'oaid:02', displayValue: 'oaid:02', groupId: 'event-id:02' },
      { value: 'bootid:02#1', displayValue: 'bootid:02', groupId: 'event-id:02' },
      { value: 'clientid:02', displayValue: 'clientid:02', groupId: 'event-id:02' },
      { value: 'sbid:02', displayValue: 'sbid:02', groupId: 'event-id:02' },
      { value: 'oaid:01#2', displayValue: 'oaid:01', groupId: 'event-id:03' },
      { value: 'bootid:02#2', displayValue: 'bootid:02', groupId: 'event-id:03' },
      { value: 'clientid:03', displayValue: 'clientid:03', groupId: 'event-id:03' },
      { value: 'sbid:03', displayValue: 'sbid:03', groupId: 'event-id:03' },
    ]

    const childrenMap = {
      'event-id:01': [],
      'event-id:02': [],
      'event-id:03': [],
    }

    elementNodes.forEach((node) => {
      nodes.push({
        type: 'ELEMENT',
        value: node.value,
        displayValue: node.displayValue,
        labels: [],
      })

      edges.push({
        source: node.groupId,
        target: node.value,
        edgeName: 'contain',
      })

      childrenMap[node.groupId].push(node.value)

      const [nodeType] = node.displayValue.split(':')
      if (!relatedLeafNodesDetail[nodeType]) {
        relatedLeafNodesDetail[nodeType] = 0
      }
      relatedLeafNodesDetail[nodeType]++
    })

    return {
      nodes,
      edges,
      relatedLeafNodesDetail,
      groupNodes,
      childrenMap,
      elementNodes,
    }
  }

  // 生成mock示意图数据
  const generateMockDemoData = () => {
    const baseData = buildMockBaseData()
    return {
      createdAt: '2026-02-12 15:40:24.006',
      updatedAt: '2026-02-12 15:40:24.006',
      createdByUserId: null,
      createdByUserName: null,
      updatedByUserId: null,
      updatedByUserName: null,
      relatedLeafNodesCount: String(baseData.elementNodes.length),
      relatedLeafNodesDetail: baseData.relatedLeafNodesDetail,
      nodes: baseData.nodes,
      edges: baseData.edges,
      mockLayout: {
        type: 'demo',
        groups: baseData.groupNodes.map((item) => item.value),
        children: baseData.childrenMap,
      },
    }
  }

  // 生成mock性能测试数据（event-id:03 下新增 50 个子节点）
  const generateMockPerfData = () => {
    const baseData = buildMockBaseData()
    const nodes = [...baseData.nodes]
    const edges = [...baseData.edges]
    const relatedLeafNodesDetail = { ...baseData.relatedLeafNodesDetail }
    const childrenMap = {
      'event-id:01': [...baseData.childrenMap['event-id:01']],
      'event-id:02': [...baseData.childrenMap['event-id:02']],
      'event-id:03': [...baseData.childrenMap['event-id:03']],
    }

    const nodeTypes = ['oaid', 'bootid', 'clientid', 'sbid']
    for (let i = 1; i <= MOCK_PERF_EXTRA_COUNT; i += 1) {
      const nodeType = nodeTypes[(i - 1) % nodeTypes.length]
      const idSuffix = String(i).padStart(2, '0')
      const nodeValue = `${nodeType}:perf-${idSuffix}`

      nodes.push({
        type: 'ELEMENT',
        value: nodeValue,
        displayValue: `${nodeType}:${idSuffix}`,
        labels: [],
      })

      edges.push({
        source: 'event-id:03',
        target: nodeValue,
        edgeName: 'contain',
      })

      childrenMap['event-id:03'].push(nodeValue)
      relatedLeafNodesDetail[nodeType] = (relatedLeafNodesDetail[nodeType] || 0) + 1
    }

    return {
      createdAt: '2026-02-12 15:40:24.006',
      updatedAt: '2026-02-12 15:40:24.006',
      createdByUserId: null,
      createdByUserName: null,
      updatedByUserId: null,
      updatedByUserName: null,
      relatedLeafNodesCount: String(baseData.elementNodes.length + MOCK_PERF_EXTRA_COUNT),
      relatedLeafNodesDetail,
      nodes,
      edges,
      mockLayout: {
        type: 'perf',
        groups: baseData.groupNodes.map((item) => item.value),
        children: childrenMap,
      },
    }
  }

  const buildRelatedLeafStats = (nodes) => {
    const relatedLeafNodesDetail = {}
    let relatedLeafNodesCount = 0
    
    nodes.forEach((node) => {
      if (node.type === 'GROUP') return
      const displayValue = node.displayValue || node.value
      const [mediumType] = displayValue.split(':')
      relatedLeafNodesDetail[mediumType] = (relatedLeafNodesDetail[mediumType] || 0) + 1
      relatedLeafNodesCount += 1
    })
    
    return {
      relatedLeafNodesDetail,
      relatedLeafNodesCount: String(relatedLeafNodesCount),
    }
  }

  const applyMockDelete = (nodeId, includeRelated) => {
    if (!isMockMode) return
    const modeKey = mockMode
    setMockDetailData((prev) => {
      const cachedData = prev[modeKey]
      const fallbackData = modeKey === 'perf' ? generateMockPerfData() : generateMockDemoData()
      const currentData = cachedData || fallbackData
      const nodes = currentData.nodes || []
      const edges = currentData.edges || []
      const idsToRemove = new Set([nodeId])

      if (includeRelated) {
        edges.forEach((edge) => {
          if (edge.source === nodeId) idsToRemove.add(edge.target)
          if (edge.target === nodeId) idsToRemove.add(edge.source)
        })
      }

      if (idsToRemove.size === 0) {
        setDetailData(currentData)
        return { ...prev, [modeKey]: currentData }
      }

      const nextNodes = nodes.filter((node) => !idsToRemove.has(node.value))
      const nextEdges = edges.filter(
        (edge) => !idsToRemove.has(edge.source) && !idsToRemove.has(edge.target)
      )
      const stats = buildRelatedLeafStats(nextNodes)
      const nextMockLayout = currentData.mockLayout?.children
        ? {
          ...currentData.mockLayout,
          children: Object.keys(currentData.mockLayout.children).reduce((acc, key) => {
            acc[key] = currentData.mockLayout.children[key].filter((id) => !idsToRemove.has(id))
            return acc
          }, {}),
        }
        : currentData.mockLayout
      const nextData = {
        ...currentData,
        nodes: nextNodes,
        edges: nextEdges,
        relatedLeafNodesDetail: stats.relatedLeafNodesDetail,
        relatedLeafNodesCount: stats.relatedLeafNodesCount,
        mockLayout: nextMockLayout,
      }
      
      setDetailData(nextData)
      return { ...prev, [modeKey]: nextData }
    })
  }

  // 获取标签列表
  const fetchLabelList = async () => {
    try {
      const res = await queryLabelData(configId)
      if (res.code === '0') {
        // res.body 是数组,例如: [{ "id": "xxx", "name": "label1", "desc": "la" }]
        setLabelList(res.body || [])
      } else {
        message.error(res.message || '获取标签列表失败')
      }
    } catch (error) {
      console.error('获取标签列表失败:', error)
      message.error('获取标签列表失败')
    }
  }

  const fetchDetail = async (onlyUpdateGraph = false) => {
    if (!onlyUpdateGraph) {
      setLoading(true)
    }
    try {
      // 如果启用mock数据模式，使用mock数据
      if (isMockMode) {
        const modeKey = mockMode
        const cachedData = mockDetailData[modeKey]
        const mockData = cachedData || (modeKey === 'perf' ? generateMockPerfData() : generateMockDemoData())
        setDetailData(mockData)
        if (!cachedData) {
          setMockDetailData((prev) => ({ ...prev, [modeKey]: mockData }))
        }
        if (!onlyUpdateGraph) {
          if (modeKey === 'perf') {
            message.success(`已加载Mock性能数据（event-id:03 + ${MOCK_PERF_EXTRA_COUNT}子节点）`)
          } else {
            message.success(`已加载Mock示意图（${MOCK_DEMO_MEDIUM_COUNT}个介质节点）`)
          }
        }
      } else {
        const res = await getGraphDataDetail({
          configId,
          clusterId,
          vertexName,
          vertexValue,
        })
        if (res.code === '0') {
          setDetailData(res.body)
          // 如果只更新图谱，需要手动触发重新渲染
          if (onlyUpdateGraph) {
            // 数据更新后会自动触发 useEffect 重新渲染图谱
          }
        } else {
          message.error(res.message || '获取详情失败')
        }
      }
    } catch (error) {
      console.error('获取详情失败:', error)
      message.error('获取详情失败')
    } finally {
      if (!onlyUpdateGraph) {
        setLoading(false)
      }
    }
  }

  // 返回列表页
  const handleBack = () => {
    if (goto) {
      goto('/graph-config-service/query')
    } else {
      window.history.back()
    }
  }

  // 渲染介质属性表格
  const renderAttributesTable = () => {
    if (!detailData?.relatedLeafNodesDetail) return null

    const dataSource = Object.entries(detailData.relatedLeafNodesDetail).map(([key, value], index) => ({
      key: index,
      mediumType: key,
      count: value,
    }))

    const columns = [
      {
        title: '介质类型',
        dataIndex: 'mediumType',
        key: 'mediumType',
        width: 200,
        align: 'center',
      },
      {
        title: '个数',
        dataIndex: 'count',
        key: 'count',
        align: 'center',
      },
    ]

    return (
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={false}
        size="middle"
        bordered
      />
    )
  }

  // 渲染图例(边类型和布局信息)
  const renderEdgeLegend = () => {
    const nodeCount = detailData?.nodes?.length || 0
    const groupCount = detailData?.nodes?.filter(n => n.type === 'GROUP').length || 0
    
    // 判断当前使用的布局类型
    let layoutName = '树状布局'
    if (nodeCount >= 50) {
      layoutName = '径向布局'
    }
    
    return (
      <div style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        background: 'rgba(255, 255, 255, 0.96)',
        border: '1px solid #d9d9d9',
        borderRadius: '6px',
        padding: '10px 14px',
        fontSize: '12px',
        color: '#666',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        pointerEvents: 'none',
        minWidth: '200px',
      }}>
        <div style={{ marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ fontWeight: '600', color: '#262626', marginBottom: '4px', fontSize: '13px' }}>
            {layoutName}
          </div>
          <div style={{ fontSize: '11px', color: '#8c8c8c', lineHeight: '16px' }}>
            节点总数: {nodeCount} (GROUP: {groupCount})
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ 
            display: 'inline-block', 
            width: '24px', 
            height: '2.5px', 
            background: '#000',
            borderRadius: '1px'
          }} />
          <span style={{ fontSize: '12px' }}>contain (包含)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ 
            display: 'inline-block', 
            width: '24px', 
            height: '2.5px', 
            background: '#f5b400',
            borderRadius: '1px'
          }} />
          <span style={{ fontSize: '12px' }}>relation (关联)</span>
        </div>
      </div>
    )
  }
  
  // 渲染节点类型图例
  const renderNodeLegend = () => {
    if (!detailData?.nodes) return null
    
    // 统计介质类型和数量
    const mediumTypeCounts = {}
    detailData.nodes.forEach(node => {
      if (node.type === 'ELEMENT') {
        const displayValue = node.displayValue || node.value
        const [type] = displayValue.split(':')
        mediumTypeCounts[type] = (mediumTypeCounts[type] || 0) + 1
      }
    })
    
    const mediumTypeColors = {
      bbb: { fill: '#C9B5E0', stroke: '#A593C0', name: 'bbb' },
      ccc: { fill: '#C9B5E0', stroke: '#A593C0', name: 'ccc' },
      oaid: { fill: '#C9B5E0', stroke: '#A593C0', name: 'oaid' },
      bootid: { fill: '#C9B5E0', stroke: '#A593C0', name: 'bootid' },
      clientid: { fill: '#C9B5E0', stroke: '#A593C0', name: 'clientid' },
      sbid: { fill: '#C9B5E0', stroke: '#A593C0', name: 'sbid' },
    }
    
    const groupCount = detailData.nodes.filter(n => n.type === 'GROUP').length
    
    return (
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        background: 'rgba(255, 255, 255, 0.96)',
        border: '1px solid #d9d9d9',
        borderRadius: '6px',
        padding: '10px 14px',
        fontSize: '12px',
        color: '#666',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        pointerEvents: 'none',
        minWidth: '160px',
      }}>
        <div style={{ 
          fontWeight: '600', 
          color: '#262626', 
          marginBottom: '10px', 
          paddingBottom: '8px', 
          borderBottom: '1px solid #f0f0f0',
          fontSize: '13px'
        }}>
          节点类型
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ 
            display: 'inline-block', 
            width: '18px', 
            height: '18px', 
            borderRadius: '50%',
            background: '#E57368',
            border: '2.5px solid #C94A3E',
            boxShadow: '0 2px 4px rgba(201, 74, 62, 0.3)'
          }} />
          <span style={{ flex: 1 }}>GROUP</span>
          <span style={{ 
            background: '#FFF1F0', 
            color: '#C94A3E', 
            padding: '1px 6px', 
            borderRadius: '10px',
            fontSize: '11px',
            fontWeight: '600'
          }}>
            {groupCount}
          </span>
        </div>
        {Object.entries(mediumTypeCounts).map(([type, count]) => {
          const colors = mediumTypeColors[type] || { fill: '#FAFAFA', stroke: '#8C8C8C', name: type }
          return (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ 
                display: 'inline-block', 
                width: '18px', 
                height: '18px', 
                borderRadius: '50%',
                background: colors.fill,
                border: `2.5px solid ${colors.stroke}`,
                boxShadow: `0 2px 4px ${colors.stroke}33`
              }} />
              <span style={{ flex: 1 }}>{type}</span>
              <span style={{ 
                background: colors.fill, 
                color: colors.stroke, 
                padding: '1px 6px', 
                borderRadius: '10px',
                fontSize: '11px',
                fontWeight: '600'
              }}>
                {count}
              </span>
            </div>
          )
        })}
      </div>
    )
  }

  // 初始化关联介质图
  useEffect(() => {
    const currentContainer = isFullscreen ? fullscreenContainerRef.current : containerRef.current
    if (detailData?.nodes && detailData?.edges && currentContainer) {
      renderRelationGraph()
    }
    
    // 清理函数
    return () => {
      if (graphRef.current) {
        graphRef.current.destroy()
        graphRef.current = null
      }
    }
  }, [detailData, isFullscreen])

  // 切换全屏
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  // ESC 键退出全屏
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false)
      }
    }
    
    if (isFullscreen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFullscreen])

  // 处理删除节点及关联节点
  const handleDeleteNode = (nodeId, nodeValue) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除节点 "${nodeId}" 及其关联节点吗？`,
      okText: '确定',
      cancelText: '取消',
      zIndex: 1000,
      onOk: async () => {
        if (isMockMode) {
          applyMockDelete(nodeValue, true)
          message.success('删除成功（Mock数据）')
          return
        }

        try {
          const res = await deleteNode({
            configId,
            vertexIds: [nodeValue], // 使用节点的 value 值
          })
          if (res.code === '0' || res.code === 0 || res.code === "000000") {
            message.success('删除成功')
            // 只更新关联介质图区域
            fetchDetail(true)
          } else {
            message.error(res.message || '删除失败')
          }
        } catch (error) {
          console.error('删除节点失败:', error)
          message.error('删除节点失败')
        }
      },
    })
  }

  // 处理删除单个节点（不删除关联节点）
  const handleDeleteNodeSingle = (nodeId, nodeValue) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除当前节点 "${nodeId}" 吗？（不会删除关联节点）`,
      okText: '确定',
      cancelText: '取消',
      zIndex: 1000,
      onOk: async () => {
        if (isMockMode) {
          applyMockDelete(nodeValue, false)
          message.success('删除成功（Mock数据）')
          return
        }

        try {
          const res = await deleteNodeSingle({
            configId,
            vertexIds: [nodeValue], // 使用节点的 value 值
          })
          if (res.code === '0' || res.code === 0 || res.code === "000000") {
            message.success('删除成功')
            // 只更新关联介质图区域
            fetchDetail(true)
          } else {
            message.error(res.message || '删除失败')
          }
        } catch (error) {
          console.error('删除节点失败:', error)
          message.error('删除节点失败')
        }
      },
    })
  }

  // 处理标记节点
  const handleMarkSample = (nodeId, nodeValue) => {
    setCurrentNodeId(nodeId)
    setCurrentNodeValue(nodeValue)
    setMarkModalVisible(true)
    markForm.resetFields()
  }

  // 确认标记节点
  const handleConfirmMark = async () => {
    try {
      const values = await markForm.validateFields()
      
      const res = await markSample({
        configId,
        groupVertexId: currentNodeValue,
        labelName: values.labels, // 多选标签
      })
      
      if (res.code === '0' || res.code === 0 || res.code === "000000") {
        message.success('标记成功')
        setMarkModalVisible(false)
        markForm.resetFields()
        fetchDetail() // 重新获取数据
      } else {
        message.error(res.message || '标记失败')
      }
    } catch (error) {
      if (error.errorFields) {
        // 表单验证失败
        return
      }
      console.error('标记节点失败:', error)
      message.error('标记节点失败')
    }
  }

  // 取消标记弹窗
  const handleCancelMark = () => {
    setMarkModalVisible(false)
    markForm.resetFields()
    setCurrentNodeId(null)
    setCurrentNodeValue(null)
  }

  // 处理取消标记
  const handleDeleteSample = (nodeId, nodeValue) => {
    setCurrentNodeId(nodeId)
    setCurrentNodeValue(nodeValue)
    setUnmarkModalVisible(true)
    unmarkForm.resetFields()
  }

  // 确认取消标记
  const handleConfirmUnmark = async () => {
    try {
      const values = await unmarkForm.validateFields()
      
      const res = await deleteSample({
        configId,
        requests: [
          {
            groupVertexId: currentNodeValue,
            labels: values.labels, // 多选要取消的标签
          },
        ],
      })
      
      if (res.code === '0' || res.code === 0 || res.code === "000000") {
        message.success('取消标记成功')
        setUnmarkModalVisible(false)
        unmarkForm.resetFields()
        fetchDetail() // 重新获取数据
      } else {
        message.error(res.message || '取消标记失败')
      }
    } catch (error) {
      if (error.errorFields) {
        // 表单验证失败
        return
      }
      console.error('取消标记失败:', error)
      message.error('取消标记失败')
    }
  }

  // 取消取消标记弹窗
  const handleCancelUnmark = () => {
    setUnmarkModalVisible(false)
    unmarkForm.resetFields()
    setCurrentNodeId(null)
    setCurrentNodeValue(null)
  }

  // 重置图布局
  const handleResetLayout = () => {
    if (graphRef.current && initialLayoutRef.current) {
      const graph = graphRef.current
      const initialLayout = initialLayoutRef.current
      
      // 恢复所有节点到初始位置
      initialLayout.forEach((nodeLayout) => {
        const node = graph.findById(nodeLayout.id)
        if (node) {
          graph.updateItem(node, {
            x: nodeLayout.x,
            y: nodeLayout.y,
          })
        }
      })
      
      // 重新适应视图
      graph.fitView(40)
      message.success('布局已重置')
    }
  }

  // 渲染关联介质图
  const renderRelationGraph = () => {
    if (!detailData?.nodes || !detailData?.edges) return

    // 清除之前的图实例
    if (graphRef.current) {
      graphRef.current.destroy()
    }

    const currentContainer = isFullscreen ? fullscreenContainerRef.current : containerRef.current
    if (!currentContainer) return

    const width = currentContainer.scrollWidth || window.innerWidth
    const height = isFullscreen ? window.innerHeight - 100 : 600
    const nodeCount = detailData.nodes.length
    const shouldUseRadialLayout = nodeCount >= 50
    const denseLevel = nodeCount >= 100 ? 2 : nodeCount >= 50 ? 1 : 0
    const mockLayout = detailData?.mockLayout
    const isMockDemoLayout = isMockMode && mockLayout?.type === 'demo'
    const isMockPerfLayout = isMockMode && mockLayout?.type === 'perf'
    const isMockCustomLayout = isMockDemoLayout || isMockPerfLayout
    const baseMockNodeSize = denseLevel === 2 ? 60 : denseLevel === 1 ? 70 : 90
    const baseMockFontSize = denseLevel === 2 ? 10 : denseLevel === 1 ? 11 : 12
    const nodeSize = isMockMode
      ? Math.max(52, Math.round(baseMockNodeSize * (isMockPerfLayout ? 0.85 : 1)))
      : (denseLevel === 2 ? 70 : denseLevel === 1 ? 90 : 120)
    const labelFontSize = isMockMode
      ? Math.max(9, Math.round(baseMockFontSize * (isMockPerfLayout ? 0.9 : 1)))
      : (denseLevel === 2 ? 12 : denseLevel === 1 ? 14 : 16)
    const labelLineHeight = labelFontSize + 2
    const wordWrapWidth = isMockMode
      ? Math.max(50, nodeSize - 20)
      : (denseLevel === 2 ? 70 : denseLevel === 1 ? 90 : 100)
    const edgeBaseLineWidth = isMockPerfLayout ? 1 : 2
    const edgeBaseRadius = isMockPerfLayout ? 6 : 10
    const edgeArrowSize = isMockPerfLayout ? 6 : 8
    const edgeArrowLength = isMockPerfLayout ? 8 : 10
    const edgeHighlightWidth = isMockPerfLayout ? 3 : 4
    const edgeColors = {
      contain: '#000000',
      relation: '#f5b400',
    }

    const getEdgeColor = (edgeType) => edgeColors[edgeType] || edgeColors.contain
    const getMockElementStyle = (mediumType) => {
      const styleMap = {
        oaid: { fill: '#D8F3E6', stroke: '#60B58A', lineDash: [4, 4] },
        bootid: { fill: '#FFF4C2', stroke: '#D8B04B', lineDash: [4, 4] },
        default: { fill: '#E1D7F4', stroke: '#B7A7E4' },
      }
      return styleMap[mediumType] || styleMap.default
    }

    const getNodeRadius = (model) => {
      const size = model.size || nodeSize
      if (Array.isArray(size)) {
        const nodeWidth = size[0] || 0
        const nodeHeight = size[1] || 0
        return Math.max(nodeWidth, nodeHeight) / 2
      }
      return size / 2
    }

    const getDragBounds = (model) => {
      const radius = getNodeRadius(model)
      const graphWidth = graph.get('width') || width
      const graphHeight = graph.get('height') || height
      return {
        minX: radius,
        maxX: graphWidth - radius,
        minY: radius,
        maxY: graphHeight - radius,
      }
    }

    const clampToBounds = (model, x, y) => {
      const { minX, maxX, minY, maxY } = getDragBounds(model)
      return {
        x: Math.max(minX, Math.min(maxX, x)),
        y: Math.max(minY, Math.min(maxY, y)),
      }
    }

    // 用于跟踪当前高亮的边和节点
    let highlightedEdges = []
    let highlightedNode = null

    // 转换节点数据
    const nodes = detailData.nodes.map((node) => {
      const displayValue = node.displayValue || node.value
      const [type, id] = displayValue.split(':')
      const mockElementStyle = isMockMode ? getMockElementStyle(type) : null
      
      return {
        id: node.value,
        label: `${type}\n${id}`,
        type: node.type,
        size: nodeSize,
        style: {
          fill: node.type === 'GROUP'
            ? '#E57368'
            : (isMockMode ? mockElementStyle.fill : '#C9B5E0'),
          stroke: node.type === 'GROUP'
            ? '#C94A3E'
            : (isMockMode ? mockElementStyle.stroke : '#A593C0'),
          lineWidth: node.type === 'GROUP'
            ? (isMockPerfLayout ? 2 : 2.5)
            : (isMockPerfLayout ? 1.5 : 2),
          ...(isMockMode && mockElementStyle.lineDash ? { lineDash: mockElementStyle.lineDash } : {}),
          shadowColor: isMockMode ? null : 'rgba(0, 0, 0, 0.1)',
          shadowBlur: isMockMode ? 0 : 6,
        },
        labelCfg: {
          position: 'center',
          style: {
            fill: node.type === 'GROUP' ? '#fff' : '#333',
            fontSize: labelFontSize,
            fontWeight: isMockPerfLayout ? 400 : 500,
            lineHeight: labelLineHeight,
            textAlign: 'center',
            textBaseline: 'middle',
            wordWrap: true,
            wordWrapWidth,
          },
        },
      }
    })

    // 转换边数据
    const edges = detailData.edges.map((edge, index) => {
      const edgeType = edge.edgeName || 'contain'
      const showArrow = edgeType === 'contain'
      const strokeColor = getEdgeColor(edgeType)
      
      return {
        id: `edge-${index}`,
        source: edge.source,
        target: edge.target,
        type: 'polyline',
        edgeType,
        style: {
          stroke: strokeColor,
          lineWidth: edgeBaseLineWidth,
          radius: edgeBaseRadius,
          ...(showArrow && {
            endArrow: {
              path: G6.Arrow.triangle(edgeArrowSize, edgeArrowLength, 0),
              fill: strokeColor,
            },
          }),
        },
      }
    })

    // mock布局
    if (isMockCustomLayout) {
      const nodeMap = {}
      nodes.forEach((item) => {
        nodeMap[item.id] = item
      })

      const radius = nodeSize / 2
      const centerX = width / 2
      const topPadding = Math.max(nodeSize, 24)
      const bottomPadding = Math.max(nodeSize, 24)
      const rowGap = (height - topPadding - bottomPadding) / 2
      const rowTopY = topPadding
      const rowMidY = topPadding + rowGap
      const rowBottomY = topPadding + rowGap * 2

      const setNodePosition = (id, x, y) => {
        const node = nodeMap[id]
        if (!node) return
        node.x = Math.max(radius, Math.min(width - radius, x))
        node.y = Math.max(radius, Math.min(height - radius, y))
      }

      const placeRowSequence = (ids, centerIndex, rowCenterX, rowY) => {
        if (!ids || !ids.length) return
        const count = ids.length
        const availableWidth = width - radius * 2
        const minSpacing = nodeSize * (isMockPerfLayout ? 1 : 1.1)
        const preferredSpacing = Math.max(nodeSize * (isMockPerfLayout ? 1.25 : 1.5), isMockPerfLayout ? 60 : 80)
        const spacing = Math.max(
          minSpacing,
          Math.min(preferredSpacing, availableWidth / Math.max(1, count - 1))
        )

        let startX = rowCenterX - spacing * centerIndex
        let endX = startX + spacing * (count - 1)

        if (startX < radius) {
          const shift = radius - startX
          startX += shift
          endX += shift
        }
        if (endX > width - radius) {
          const shift = endX - (width - radius)
          startX -= shift
          endX -= shift
        }

        startX = Math.max(radius, Math.min(width - radius, startX))
        ids.forEach((id, index) => {
          setNodePosition(id, startX + spacing * index, rowY)
        })
      }

      const placeChildrenGrid = (ids, rowCenterX, startY, endY) => {
        if (!ids || !ids.length) return
        const availableWidth = width - radius * 2
        const preferredSpacing = Math.max(nodeSize * 1.2, 60)
        const maxPerRow = Math.max(4, Math.floor(availableWidth / preferredSpacing))
        const rowCount = Math.ceil(ids.length / maxPerRow)
        const availableHeight = Math.max(nodeSize, endY - startY)
        const maxRowSpacing = Math.max(nodeSize * 1.2, 60)
        const rowSpacing = rowCount > 1 ? Math.min(maxRowSpacing, availableHeight / (rowCount - 1)) : 0

        for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
          const rowStart = rowIndex * maxPerRow
          const rowIds = ids.slice(rowStart, rowStart + maxPerRow)
          const rowY = startY + rowSpacing * rowIndex
          placeRowSequence(rowIds, (rowIds.length - 1) / 2, rowCenterX, rowY)
        }
      }

      const getAverageX = (ids) => {
        if (!ids || !ids.length) return null
        const xs = ids
          .map((id) => nodeMap[id]?.x)
          .filter((value) => typeof value === 'number')
        if (!xs.length) return null
        return xs.reduce((sum, value) => sum + value, 0) / xs.length
      }

      const groupIds = mockLayout?.groups || []
      const group1Id = groupIds[0]
      const group2Id = groupIds[1]
      const group3Id = groupIds[2]
      const group1Children = mockLayout?.children?.[group1Id] || []
      const group2Children = mockLayout?.children?.[group2Id] || []
      const group3Children = mockLayout?.children?.[group3Id] || []

      // 中间一排：左侧子节点 + 中间根节点 + 右侧子节点
      const row2Ids = [...group1Children, group3Id, ...group2Children].filter(Boolean)
      placeRowSequence(row2Ids, group1Children.length, centerX, rowMidY)

      // 顶部根节点对齐各自子节点中心
      const groupOffset = Math.max(nodeSize * 2.6, 180)
      const group1X = getAverageX(group1Children) ?? centerX - groupOffset
      const group2X = getAverageX(group2Children) ?? centerX + groupOffset
      setNodePosition(group1Id, group1X, rowTopY)
      setNodePosition(group2Id, group2X, rowTopY)

      // 底部：event-id03 的子节点
      const group3X = nodeMap[group3Id]?.x ?? centerX
      if (isMockPerfLayout) {
        const bottomStartY = rowMidY + Math.max(nodeSize * 1.4, 60)
        const bottomEndY = height - bottomPadding
        placeChildrenGrid(group3Children, group3X, bottomStartY, bottomEndY)
      } else {
        placeRowSequence(group3Children, (group3Children.length - 1) / 2, group3X, rowBottomY)
      }
    } else if (shouldUseRadialLayout) {
      const centerX = width / 2
      const centerY = height / 2
      const groupNode = nodes.find((item) => item.type === 'GROUP') || nodes[0]

      if (groupNode) {
        groupNode.x = centerX
        groupNode.y = centerY
      }

      const otherNodes = nodes.filter((item) => item.id !== groupNode?.id)
      const ringSpacing = Math.max(nodeSize * 1.6, 80)
      const minGap = nodeSize * 1.2
      let ringIndex = 1
      let cursor = 0
      
      while (cursor < otherNodes.length) {
        const radius = ringSpacing * ringIndex
        const circumference = 2 * Math.PI * radius
        const capacity = Math.max(6, Math.floor(circumference / minGap))
        const count = Math.min(capacity, otherNodes.length - cursor)
        const startAngle = ringIndex * 0.35
        
        for (let i = 0; i < count; i += 1) {
          const node = otherNodes[cursor + i]
          const angle = startAngle + (2 * Math.PI * i) / count
          node.x = centerX + radius * Math.cos(angle)
          node.y = centerY + radius * Math.sin(angle)
        }
        
        cursor += count
        ringIndex += 1
      }
    }

    // 高亮关联边和当前节点的函数
    const highlightRelatedEdges = (nodeId) => {
      const relatedEdges = []
      
      // 查找所有与该节点相关的边
      edges.forEach((edge) => {
        if (edge.source === nodeId || edge.target === nodeId) {
          relatedEdges.push({ id: edge.id, edgeType: edge.edgeType })
        }
      })
      
      // 高亮当前节点
      const nodeItem = graph.findById(nodeId)
      if (nodeItem) {
        const nodeModel = nodeItem.getModel()
        const nodeType = nodeModel.type
        const mockElementStyle = isMockMode ? getMockElementStyle(nodeModel.label?.split('\n')[0]) : null
        
        graph.updateItem(nodeItem, {
          size: nodeSize * 1.2,
          style: {
            fill: nodeType === 'GROUP'
              ? '#FF6B6B'
              : (isMockMode ? mockElementStyle?.fill : '#D4A5F5'),
            stroke: '#ff4d4f',
            lineWidth: nodeType === 'GROUP'
              ? (isMockPerfLayout ? 4 : 5)
              : (isMockPerfLayout ? 3.5 : 4.5),
            shadowColor: '#ff4d4f',
            shadowBlur: 20,
            shadowOffsetX: 0,
            shadowOffsetY: 0,
            cursor: 'pointer',
            ...(isMockMode && mockElementStyle?.lineDash ? { lineDash: mockElementStyle.lineDash } : {}),
          },
        })
        highlightedNode = { id: nodeId, type: nodeType }
      }
      
      // 高亮相关的边
      relatedEdges.forEach((edgeInfo) => {
        const edgeItem = graph.findById(edgeInfo.id)
        if (edgeItem) {
          const showArrow = edgeInfo.edgeType === 'contain'
          graph.updateItem(edgeItem, {
            style: {
              stroke: '#ff4d4f',
              lineWidth: edgeHighlightWidth,
              shadowColor: '#ff4d4f',
              shadowBlur: 10,
              radius: edgeBaseRadius,
              ...(showArrow && {
                endArrow: {
                  path: G6.Arrow.triangle(edgeArrowSize + 2, edgeArrowLength + 2, 0),
                  fill: '#ff4d4f',
                },
              }),
            },
          })
        }
      })
      
      highlightedEdges = relatedEdges
    }

    // 恢复所有边和节点的原始样式的函数
    const clearHighlight = () => {
      // 恢复节点样式
      if (highlightedNode) {
        const nodeItem = graph.findById(highlightedNode.id)
        if (nodeItem) {
          const nodeModel = nodeItem.getModel()
          const nodeType = highlightedNode.type
          const mockElementStyle = isMockMode ? getMockElementStyle(nodeModel.label?.split('\n')[0]) : null
          
          graph.updateItem(nodeItem, {
            size: nodeSize,
            style: {
              fill: nodeType === 'GROUP'
                ? '#E57368'
                : (isMockMode ? mockElementStyle?.fill : '#C9B5E0'),
              stroke: nodeType === 'GROUP'
                ? '#C94A3E'
                : (isMockMode ? mockElementStyle?.stroke : '#A593C0'),
              lineWidth: nodeType === 'GROUP'
                ? (isMockPerfLayout ? 2 : 2.5)
                : (isMockPerfLayout ? 1.5 : 2),
              shadowColor: isMockMode ? null : 'rgba(0, 0, 0, 0.1)',
              shadowBlur: isMockMode ? 0 : 6,
              ...(isMockMode && mockElementStyle?.lineDash ? { lineDash: mockElementStyle.lineDash } : {}),
            },
          })
        }
        highlightedNode = null
      }
      
      // 恢复边样式
      edges.forEach((edge) => {
        const edgeItem = graph.findById(edge.id)
        if (edgeItem) {
          const showArrow = edge.edgeType === 'contain'
          graph.updateItem(edgeItem, {
            style: {
              stroke: getEdgeColor(edge.edgeType),
              lineWidth: edgeBaseLineWidth,
              shadowColor: null,
              shadowBlur: 0,
              radius: edgeBaseRadius,
              ...(showArrow && {
                endArrow: {
                  path: G6.Arrow.triangle(edgeArrowSize, edgeArrowLength, 0),
                  fill: getEdgeColor(edge.edgeType),
                },
              }),
            },
          })
        }
      })
      highlightedEdges = []
    }

    // 注册右键菜单
    const menu = new G6.Menu({
      shouldBegin(evt) {
        const { item } = evt
        if (item && item.getType() === 'node') {
          // 高亮该节点关联的所有边
          const nodeId = item.getModel().id
          highlightRelatedEdges(nodeId)
        }
        return true
      },
      getContent(evt) {
        const { item } = evt
        if (!item || item.getType() !== 'node') return ''
        
        const model = item.getModel()
        const nodeType = model.type
        
        // 只有 GROUP 类型节点才显示标记和取消标记选项
        const isGroupNode = nodeType === 'GROUP'
        
        return `
          <div style="padding: 4px 0; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.15); border-radius: 4px; min-width: 180px;">
            ${!isGroupNode ? '<div class="g6-context-menu-item" data-action="delete-single" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">删除当前节点</div>' : ''}
            <div class="g6-context-menu-item" data-action="delete" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">删除当前节点及关联节点</div>
            ${isGroupNode ? '<div class="g6-context-menu-item" data-action="mark" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">标记节点</div>' : ''}
            ${isGroupNode ? '<div class="g6-context-menu-item" data-action="unmark" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">取消标记</div>' : ''}
          </div>
        `
      },
      handleMenuClick(target, item) {
        const action = target.getAttribute('data-action')
        const model = item.getModel()
        const nodeId = model.id
        const nodeValue = model.id // 节点的 value 值就是 id
        
        switch (action) {
          case 'delete-single':
            handleDeleteNodeSingle(nodeId, nodeValue)
            break
          case 'delete':
            handleDeleteNode(nodeId, nodeValue)
            break
          case 'mark':
            handleMarkSample(nodeId, nodeValue)
            break
          case 'unmark':
            handleDeleteSample(nodeId, nodeValue)
            break
          default:
            break
        }
      },
      onHide() {
        // 菜单隐藏时恢复所有边的原始样式
        clearHighlight()
      },
      offsetX: 10,
      offsetY: 10,
      itemTypes: ['node'],
    })

    const layoutConfig = shouldUseRadialLayout || isMockCustomLayout
      ? { type: 'preset' }
      : {
        type: 'dagre',
        rankdir: 'TB',
        align: 'UL',
        nodesep: 60,
        ranksep: 120,
        controlPoints: true,
        sortByCombo: false,
      }

    // 创建 G6 图实例
    const graph = new G6.Graph({
      container: currentContainer,
      width,
      height,
      modes: {
        default: [
          'drag-canvas', 
          'zoom-canvas', 
          {
            type: 'drag-node',
            enableDelegate: false,
            shouldBegin: () => true,
            shouldUpdate: (e) => {
              const { item } = e
              if (!item) return true
              
              const model = item.getModel()
              const nextX = typeof e.x === 'number' ? e.x : model.x
              const nextY = typeof e.y === 'number' ? e.y : model.y
              const { minX, maxX, minY, maxY } = getDragBounds(model)
              
              if (nextX < minX || nextX > maxX || nextY < minY || nextY > maxY) {
                return false
              }
              
              return true
            },
            shouldEnd: (e) => {
              const { item } = e
              if (!item) return true
              
              const model = item.getModel()
              const nextX = typeof e.x === 'number' ? e.x : model.x
              const nextY = typeof e.y === 'number' ? e.y : model.y
              const { x, y } = clampToBounds(model, nextX, nextY)
              
              graph.updateItem(item, { x, y })
              
              return true
            },
          },
        ],
      },
      layout: layoutConfig,
      defaultNode: {
        size: nodeSize,
        type: 'circle',
      },
      defaultEdge: {
        type: 'polyline',
        style: {
          radius: edgeBaseRadius,
          offset: isMockPerfLayout ? 10 : 15,
        },
      },
      plugins: [menu],
      fitView: true,
      fitViewPadding: [40, 40, 40, 40],
    })

    // 渲染数据
    graph.data({ nodes, edges })
    graph.render()

    let isAdjustingViewport = false
    const clampGraphToCanvas = () => {
      if (isAdjustingViewport) return
      const group = graph.get('group')
      if (!group) return
      const bbox = group.getCanvasBBox?.()
      if (!bbox) return

      const minX = typeof bbox.minX === 'number' ? bbox.minX : (bbox.x || 0)
      const minY = typeof bbox.minY === 'number' ? bbox.minY : (bbox.y || 0)
      const maxX = typeof bbox.maxX === 'number' ? bbox.maxX : minX + (bbox.width || 0)
      const maxY = typeof bbox.maxY === 'number' ? bbox.maxY : minY + (bbox.height || 0)
      const viewWidth = graph.get('width') || width
      const viewHeight = graph.get('height') || height
      const contentWidth = maxX - minX
      const contentHeight = maxY - minY

      let dx = 0
      let dy = 0

      if (contentWidth <= viewWidth) {
        if (minX < 0) dx = -minX
        else if (maxX > viewWidth) dx = viewWidth - maxX
      } else {
        if (minX > 0) dx = -minX
        else if (maxX < viewWidth) dx = viewWidth - maxX
      }

      if (contentHeight <= viewHeight) {
        if (minY < 0) dy = -minY
        else if (maxY > viewHeight) dy = viewHeight - maxY
      } else {
        if (minY > 0) dy = -minY
        else if (maxY < viewHeight) dy = viewHeight - maxY
      }

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        isAdjustingViewport = true
        graph.translate(dx, dy)
        isAdjustingViewport = false
      }
    }

    graph.on('viewportchange', clampGraphToCanvas)
    clampGraphToCanvas()

    // 保存初始布局位置
    setTimeout(() => {
      const nodePositions = []
      graph.getNodes().forEach((node) => {
        const model = node.getModel()
        nodePositions.push({
          id: model.id,
          x: model.x,
          y: model.y,
        })
      })
      initialLayoutRef.current = nodePositions
    }, 100)

    // 节点hover效果 - 高亮关联节点和边
    graph.on('node:mouseenter', (e) => {
      const { item } = e
      if (!item) return
      
      const nodeId = item.getModel().id
      
      // 高亮当前节点
      graph.setItemState(item, 'hover', true)
      
      // 高亮关联的边
      highlightRelatedEdges(nodeId)
    })
    
    graph.on('node:mouseleave', (e) => {
      const { item } = e
      if (!item) return
      
      // 取消节点高亮
      graph.setItemState(item, 'hover', false)
      
      // 取消边高亮
      clearHighlight()
    })

    // 添加节点单击事件 - 用于取消高亮
    graph.on('node:click', () => {
      // 如果当前有高亮的边，则取消高亮
      if (highlightedEdges.length > 0) {
        clearHighlight()
      }
    })

    // 添加画布空白处单击事件 - 用于取消高亮
    graph.on('canvas:click', () => {
      // 如果当前有高亮的边，则取消高亮
      if (highlightedEdges.length > 0) {
        clearHighlight()
      }
    })

    // 添加右键菜单项的hover效果
    graph.on('afterrender', () => {
      const menuItems = document.querySelectorAll('.g6-context-menu-item')
      menuItems.forEach((item) => {
        item.addEventListener('mouseenter', (evt) => {
          evt.target.style.backgroundColor = '#f5f5f5'
        })
        item.addEventListener('mouseleave', (evt) => {
          evt.target.style.backgroundColor = '#fff'
        })
      })
    })

    // 保存图实例引用
    graphRef.current = graph

    // 监听窗口大小变化
    const handleResize = () => {
      if (currentContainer && graph) {
        const newWidth = currentContainer.scrollWidth || window.innerWidth
        const newHeight = isFullscreen ? window.innerHeight - 100 : 600
        graph.changeSize(newWidth, newHeight)
        graph.fitView(40)
      }
    }
    window.addEventListener('resize', handleResize)

    // 返回清理函数
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }

  return (
    <>
      <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
        <Card
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={handleBack}
                style={{ marginLeft: '-8px' }}
              />
              <span style={{ fontSize: '18px', fontWeight: '600' }}>图数据详情</span>
            </div>
          }
          bordered={false}
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <Spin spinning={loading}>
            {detailData && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* 基本信息卡片 */}
                <Card 
                  type="inner" 
                  title={<span style={{ fontSize: '16px', fontWeight: '600' }}>基本信息</span>} 
                  bordered={false}
                  style={{ background: '#fafafa' }}>
                  <Row gutter={[24, 16]}>
                    <Col span={12}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ color: '#999', fontSize: '14px' }}>团id</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
                          {detailData.clusterId || clusterId}
                        </div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ color: '#999', fontSize: '14px' }}>图配置服务编号</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
                          {detailData.graphServiceNo || configId}
                        </div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ color: '#999', fontSize: '14px' }}>图配置最新描述</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
                          {detailData.configDescription || '-'}
                        </div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ color: '#999', fontSize: '14px' }}>创建时间</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
                          {detailData.createdAt || '-'}
                        </div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ color: '#999', fontSize: '14px' }}>更新时间</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>
                          {detailData.updatedAt || '-'}
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card>

                {/* 关联介质总数 */}
                <Card 
                  type="inner" 
                  title={
                    <span style={{ fontSize: '16px', fontWeight: '600' }}>
                      关联介质总数: <span style={{ color: '#1890ff' }}>{detailData.relatedLeafNodesCount || 0}</span>个
                    </span>
                  } 
                  bordered={false}
                  style={{ background: '#fafafa' }}>
                  {renderAttributesTable()}
                </Card>

                {/* 关联介质图 */}
                <Card 
                  type="inner" 
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '16px', fontWeight: '600' }}>关联介质图</span>
                        {isMockMode && (
                          <span style={{ 
                            fontSize: '12px', 
                            color: '#fff',
                            background: '#ff4d4f',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontWeight: 'normal'
                          }}>
                            {isMockPerfMode
                              ? `Mock性能(event-id:03 + ${MOCK_PERF_EXTRA_COUNT}子节点)`
                              : `Mock示意图(${MOCK_DEMO_MEDIUM_COUNT}介质节点)`}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Button
                          type={!isMockMode ? 'primary' : 'default'}
                          onClick={() => setMockMode('none')}
                          style={{ fontSize: '14px' }}>
                          真实数据
                        </Button>
                        <Button
                          type={isMockDemoMode ? 'primary' : 'default'}
                          onClick={() => setMockMode('demo')}
                          style={{ fontSize: '14px' }}>
                          示意Mock
                        </Button>
                        <Button
                          type={isMockPerfMode ? 'primary' : 'default'}
                          onClick={() => setMockMode('perf')}
                          style={{ fontSize: '14px' }}>
                          性能测试(50子节点)
                        </Button>
                        {detailData?.nodes && detailData?.edges && (
                          <>
                            <Button
                              type="text"
                              icon={<ReloadOutlined />}
                              onClick={handleResetLayout}
                              style={{ fontSize: '14px', color: '#52c41a' }}>
                              重置布局
                            </Button>
                            <Button
                              type="text"
                              icon={<FullscreenOutlined />}
                              onClick={toggleFullscreen}
                              style={{ fontSize: '14px', color: '#1890ff' }}>
                              全屏
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  } 
                  bordered={false}
                  style={{ background: '#fafafa' }}>
                  {detailData?.nodes && detailData?.edges ? (
                    <div
                      style={{ 
                        position: 'relative',
                        width: '100%', 
                        height: '600px',
                        border: '1px solid #e8e8e8',
                        borderRadius: '4px',
                        background: '#fff',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        overflow: 'hidden',
                      }}>
                      <div
                        ref={containerRef}
                        style={{ 
                          width: '100%',
                          height: '100%',
                        }}
                      />
                      {renderNodeLegend()}
                      {renderEdgeLegend()}
                    </div>
                  ) : (
                    <div style={{ 
                      padding: '60px', 
                      textAlign: 'center', 
                      color: '#999',
                      background: '#fff',
                      borderRadius: '4px',
                      border: '1px dashed #d9d9d9'
                    }}>
                      暂无图数据
                    </div>
                  )}
                </Card>
              </div>
            )}
          </Spin>
        </Card>
      </div>

      {/* 全屏模式 */}
      {isFullscreen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999,
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
          }}>
          {/* 全屏工具栏 */}
          <div
            style={{
              height: '60px',
              borderBottom: '1px solid #e8e8e8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 24px',
              background: '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '18px', fontWeight: '600', color: '#333' }}>
                关联介质图 - 全屏模式
              </span>
              {isMockMode && (
                <span style={{ 
                  fontSize: '12px', 
                  color: '#fff',
                  background: '#ff4d4f',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontWeight: 'normal'
                }}>
                  {isMockPerfMode
                    ? `Mock性能(event-id:03 + ${MOCK_PERF_EXTRA_COUNT}子节点)`
                    : `Mock示意图(${MOCK_DEMO_MEDIUM_COUNT}介质节点)`}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                type={!isMockMode ? 'primary' : 'default'}
                onClick={() => setMockMode('none')}
                style={{ fontSize: '14px' }}>
                真实数据
              </Button>
              <Button
                type={isMockDemoMode ? 'primary' : 'default'}
                onClick={() => setMockMode('demo')}
                style={{ fontSize: '14px' }}>
                示意Mock
              </Button>
              <Button
                type={isMockPerfMode ? 'primary' : 'default'}
                onClick={() => setMockMode('perf')}
                style={{ fontSize: '14px' }}>
                性能测试(50子节点)
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleResetLayout}
                style={{ fontSize: '14px' }}>
                重置布局
              </Button>
              <Button
                type="primary"
                icon={<FullscreenExitOutlined />}
                onClick={toggleFullscreen}
                style={{ fontSize: '14px' }}>
                退出全屏 (ESC)
              </Button>
            </div>
          </div>

          {/* 全屏图容器 */}
          <div
            style={{
              flex: 1,
              padding: '20px',
              overflow: 'hidden',
              background: '#fafafa',
            }}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                background: '#fff',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                overflow: 'hidden',
              }}>
              <div
                ref={fullscreenContainerRef}
                style={{
                  width: '100%',
                  height: '100%',
                }}
              />
              {renderNodeLegend()}
              {renderEdgeLegend()}
            </div>
          </div>
        </div>
      )}

      {/* 标记节点弹窗 */}
      <Modal
        title="标记样本节点"
        open={markModalVisible}
        onOk={handleConfirmMark}
        onCancel={handleCancelMark}
        okText="确定"
        cancelText="取消"
        width={500}
        zIndex={1000}
        maskStyle={{ zIndex: 1000 }}>
        <Form
          form={markForm}
          layout="vertical"
          style={{ marginTop: '20px' }}>
          <Form.Item
            label="节点ID"
            style={{ marginBottom: '16px' }}>
            <span style={{ color: '#666' }}>{currentNodeId}</span>
          </Form.Item>
          <Form.Item
            name="labels"
            label="选择标签"
            rules={[{ required: true, message: '请选择标签' }]}
            style={{ marginBottom: '16px' }}>
            <Select
              mode="multiple"
              placeholder="请选择需要标记的标签（可多选）"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={labelList.map((label) => {
                const name = label.name || label
                const desc = label.desc
                return {
                  label: desc ? `${name}(${desc})` : name,
                  value: name,
                }
              })}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 取消标记弹窗 */}
      <Modal
        title="取消样本标记"
        open={unmarkModalVisible}
        onOk={handleConfirmUnmark}
        onCancel={handleCancelUnmark}
        okText="确定"
        cancelText="取消"
        width={500}
        zIndex={1000}
        maskStyle={{ zIndex: 1000 }}>
        <Form
          form={unmarkForm}
          layout="vertical"
          style={{ marginTop: '20px' }}>
          <Form.Item
            label="节点ID"
            style={{ marginBottom: '16px' }}>
            <span style={{ color: '#666' }}>{currentNodeId}</span>
          </Form.Item>
          <Form.Item
            name="labels"
            label="选择要取消的标签"
            rules={[{ required: true, message: '请选择要取消的标签' }]}
            style={{ marginBottom: '16px' }}>
            <Select
              mode="multiple"
              placeholder="请选择要取消标记的标签（可多选）"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={labelList.map((label) => {
                const name = label.name || label
                const desc = label.desc
                return {
                  label: desc ? `${name}(${desc})` : name,
                  value: name,
                }
              })}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
