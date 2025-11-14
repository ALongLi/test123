import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Tag, Tooltip } from 'antd'
import { useCallback, useRef, useState } from 'react'
import { useAsyncEffect } from 'ahooks'
import { getAiEnum, getCategoryList, batchShortcut, batchEnable, batchDelete } from '@/services/assistant'
import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { isTeant } from '@/utils'
import { getWorkDomain } from '@/utils/common'
import { useSelector } from 'react-redux'
import TemplateListModal from './TemplateListModal'

const DifyIcon = () => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 60 60" style={{ fill: 'none' }}>
      <circle cx="30" cy="30" r="28" stroke="#0033FF" strokeWidth="2" fill="white" />
      <g transform="translate(6, 19)">
        <g id="White=False">
          <g id="if">
            <path d="M21.2002 3.73454C22.5633 3.73454 23.0666 2.89917 23.0666 1.86812C23.0666 0.837081 22.5623 0.00170898 21.2002 0.00170898C19.838 0.00170898 19.3337 0.837081 19.3337 1.86812C19.3337 2.89917 19.838 3.73454 21.2002 3.73454Z" style={{ fill: '#0033FF' }} />
            <path d="M27.7336 4.13435V5.33473H24.6668V8.00171H27.7336V14.6687H22.6668V5.33567H15.9998V8.00265H19.7336V14.6696H15.3337V17.3366H35.3337V14.6696H30.6668V8.00265H35.3337V5.33567H30.6668V2.66869H35.3337V0.00170898H31.8671C29.5877 0.00170898 27.7336 1.8559 27.7336 4.13529V4.13435Z" style={{ fill: '#0033FF' }} />
          </g>
          <g id="Dy">
            <path d="M5.66698 0.000940576H0V17.334H5.66698C12.667 17.334 14.667 13.334 14.667 8.66698C14.667 4 12.667 0 5.66698 0V0.000940576ZM5.73377 14.6679H3.20038V2.66792H5.73377C9.75823 2.66792 11.4666 4.64346 11.4666 8.66792C11.4666 12.6924 9.75823 14.6679 5.73377 14.6679Z" style={{ fill: 'black' }} />
            <path d="M44.8335 5.3349L42.1665 14.0019L39.4995 5.3349H36.333L40.2013 16.5466C40.604 17.714 39.9229 18.6679 38.6886 18.6679H37.333V21.3349H39.3255C41.063 21.3349 42.6265 20.2361 43.2145 18.6011L48 5.3349H44.8335Z" style={{ fill: 'black' }} />
          </g>
        </g>
      </g>
    </svg>
  )
}

function Index() {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [allEnum, setAllEnum] = useState({})
  const [templateListModalVisible, setTemplateListModalVisible] = useState(false)
  // 批量上下线 --end
  const initColumns = [
    {
      title: 'id',
      dataIndex: 'categoryId',
      hideInSearch: true,
      hideInTable: true
    },
    {
      title: '分类名称',
      dataIndex: 'categoryName',
      render: (_, record) => {
        return <>{record.categoryName} {record.refTemplateId ? <Tag color="blue">模板</Tag> : ''}</>
      }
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
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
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
      title: '快捷入口',
      dataIndex: 'showShortcut',
      width: 100,
      valueEnum: {
        true: { text: '是' },
        false: { text: '否' },
      },
    },
    {
      title: '工作流平台',
      dataIndex: 'workflowPlatform',
      valueType: 'select',
      width: 120,
      align: 'center',
      valueEnum: allEnum.workflowPlatform,
      render: (_, record) => {
        const platform = record.workflowPlatform
        const platformText = allEnum.workflowPlatform?.[platform]

        let icon = null
        if (platform === 'dify') {
          icon = <DifyIcon />
        } else if (platform === 'feishu') {
          icon = <img src={'/static/feishu.png'} alt="feishu" style={{ width: 20, height: 22 }} />
        } else if (platform === 'icopilot') {
          icon = <img src={'/static/icopilot.png'} alt="icopilot" style={{ width: 20, height: 22 }} />
        }

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {icon}
            <span style={{ fontWeight: 500, color: '#595959' }}>{platformText}</span>

          </div>
        )
      }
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
            href={`/assistant/type/details?type=view&categoryId=${record.categoryId}&templateId=${record.refTemplateId}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        )
        arr.push(
          <a
            id="btnDetail"
            href={`/assistant/type/details?type=edit&categoryId=${record.categoryId}&templateId=${record.refTemplateId}`}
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
    // console.log('selectedRowKeys', selectedRowKeys)
    // console.log('type', type)
    // console.log('value', value)
    let res

    Modal.confirm({
      title: `确认批量操作`,
      content: (() => {
        if (type === 'shortcut' && value) return '确认要设置快捷入口吗？'
        if (type === 'shortcut' && !value) return '确认要取消快捷入口吗？'
        if (type === 'enable' && value) return '确认要批量启用吗？'
        if (type === 'enable' && !value) return '请确认要批量禁用吗？'
        if (type === 'delete') return '确认要批量删除分类吗？'
        return '确认要执行此操作吗'
      })(),
      onOk: async () => {
        if (type === 'shortcut') {
          // 批量快捷/取消快捷
          res = await batchShortcut(selectedRowKeys, value)
        } else if (type === 'enable') {
          // 批量启用/禁用
          res = await batchEnable(selectedRowKeys, value)
        } else if (type === 'delete') {
          // 批量删除
          res = await batchDelete(selectedRowKeys)
        }

        if (res.code === '0') {
          message.success(res.message)
          reload()
        } else {
          message.warning(res.message)
        }
      },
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
        rowKey="categoryId"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          const { body } = await getCategoryList(relParams)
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
                    setTemplateListModalVisible(true)
                  }}>
                  新建
                </Button>,
              ]
            )


            return arr
          },
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
          getCheckboxProps: (record) => ({
            disabled: record.isGlobal,
          }),
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          arr.push(
            ...[
              <Button
                id="btnBatchOnline"
                key="show"
                disabled={selectedRowKeys.length === 0}
                onClick={() => handleBatch('shortcut', true)}>
                设置快捷入口
              </Button>,
              <Button
                id="btnBatchOffline"
                key="out"
                disabled={selectedRowKeys.length === 0}
                onClick={() => handleBatch('shortcut', false)}>
                取消快捷入口
              </Button>,
            ]
          )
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
        columnsState={{
          defaultValue: {// 初始列状态, 隐藏
            createdBy: { show: false },
            updatedBy: { show: false },
            createdAt: { show: false },
            updatedAt: { show: false },
          },
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }} />


      <TemplateListModal
        templateListModalVisible={templateListModalVisible}
        setTemplateListModalVisible={setTemplateListModalVisible}
        valueEnum={allEnum.workflowPlatform}
      />

    </>
  )
}

export default withNavigation(Index)
