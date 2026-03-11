import Apply from '@/components/Apply'
import CommonStatus from '@/components/CommonStatus'
import { batchAddRelease } from '@/services/feature-manage'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useCallback, useRef, useState } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import {
  batchDeleteConfig,
  configList,
  enableConfig,
  offlineConfig,
  publishConfig,
} from '@/services/dataproxy'
import { runtimeStatus } from '@/utils/enum'
import { useSelector } from 'react-redux'

function Index(props) {
  const { goto } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const webSite = useSelector(({ common }) => common?.webSite)
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '服务名称',
      dataIndex: 'serviceId',
    },
    {
      title: '服务描述',
      dataIndex: 'desc',
    },
    {
      title: '站点',
      dataIndex: 'region',
      valueEnum: webSite.map,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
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
      dataIndex: 'createTime',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    // {
    //   title: '脚本内容',
    //   dataIndex: 'scriptBody',
    //   hideInTable: true,
    // },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateTime - b.updateTime,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',

      render: (_, record) => [
        <a
          id="btnDetail"
          key="btnDetail"
          href={`/dataproxy/access/test/detail?type=edit&ruleNo=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          接入契约
        </a>,
        <a
          id="account-info"
          key="account-info"
          href={`/dataproxy/access/test/account-info?ruleNo=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          账号信息
        </a>,
        <a
          id="security-config"
          key="security-config"
          href={`/dataproxy/access/test/security-config?ruleNo=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          安全配置
        </a>,
        <a
          id="server-test"
          key="server-test"
          href={`/feature-manage/func/detailsView?ruleNo=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          服务测试
        </a>,
      ],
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
    let res
    // = await enableConfig({
    //   ...val,
    //   isEnable: batchType === 'online' ? true : false,
    //   configIds: selectedRowKeys,
    // })
    if (batchType === 'online') {
      res = await publishConfig({
        ...val,

        configIds: selectedRowKeys,
      })
    } else {
      res = await offlineConfig({
        ...val,

        configIds: selectedRowKeys,
      })
    }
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
        let res = await batchDeleteConfig({
          configIds: selectedRowKeys,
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
  const handleEnable = useCallback(async () => {
    let res = await enableConfig({
      configIds: selectedRowKeys,
      isEnable: true,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      reload()
    }
  }, [])
  const handleDisabled = useCallback(async () => {
    let res = await enableConfig({
      configIds: selectedRowKeys,
      isEnable: false,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      reload()
    }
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
        rowKey="configId"
        actionRef={actionRef}
        formRef={formRef}
        columns={initColumns}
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
          const { body } = await configList(relParams)
          // setUrlState(params)
          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
          }
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (
              isCanOption(roles, [
                'nse_feature_function:edit',
                'nse_feature_function:view',
                'FP29179',
                'B00000179',
              ])
            ) {
              arr.push(
                <Button
                  id="btnAdd"
                  icon={<PlusOutlined />}
                  key="add"
                  type="primary"
                  disabled={
                    !isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179'])
                  }
                  onClick={() => {
                    window.open(`/dataproxy/access/test/detail?type=add`)
                  }}>
                  新建
                </Button>
              )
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
          if (isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179'])) {
            arr.push(
              ...[
                <Button
                  id="btnBatchEnable"
                  key="enable"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleEnable}>
                  批量启用
                </Button>,
                <Button
                  id="btnBatchDisabled"
                  key="disabled"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleDisabled}>
                  批量禁用
                </Button>,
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
          // if (isCanOption(roles, ['shopping_cart:add', 'B00000074', 'FP31953'])) {
          //   arr.push(
          //     ...[
          //       <Button
          //         id="btnBatchPulish"
          //         key="add"
          //         disabled={selectedRowKeys.length === 0}
          //         onClick={handleBatchAddRelease}>
          //         批量添加到待验证清单
          //       </Button>,
          //     ]
          //   )
          // }
          if (isCanOption(roles, ['nse_feature_function:delete', 'B00000180', 'FP30600'])) {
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
