import React, { useEffect, useState, useRef } from 'react'
import { Card, Spin, message, Button, Table, Row, Col, Modal } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { getGraphDataDetail, deleteNode, markSample, deleteSample } from '@/services/graph-data'
import G6 from '@antv/g6'

export default function GraphDataDetail(props) {
  const { goto } = props
  const [loading, setLoading] = useState(false)
  const [detailData, setDetailData] = useState(null)
  const graphRef = useRef(null)
  const containerRef = useRef(null)

  // 从URL获取参数
  const urlParams = new URLSearchParams(window.location.search)
  const configId = urlParams.get('configId')
  const clusterId = urlParams.get('clusterId')
  const leafName = urlParams.get('leafName')
  const leafValue = urlParams.get('leafValue')

  useEffect(() => {
    if (configId && clusterId && leafName && leafValue) {
      fetchDetail()
    } else {
      message.error('缺少必要参数')
    }
  }, [configId, clusterId, leafName, leafValue])

  const fetchDetail = async () => {
    setLoading(true)
    try {
      const res = await getGraphDataDetail({
        configId,
        clusterId,
        leafName,
        leafValue,
      })
      if (res.code === '0') {
        setDetailData(res.body)
      } else {
        message.error(res.message || '获取详情失败')
      }
    } catch (error) {
      console.error('获取详情失败:', error)
      message.error('获取详情失败')
    } finally {
      setLoading(false)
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
    if (!detailData?.mediumCounts) return null

    const dataSource = Object.entries(detailData.mediumCounts).map(([key, value], index) => ({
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

  // 初始化关联介质图
  useEffect(() => {
    if (detailData?.nodes && detailData?.edges && containerRef.current) {
      renderRelationGraph()
    }
    
    // 清理函数
    return () => {
      if (graphRef.current) {
        graphRef.current.destroy()
        graphRef.current = null
      }
    }
  }, [detailData])

  // 处理删除节点
  const handleDeleteNode = (nodeId) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除节点 "${nodeId}" 吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const [leafName, leafValue] = nodeId.split(':')
          const res = await deleteNode({
            configId,
            clusterId,
            leafName,
            leafValue,
          })
          if (res.code === '0') {
            message.success('删除成功')
            fetchDetail() // 重新获取数据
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
  const handleMarkSample = (nodeId) => {
    Modal.confirm({
      title: '确认标记',
      content: `确定要标记节点 "${nodeId}" 为样本节点吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const [leafName, leafValue] = nodeId.split(':')
          const res = await markSample({
            configId,
            clusterId,
            leafName,
            leafValue,
          })
          if (res.code === '0') {
            message.success('标记成功')
            fetchDetail() // 重新获取数据
          } else {
            message.error(res.message || '标记失败')
          }
        } catch (error) {
          console.error('标记节点失败:', error)
          message.error('标记节点失败')
        }
      },
    })
  }

  // 处理取消标记
  const handleDeleteSample = (nodeId) => {
    Modal.confirm({
      title: '确认取消标记',
      content: `确定要取消节点 "${nodeId}" 的样本标记吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const [leafName, leafValue] = nodeId.split(':')
          const res = await deleteSample({
            configId,
            clusterId,
            leafName,
            leafValue,
          })
          if (res.code === '0') {
            message.success('取消标记成功')
            fetchDetail() // 重新获取数据
          } else {
            message.error(res.message || '取消标记失败')
          }
        } catch (error) {
          console.error('取消标记失败:', error)
          message.error('取消标记失败')
        }
      },
    })
  }

  // 渲染关联介质图
  const renderRelationGraph = () => {
    if (!detailData?.nodes || !detailData?.edges) return

    // 清除之前的图实例
    if (graphRef.current) {
      graphRef.current.destroy()
    }

    // 转换节点数据
    const nodes = detailData.nodes.map((node) => {
      const [type, id] = node.value.split(':')
      return {
        id: node.value,
        label: `${type}\n${id}`,
        type: node.type,
        style: {
          fill: node.type === 'GROUP' ? '#E57368' : '#C9B5E0',
          stroke: node.type === 'GROUP' ? '#C94A3E' : '#A593C0',
          lineWidth: 2,
        },
        labelCfg: {
          style: {
            fill: node.type === 'GROUP' ? '#fff' : '#333',
            fontSize: 14,
            fontWeight: 500,
          },
        },
      }
    })

    // 转换边数据
    const edges = detailData.edges.map((edge, index) => ({
      id: `edge-${index}`,
      source: edge.source,
      target: edge.target,
      type: 'line',
      style: {
        stroke: '#333',
        lineWidth: 2,
        endArrow: {
          path: G6.Arrow.triangle(8, 10, 0),
          fill: '#333',
        },
      },
    }))

    const width = containerRef.current.scrollWidth
    const height = 600

    // 注册右键菜单
    const menu = new G6.Menu({
      getContent(evt) {
        const { item } = evt
        if (!item || item.getType() !== 'node') return ''
        
        return `
          <div style="padding: 4px 0; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.15); border-radius: 4px; min-width: 120px;">
            <div class="g6-context-menu-item" data-action="delete" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">删除节点</div>
            <div class="g6-context-menu-item" data-action="mark" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">标记节点</div>
            <div class="g6-context-menu-item" data-action="unmark" style="padding: 8px 16px; cursor: pointer; font-size: 14px; color: #333;">取消标记</div>
          </div>
        `
      },
      handleMenuClick(target, item) {
        const action = target.getAttribute('data-action')
        const nodeId = item.getModel().id
        
        switch (action) {
          case 'delete':
            handleDeleteNode(nodeId)
            break
          case 'mark':
            handleMarkSample(nodeId)
            break
          case 'unmark':
            handleDeleteSample(nodeId)
            break
          default:
            break
        }
      },
      offsetX: 10,
      offsetY: 10,
      itemTypes: ['node'],
    })

    // 创建 G6 图实例
    const graph = new G6.Graph({
      container: containerRef.current,
      width,
      height,
      modes: {
        default: ['drag-canvas', 'zoom-canvas', 'drag-node'],
      },
      layout: {
        type: 'dagre',
        rankdir: 'TB', // 从上到下
        align: 'UL',
        nodesep: 60,
        ranksep: 80,
      },
      defaultNode: {
        size: 80,
        type: 'circle',
      },
      defaultEdge: {
        type: 'line',
      },
      plugins: [menu],
      fitView: true,
      fitViewPadding: [40, 40, 40, 40],
    })

    // 渲染数据
    graph.data({ nodes, edges })
    graph.render()

    // 添加右键菜单项的hover效果
    graph.on('afterrender', () => {
      const menuItems = document.querySelectorAll('.g6-context-menu-item')
      menuItems.forEach((item) => {
        item.addEventListener('mouseenter', (e) => {
          e.target.style.backgroundColor = '#f5f5f5'
        })
        item.addEventListener('mouseleave', (e) => {
          e.target.style.backgroundColor = '#fff'
        })
      })
    })

    // 保存图实例引用
    graphRef.current = graph

    // 监听窗口大小变化
    const handleResize = () => {
      if (containerRef.current && graph) {
        const width = containerRef.current.scrollWidth
        graph.changeSize(width, height)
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
            <span>图数据详情</span>
          </div>
        }
        bordered={false}>
        <Spin spinning={loading}>
          {detailData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* 基本信息行 */}
              <Row gutter={16}>
                <Col span={6}>
                  <div style={{ marginBottom: '8px', color: '#666' }}>团id:</div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>{detailData.clusterId || clusterId}</div>
                </Col>
                <Col span={6}>
                  <div style={{ marginBottom: '8px', color: '#666' }}>图配置服务编号:</div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>{detailData.graphServiceNo || configId}</div>
                </Col>
                <Col span={6}>
                  <div style={{ marginBottom: '8px', color: '#666' }}>图配置最新描述:</div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>{detailData.configDescription || '-'}</div>
                </Col>
                <Col span={6}>
                  <div style={{ marginBottom: '8px', color: '#666' }}>创建时间:</div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>{detailData.createdAt || '-'}</div>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={24}>
                  <div style={{ marginBottom: '8px', color: '#666' }}>更新时间:</div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>{detailData.updatedAt || '-'}</div>
                </Col>
              </Row>

              {/* 关联介质总数 */}
              <Card type="inner" title={`关联介质总数: ${detailData.totalMediumCount || 0}个`} bordered={false}>
                {renderAttributesTable()}
              </Card>

              {/* 关联介质图 */}
              <Card type="inner" title="关联介质图:" bordered={false}>
                {detailData?.nodes && detailData?.edges ? (
                  <div 
                    ref={containerRef} 
                    style={{ 
                      width: '100%', 
                      height: '600px',
                      border: '1px solid #e8e8e8',
                      borderRadius: '4px',
                      background: '#fafafa'
                    }} 
                  />
                ) : (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
                    暂无图数据
                  </div>
                )}
              </Card>
            </div>
          )}
        </Spin>
      </Card>
    </div>
  )
}
