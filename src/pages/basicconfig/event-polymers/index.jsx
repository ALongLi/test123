import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/feature-manage'
import { deleteFeatureFunction, enableFeatureFunction, getFuncList } from '@/services/func'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import React, { useCallback, useRef, useState } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { getAuthDomainKey } from '@/utils'
import { runtimeStatus } from '@/utils/enum'
import { getCookie } from '@ctrip/nfes-util'
import { useSelector } from 'react-redux'
import { del, getList, edit } from '@/services/aggregate'

function Index(props) {
  const { goto } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '名称',
      dataIndex: 'processName',
    },
    {
      title: '描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },

    {
      title: '状态',
      dataIndex: 'enabled',
      hideInSearch: true,
      valueEnum: {
        false: {
          text: '禁用',
          status: 'Error',
        },
        true: {
          text: '启用',
          status: 'Success',
        },
      },
    },

    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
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
              id="btnDetail"
              onClick={async () => {
                // TODO  状态更改

                await edit({
                  ...record,
                  enabled: !record.enabled,
                })
                reload()
              }}>
              {record.enabled ? '禁用' : '启用'}
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['nse_feature_function:edit'])) {
          arr.push(
            ...[
              <LinkButton
                id="btnCopy"
                key="copy"
                href={`/basicconfig/event/polymers/details?type=edit&id=${record.id}`}
                goto={goto}>
                修改
              </LinkButton>,
              <LinkButton
                id="btnDetail"
                key="del"
                // href={`/basicconfig/event/polymers/details?type=add&ruleNo=${record.id}`}
                onClick={async () => {
                  const { code } = await del(record.id)
                  reload()
                }}>
                删除
              </LinkButton>,
            ]
          )
        }
        return arr
      },
    },
  ]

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
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current

          const { body } = await getList(params)
          // setUrlState(params)

          return {
            data: body || [],
            success: true,
            total: body?.length || 0,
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
                      id="btnAdd"
                      icon={<PlusOutlined />}
                      key="add"
                      type="primary"
                      disabled={!isCanOption(roles, ['nse_feature_function:edit'])}
                      onClick={() => {
                        goto(`/basicconfig/event/polymers/details?type=add`)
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
