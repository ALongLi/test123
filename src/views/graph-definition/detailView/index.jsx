import { Button, Card, Col, Row, Space, Table, Descriptions } from 'antd'
import React, { useState, useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { getConfigById } from '@/services/graph-config'
import { withNavigation } from '@/components/BasePage'
import styles from './index.module.scss'

function DetailView({ goto, query }) {
  const { graphServiceNo } = query
  const configId = graphServiceNo
  const [details, setDetails] = useState({})

  // 配置信息数据源
  const [dataSource, setDataSource] = useState([])

  // 样本信息数据源
  const [sampleDataSource, setSampleDataSource] = useState([])

  // 团id数据源
  const [clusterData, setClusterData] = useState({
    clusterName: '溯源id',
    clusterDesc: 'cluster_id'
  })

  // 有效期类型枚举
  const validTypeEnum = {
    NEVER: '永久有效',
    CUSTOMIZE: '自定义有效期',
  }

  // 有效期计算字段枚举
  const validFieldEnum = {
    SYSTEM: '默认',
    CUSTOMIZE: '自定义',
  }

  // 初始化加载数据
  useEffect(() => {
    loadInitData()
  }, [graphServiceNo])

  const loadInitData = async () => {
    if (configId) {
      const res = await getConfigById(configId)
      if (res.code === '0') {
        const detail = res.body || {}
        const draftSnapshot = detail.draftSnapshot || {}
        
        // 处理配置信息数据
        const configData =
          draftSnapshot.vertices?.map((item) => ({
            ...item,
            isVertex: item?.type === 'GROUP',
          })) || []
        setDataSource(configData)
        
        // 处理样本信息数据
        const sampleData = draftSnapshot.labels?.map((item) => ({ 
          ...item, 
        })) || []
        setSampleDataSource(sampleData)

        // 处理团id数据
        if (detail.cluster) {
          setClusterData({ 
            clusterName: '溯源id', 
            clusterDesc: detail.cluster.clusterDesc || 'cluster_id' 
          })
        }

        setDetails({
          ...detail,
          draftSnapshot,
        })
      }
    }
  }

  // 配置信息列的定义
  const columns = [
    {
      title: '介质名称',
      dataIndex: 'name',
      width: 150,
    },
    {
      title: '介质描述',
      dataIndex: 'desc',
      width: 200,
    },
    {
      title: '是否置为顶点',
      dataIndex: 'isVertex',
      width: 150,
      render: (val) => (val ? '是' : '否'),
    },
  ]

  // 团id列的定义
  const clusterColumns = [
    {
      title: '团id名称',
      dataIndex: 'clusterName',
      width: '40%',
    },
    {
      title: '团id描述',
      dataIndex: 'clusterDesc',
      width: '60%',
    },
  ]

  // 样本信息列的定义
  const sampleColumns = [
    {
      title: '样本标签名称',
      dataIndex: 'name',
    },
    {
      title: '样本标签描述',
      dataIndex: 'desc',
    },
  ]

  return (
    <div className={styles.graphDetails}>
      <Card title="基础信息">
        <ProDescriptions
          column={1}
          labelStyle={{
            width: '150px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          columns={[
            {
              title: '图配置名称',
              dataIndex: ['configId', 'configId'],
            },
            {
              title: '图配置描述',
              dataIndex: 'desc',
            },
            {
              title: '备注',
              dataIndex: 'remark',
            },
          ]}
        />
      </Card>

      <Card title="配置信息" style={{ marginTop: '20px' }}>
        <Row>
          <Col span={24}>
            <Descriptions
              labelStyle={{
                width: '150px',
                justifyContent: 'flex-end',
              }}
              column={1}
              title="介质配置"
            />
            <Table
              rowKey="id"
              columns={columns}
              dataSource={dataSource}
              pagination={false}
              style={{ marginBottom: '20px' }}
            />
          </Col>

          <Col span={24}>
            <Descriptions
              labelStyle={{
                width: '150px',
                justifyContent: 'flex-end',
              }}
              column={1}
              title="团id"
            />
            <Table
              columns={clusterColumns}
              dataSource={[clusterData]}
              pagination={false}
              rowKey="clusterName"
            />
          </Col>
        </Row>
      </Card>

      <Card title="样本信息" style={{ marginTop: '20px' }}>
        <Row>
          <Col span={24}>
            <Descriptions
              labelStyle={{
                width: '150px',
                justifyContent: 'flex-end',
              }}
              column={1}
              title="样本配置"
            />
            <Table
              rowKey="id"
              columns={sampleColumns}
              dataSource={sampleDataSource}
              pagination={false}
            />
          </Col>
        </Row>
      </Card>

      <Card title="有效期设置" style={{ marginTop: '20px' }}>
        <ProDescriptions
          column={1}
          labelStyle={{
            width: '150px',
            justifyContent: 'flex-end',
          }}
          dataSource={details.draftSnapshot || {}}
          columns={[
            {
              title: '有效期类型',
              dataIndex: 'evictionPolicy',
              render: (val) => validTypeEnum[val] || '-',
            },
            details.draftSnapshot?.evictionPolicy === 'CUSTOMIZE'
              ? {
                  title: '有效期（天数）',
                  dataIndex: 'ttlDay',
                  render: (val) => val || 0,
                }
              : null,
            details.draftSnapshot?.evictionPolicy === 'CUSTOMIZE'
              ? {
                  title: '有效期计算字段',
                  dataIndex: 'timeFieldType',
                  render: (val) => validFieldEnum[val] || '-',
                }
              : null,
            details.draftSnapshot?.evictionPolicy === 'CUSTOMIZE' &&
            details.draftSnapshot?.timeFieldType === 'CUSTOMIZE'
              ? {
                  title: '表定义字段',
                  dataIndex: 'timeField',
                }
              : null,
          ].filter(Boolean)}
        />
      </Card>

      <div className={styles.graphDetails_footer}>
        <div className={styles.graphDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/graph-definition')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default withNavigation(DetailView)
