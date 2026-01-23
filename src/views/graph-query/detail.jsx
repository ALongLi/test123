import React, { useEffect, useState, useRef } from 'react'
import { Card, Spin, message, Button, Table, Row, Col } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { getGraphDataDetail } from '@/services/graph-data'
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
      fitView: true,
      fitViewPadding: [40, 40, 40, 40],
    })

    // 渲染数据
    graph.data({ nodes, edges })
    graph.render()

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
