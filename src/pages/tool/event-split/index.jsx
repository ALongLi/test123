import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/feature-manage'
import { deleteFeatureFunction, enableFeatureFunction, getFuncList } from '@/services/func'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useCallback, useRef, useState } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { isTeant } from '@/utils'
import { getWorkDomain } from '@/utils/common'
import { runtimeStatus } from '@/utils/enum'
import { useSelector } from 'react-redux'

function Index(props) {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead || {})
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const workDomain = getWorkDomain()

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      width: 200,
      render: (_, record) => {
        return record.epNos?.map((item, index) => {
          return <div key={`${record.id}-${item}`}>{`${item}-${eventPointRead.map[item]}`}</div>
        })
      },
      valueEnum: eventPointRead?.selectMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
        mode: 'multiple',
      },
      ellipsis: true,
    },

    {
      title: '配置名称',
      dataIndex: 'funcName',
      hideInSearch: true,
    },

    {
      title: '优先级',
      dataIndex: 'funcName',
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '函数状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },

    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '脚本内容',
      dataIndex: 'scriptBody',
      hideInTable: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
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
              href={`/feature-manage/func/detailsView?ruleNo=${record.funcName}`}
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
                      window.open(
                        `/feature-manage/func/details?type=copy&ruleNo=${record.funcName}`
                      )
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
        rowKey="funcName"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          const { body } = await getFuncList(relParams)
          // setUrlState(params)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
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
                      disabled={
                        !isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179'])
                      }
                      onClick={() => {
                        window.open(`/tool/event-split/details?type=add`)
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
