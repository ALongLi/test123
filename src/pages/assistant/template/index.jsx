import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Tooltip } from 'antd'
import { useCallback, useRef, useState } from 'react'
import { useAsyncEffect } from 'ahooks'
import { getAiEnum, getCategoryTemplateList, batchTemplateEnable, batchTemplateDelete, getTemplateUsageCount } from '@/services/assistant'
import { withNavigation } from '@/components/BasePage'
import { useSelector } from 'react-redux'

function Index() {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [allEnum, setAllEnum] = useState({})
  // 批量上下线 --end
  const initColumns = [
    {
      title: 'id',
      dataIndex: 'id',
      hideInSearch: true,
      hideInTable: true
    },
    {
      title: '分类名称',
      dataIndex: 'categoryName',
    },
    {
      title: '分类描述',
      dataIndex: 'description',
    },
    {
      title: '开场问题',
      dataIndex: 'openingQuestions',
      hideInSearch: true,
      ellipsis: true,
      render: (_, record) => {
        const questions = record?.openingQuestions || []
        return (
          <Tooltip
            placement="topLeft"
            color="green"
            title={
              <div style={{ maxWidth: 400 }}>
                {questions.map((question, index) => (
                  <div key={index} style={{ marginBottom: index < questions.length - 1 ? 8 : 0 }}>
                    {index + 1}. {question}
                  </div>
                ))}
              </div>
            }
            overlayStyle={{ maxWidth: 500 }}
          >
            <span>{questions.join('、')}</span>
          </Tooltip>
        )
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      width: 100,
      valueEnum: {
        enabled: { text: '启用', status: 'Success' },
        disabled: { text: '禁用', status: 'Error' },
      },
    },
    {
      title: '工作流平台',
      dataIndex: 'workflowPlatform',
      valueType: 'select',
      valueEnum: allEnum.workflowPlatform,
    },
    {
      title: '创建人',
      dataIndex: 'createdBy',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updatedBy',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        // if (isCanOption(roles, ['nse_feature_function:view', 'B00000178', 'FP29178'])) {
        arr.push(
          <a
            id="btnDetail"
            href={`/assistant/template/details?type=view&id=${record.id}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        )
        arr.push(
          <a
            id="btnDetail"
            href={`/assistant/template/details?type=edit&id=${record.id}`}
            target="_blank"
            rel="noreferrer">
            编辑
          </a>
        )
        // }
        return arr
      },
    },
  ]

  // 获取枚举
  useAsyncEffect(async () => {
    // 获取枚举
    const { code, body } = await getAiEnum()
    if (code === '0') {
      setAllEnum(body)
    }
  }, [])


  // 批量操作 -- 快捷/启用/禁用/删除
  const handleBatch = async (type, value) => {
    //模板的禁用、删除需要先调用后端的一个查询接口category-template/count-usage/{id} 入参是refTemplateId。
    // 获取到有多少个其他平台正在使用，作为二次确认的提示内容
    let usageCount = 0
    if ((type === 'enable' && !value) || type === 'delete') {
      const { code, body } = await getTemplateUsageCount(selectedRowKeys)
      if (code === '0') {
        usageCount = body?.systemCount
      }
    }

    Modal.confirm({
      title: `确认批量操作`,
      content: (() => {
        if (type === 'enable' && value) return '确认要批量启用吗？'
        if ((type === 'enable' && !value) || type === 'delete') {
          return (
            <div>
              <div style={{ marginBottom: 16, fontSize: 14 }}>
                确认批量{type === 'enable' ? '禁用' : '删除'}吗？
              </div>
              <div style={{
                padding: '12px 16px',
                background: '#fff7e6',
                border: '1px solid #ffd591',
                borderRadius: 4,
                marginBottom: 12
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: '#d46b08',
                  marginBottom: 8
                }}>
                  <ExclamationCircleOutlined style={{ marginRight: 6, fontSize: 16 }} />
                  <span style={{ fontWeight: 500 }}>当前选中 {selectedRowKeys.length} 个模板</span>
                </div>
                {usageCount && Object.keys(usageCount).length > 0 && (
                  <div style={{ fontSize: 13, color: '#595959' }}>
                    <div style={{ marginBottom: 6, fontWeight: 500 }}>引用情况：</div>
                    {Object.keys(usageCount).map((item, index) => {
                      return (
                        <div
                          key={index}
                          style={{
                            padding: '4px 8px',
                            borderRadius: 2,
                            marginBottom: 4,
                            fontWeight: 500
                          }}
                        >
                          <span style={{ color: '#262626' }}>{item}</span>
                          <span style={{
                            marginLeft: 8,
                            color: 'red',
                          }}>
                            {usageCount[item]} 处引用
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )
        }
        if (type === 'delete') return '确认要批量删除模板吗？'
        return '确认要执行此操作吗'
      })(),
      onOk: async () => {
        let res
        if (type === 'enable') {
          // 批量启用/禁用
          res = await batchTemplateEnable(selectedRowKeys, value)
        } else if (type === 'delete') {
          // 批量删除
          res = await batchTemplateDelete(selectedRowKeys)
        }
        if (res.code === '0') {
          message.success(res.message)
          reload()
        } else {
          message.warning(res.message)
        }
      }
    })

  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    setSelectedRowKeys([])
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          const { body } = await getCategoryTemplateList(relParams)

          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSize: 50,
        }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []

            arr.push(
              ...[
                ...dom.reverse(),
                <Button
                  id="btnAdd"
                  icon={<PlusOutlined />}
                  key="add"
                  type="primary"
                  onClick={() => {
                    window.open(`/assistant/template/details?type=add`)
                  }}>
                  新建
                </Button>,
              ]
            )


            return arr
          },
        }}
        columnsState={{
          defaultValue: {// 初始列状态, 隐藏
            createdBy: { show: false },
            updatedBy: { show: false },
            createdAt: { show: false },
            updatedAt: { show: false },
          },
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          arr.push(
            ...[
              <Button
                id="btnBatchPulish"
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={() => handleBatch('enable', true)}>
                批量启用
              </Button>,
              <Button
                id="btnBatchPulish"
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={() => handleBatch('enable', false)}>
                批量禁用
              </Button>,
              <Button
                id="btnBatchDel"
                key="del"
                disabled={selectedRowKeys.length === 0}
                onClick={() => handleBatch('delete')}>
                批量删除
              </Button>
            ]
          )
          return arr
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }} />
    </>
  )
}

export default withNavigation(Index)
