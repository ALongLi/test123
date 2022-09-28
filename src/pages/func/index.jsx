import React, { useState, useRef, useEffect, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space } from 'antd'
import useUrlState from '@/hooks/useUrlState'
import { batchAddRelease } from '@/services/feature-manage'
import { getFuncList, deleteFeatureFunction, enableFeatureFunction } from '@/services/func'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import Apply from '@/components/Apply'
import LinkButton from '@/components/LinkButton'

import { getCookie } from '@ctrip/nfes-util'
import { getAuthDomainKey } from '@/utils'
import { runtimeStatus } from '@/utils/enum'
import { isCanOption } from '@/components/AuthWrapper'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { withNavigation } from '@/components/BasePage'

function Index(props) {
  const { goto } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()
  const [urlState, setUrlState] = useUrlState({})

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '函数名称',
      dataIndex: 'funcName',
      initialValue: urlState?.funcName,
    },
    {
      title: '函数描述',
      dataIndex: 'funcDesc',
      initialValue: urlState?.funcDesc,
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
      initialValue: urlState?.updateUserName,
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
        if (isCanOption(roles, ['nse_feature_function:view'])) {
          arr.push(
            <LinkButton
              href={`/feature-manage/func/detailsView?ruleNo=${record.funcName}`}
              goto={goto}>
              查看
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['nse_feature_function:edit'])) {
          if (workDomain == 'common') {
            arr.push(
              ...[
                <LinkButton
                  key="copy"
                  href={`/feature-manage/func/details?type=copy&ruleNo=${record.funcName}`}
                  goto={goto}>
                  复制
                </LinkButton>,
                <CommonShoping
                  record={record}
                  key="shopping"
                  ruleCartType={'FUNCTION'}
                  reload={reload}
                  ruleNo={record?.funcName}
                />,
              ]
            )
          } else {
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
        return arr
      },
    },
  ]
  /**
   * 复制
   * @param {object} record
   */
  const onCopy = async (record) => {
    goto(`/feature-manage/func/details?type=copy&ruleNo=${record.funcName}`)
  }

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    goto(`/feature-manage/func/detailsView?ruleNo=${record.funcName}`)
  }

  /**
   * 批量添加到待发布清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'FUNCTION',
        ruleNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待发布清单吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchAddRelease(param)
        if (res.code === '0') {
          message.success(`批量添加到待发布清单成功${res.body}`)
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
          const { body, code, message: msg } = await getFuncList(relParams)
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
            if (isCanOption(roles, ['nse_feature_function:edit', 'nse_feature_function:view'])) {
              if (workDomain == 'common') {
                arr.push(
                  ...[
                    ...dom.reverse(),
                    <Button
                      icon={<PlusOutlined />}
                      key="submit"
                      type="primary"
                      disabled={!isCanOption(roles, ['nse_feature_function:edit'])}
                      onClick={() => {
                        goto(`/feature-manage/func/details?type=add`)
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
          if (isCanOption(roles, ['nse_feature_function:edit']) && workDomain == 'common') {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待发布清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_feature_function:delete']) && workDomain == 'common') {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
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
