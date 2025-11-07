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

function Index() {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  const workDomain = getWorkDomain()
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
            href={`/assistant/type/details?type=view&categoryId=${record.categoryId}`}
            target="_blank"
            rel="noreferrer">
            查看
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
    console.log('selectedRowKeys', selectedRowKeys)
    console.log('type', type)
    console.log('value', value)
    let res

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
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []
            if (workDomain == 'common' || isTeant) {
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
            } else {
              return [...dom.reverse()]
            }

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
          if (isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179']) && (workDomain == 'common' || isTeant)) {
            arr.push(
              ...[
                <Button
                  id="btnBatchOnline"
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => handleBatch('shortcut', true)}>
                  批量快捷
                </Button>,
                <Button
                  id="btnBatchOffline"
                  key="out"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => handleBatch('shortcut', false)}>
                  取消快捷
                </Button>,
              ]
            )
          }
          if (
            isCanOption(roles, ['shopping_cart:add', 'B00000074', 'FP31953']) &&
            (workDomain == 'common' || isTeant)
          ) {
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
              ]
            )
          }
          if (
            isCanOption(roles, ['nse_feature_function:delete', 'B00000180', 'FP30600']) &&
            (workDomain == 'common' || isTeant)
          ) {
            arr.push(
              <Button
                id="btnBatchDel"
                key="del"
                disabled={selectedRowKeys.length === 0}
                onClick={() => handleBatch('delete')}>
                批量删除
              </Button>
            )
          }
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


      <TemplateListModal
        templateListModalVisible={templateListModalVisible}
        setTemplateListModalVisible={setTemplateListModalVisible}
        valueEnum={allEnum.workflowPlatform}
      />

    </>
  )
}

export default withNavigation(Index)
