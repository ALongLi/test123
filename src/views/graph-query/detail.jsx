import React, { useEffect, useState } from 'react'
import { Card, Descriptions, Spin, message, Button, Table, Row, Col } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { getGraphDataDetail } from '@/services/graph-data'

export default function GraphDataDetail(props) {
  const { goto } = props
  const [loading, setLoading] = useState(false)
  const [detailData, setDetailData] = useState(null)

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

  // 渲染关联介质图
  const renderRelationGraph = () => {
    if (!detailData?.graphImage) return null

    // 如果返回的是图片URL或base64
    if (typeof detailData.graphImage === 'string') {
      return (
        <div style={{ textAlign: 'center', padding: '16px' }}>
          <img
            src={detailData.graphImage}
            alt="关联介质图"
            style={{ maxWidth: '100%', height: 'auto' }}
          />
        </div>
      )
    }

    // 如果返回的是图数据对象,暂时以文本形式展示
    return (
      <div style={{ padding: '16px', background: '#f5f5f5', borderRadius: '4px' }}>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
          {JSON.stringify(detailData.graphImage, null, 2)}
        </pre>
      </div>
    )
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
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>{detailData.graphServiceNo || '-'}</div>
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
                {renderRelationGraph()}
              </Card>
            </div>
          )}
        </Spin>
      </Card>
    </div>
  )
}
