import { Button, Card, Space, Table } from 'antd'
import React, { useState, useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { getConfigById, getConfigHistoryById, historyList, getGraphServiceEnum } from '@/services/graph-config'
import { withNavigation } from '@/components/BasePage'

function DetailView({ goto, query }) {
  const { graphServiceNo, version } = query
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

  // 图类型枚举（key -> label 映射）
  const [graphTypeMap, setGraphTypeMap] = useState({})

  // 是否为 model 类型
  const isModelType = details.graphType === 'model'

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

  useEffect(() => {
    getGraphServiceEnum().then((res) => {
      if (res.code === '0' && Array.isArray(res.body)) {
        const map = {}
        res.body.forEach((item) => { map[item.key] = item.value })
        setGraphTypeMap(map)
      }
    })
  }, [])

  // 初始化加载数据
  useEffect(() => {
    loadInitData()
  }, [graphServiceNo, version])

  const loadInitData = async () => {
    if (configId) {
      // 如果有 version 参数，调用历史版本接口，否则调用当前版本接口
      const res = version
        ? await getConfigHistoryById(configId, version)
        : await getConfigById(configId)
      
      if (res.code === '0') {
        const detail = res.body || {}
        
        // 优先取 onlineSnapshot，当 onlineSnapshot 为 null 或空时才取 draftSnapshot
        // 如果是历史版本，数据结构可能在 snapshot 字段中
        const snapshot = detail.onlineSnapshot || detail.snapshot || detail.draftSnapshot || {}
        
        // 处理配置信息数据
        const configData =
          snapshot.vertices?.map((item) => ({
            ...item,
            isVertex: item?.type === 'GROUP',
          })) || []
        
        // 将 isVertex 为 true 的数据放在第一行展示
        const sortedConfigData = [
          ...configData.filter(item => item.isVertex === true),
          ...configData.filter(item => item.isVertex !== true)
        ]
        
        setDataSource(sortedConfigData)
        
        // 处理样本信息数据
        const sampleData = snapshot.labels?.map((item) => ({ 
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
          draftSnapshot: snapshot,
          // 如果是历史版本，保存版本号
          version: version || detail.version,
        })
      }
    }
  }

  // 配置信息列的定义（含顶点列，用于非 model 类型）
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

  // model 类型介质配置列（无顶点列）
  const modelColumns = [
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

  // 版本信息列的定义
  const versionColumns = [
    {
      title: '版本号',
      dataIndex: ['snapshotId', 'version'],
      render: (val) => val || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        RELEASE: { text: '草稿版本', status: 'Success' },
        HISTORY: { text: '历史版本', status: 'Default' },
        ONLINE: { text: '线上版本', status: 'Processing' },
      },
    },
    {
      title: '变更描述',
      dataIndex: 'comment',
      ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createdByUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
    },
    {
      title: '操作',
      width: 150,
      key: 'option',
      valueType: 'option',
      render: (_, record) => {
        const versionNum = record?.snapshotId?.version
        return [
          <a
            key="view"
            onClick={() => {
              goto(`/graph-config-service/definition/detailsView?type=view&graphServiceNo=${configId}&version=${versionNum}`)
            }}>
            查看
          </a>,
          <a
            key="edit"
            onClick={() => {
              goto(`/graph-config-service/definition/details?type=edit&graphServiceNo=${configId}&version=${versionNum}`)
            }}
            style={{ marginLeft: 8 }}>
            编辑
          </a>,
        ]
      },
    },
  ]

  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
          title=""
          column={1}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          columns={[
            {
              title: '图类型',
              dataIndex: 'graphType',
              render: (val) => graphTypeMap[val] || val || '-',
            },
            {
              title: '图配置名称',
              dataIndex: ['configId', 'configId'],
              copyable: true,
            },
            {
              title: '图配置描述',
              dataIndex: 'desc',
            },
            {
              title: '备注',
              dataIndex: 'remark',
            },
            version ? {
              title: '版本号',
              dataIndex: 'version',
              render: () => version,
            } : null,
            version ? {
              title: '变更描述',
              dataIndex: 'comment',
            } : null,
          ].filter(Boolean)}
        />
      </Card>

      <Card title="配置信息" style={{ marginTop: '20px' }}>
        <ProDescriptions
          title="介质配置"
          column={1}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
        />
        <Table
          rowKey="id"
          columns={isModelType ? modelColumns : columns}
          dataSource={dataSource}
          pagination={false}
          style={{ marginBottom: isModelType ? 0 : '20px' }}
        />

        {!isModelType && (
          <>
            <ProDescriptions
              title="团id"
              column={1}
              labelStyle={{
                width: '120px',
                justifyContent: 'flex-end',
              }}
            />
            <Table
              columns={clusterColumns}
              dataSource={[clusterData]}
              pagination={false}
              rowKey="clusterName"
            />
          </>
        )}
      </Card>

      {!isModelType && (
        <Card title="样本信息" style={{ marginTop: '20px' }}>
          <ProDescriptions
            title="样本配置"
            column={1}
            labelStyle={{
              width: '120px',
              justifyContent: 'flex-end',
            }}
          />
          <Table
            rowKey="id"
            columns={sampleColumns}
            dataSource={sampleDataSource}
            pagination={false}
          />
        </Card>
      )}

      {!isModelType && (
        <Card title="有效期设置" style={{ marginTop: '20px', marginBottom: '20px' }}>
          <ProDescriptions
            title=""
            column={1}
            labelStyle={{
              width: '120px',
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
            ].filter(Boolean)}
          />
        </Card>
      )}

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/graph-config-service/definition')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>

      {!version && configId && (
        <Card title="版本信息">
          <ProTable
            columns={versionColumns}
            request={async (params) => {
              const relParams = {
                configId: configId,
                pageNo: params.current,
                pageSize: params.pageSize,
              }
              const { body } = await historyList(relParams)
              return {
                data: body || [],
                success: true,
              }
            }}
            rowKey="id"
            pagination={{
              showQuickJumper: true,
              defaultPageSize: 10,
            }}
            search={false}
            dateFormatter="string"
            headerTitle=""
            toolBarRender={() => []}
          />
        </Card>
      )}
    </div>
  )
}

export default withNavigation(DetailView)
