import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/feature-manage'
import { deleteFeatureFunction, enableFeatureFunction, getFuncList } from '@/services/func'
import { getAiEnum, getCategoryList } from '@/services/assistant'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Tag, Tooltip } from 'antd'
import { useCallback, useRef, useState } from 'react'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { isTeant } from '@/utils'
import { getWorkDomain } from '@/utils/common'
import { useSelector } from 'react-redux'

function Index(props) {
  const { goto } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  const workDomain = getWorkDomain()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [allEnum, setAllEnum] = useState({})
  const [batchVisible, setBatchVisible] = useState(false) // 批量上下线
  const [batchType, setBatchType] = useState('')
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
      hideInSearch: true,
      fieldProps: {
        options: allEnum.workflowPlatform,
      },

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
        if (isCanOption(roles, ['nse_feature_function:view', 'B00000178', 'FP29178'])) {
          arr.push(
            <a
              id="btnDetail"
              href={`/assistant/type/detailsView?ruleNo=${record.funcName}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179'])) {
          // 租户管理没有风险域
          if (record.isGlobal) {
            // 系统函数策略平台不能操作
          } else {
            if (workDomain == 'common' || isTeant) {
              arr.push(
                ...[
                  <LinkButton
                    id="btnCopy"
                    key="copy"
                    onClick={() => {
                      window.open(`/assistant/type/details?type=copy&ruleNo=${record.funcName}`)
                    }}>
                    复制
                  </LinkButton>,
                ]
              )
              if (isCanOption(roles, ['B00000074', 'FP31953'])) {
                arr.push(
                  <CommonShoping
                    record={record}
                    key="shopping"
                    ruleCartType={'FUNCTION'}
                    reload={reload}
                    ruleNo={record?.funcName}
                  />
                )
              }
            } else if (isCanOption(roles, ['B00000074', 'FP31953'])) {
              arr.push(
                ...[
                  <CommonShoping
                    record={record}
                    key="shopping"
                    ruleCartType={'FUNCTION'}
                    reload={reload}
                    ruleNo={record?.funcName}
                  />,
                ]
              )
            }
          }
        }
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

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'FUNCTION',
        ruleNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待验证清单吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchAddRelease(param)
        if (res.code === '0') {
          message.success(`批量添加到待验证清单成功${res.body}`)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await enableFeatureFunction({
      ...val,
      enable: batchType === 'online' ? true : false,
      funcNames: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    }
  }
  /**
   * 删除
   * @param {string} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteFeatureFunction({
          funcNames: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          actionRef.current.reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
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
            if (
              isCanOption(roles, [
                'nse_feature_function:edit',
                'nse_feature_function:view',
                'FP29179',
                'B00000179',
              ])
            ) {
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
                        window.open(`/assistant/type/details?type=add`)
                      }}>
                      新建
                    </Button>,
                  ]
                )
              } else {
                return [...dom.reverse()]
              }
            }
            return arr
          },
        }}
        manualRequest={false}
        // scroll={{
        //   x: 1500,
        // }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
          getCheckboxProps: (record) => ({
            disabled: record.isGlobal,
          }),
        }}
        tableAlertRender={false}
        // tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected }) => (
        //   <Space size={24}>
        //     <span>
        //       已选 {selectedRowKeys.length} 项
        //       <a style={{ marginLeft: 8 }} onClick={onCleanSelected}>
        //         取消选择
        //       </a>
        //     </span>
        //   </Space>
        // )}
        toolBarRender={() => {
          let arr = []
          if (
            isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179']) &&
            (workDomain == 'common' || isTeant)
          ) {
            arr.push(
              ...[
                <Button
                  id="btnBatchOnline"
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button
                  id="btnBatchOffline"
                  key="out"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOffline}>
                  批量申请下线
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
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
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
                onClick={onDelete}>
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
        }}></ProTable>
      {/* 批量申请上线/下线 */}
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}

export default withNavigation(Index)
