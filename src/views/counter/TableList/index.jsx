import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space, Tag } from 'antd'
import { batchAddRelease } from '@/services/feature-manage'
import { queryCounterList, deleteCounter, applyEnable } from '@/services/counter'
import CommonShoping from '@/components/CommonShoping'
import { isCanOption } from '@/utils/member'
import Apply from '../Modal/Apply'
import CommonStatus from '@/components/CommonStatus'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import './index.scss'
import './index.ctc.css'
import { runtimeStatus } from '@/utils/enum'
import { useSelector } from 'react-redux'
export const getEnumMap = (enumMap = []) => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.key) {
      newEnumMap[item?.key] = {
        text: item?.desc,
      }
    }
  })
  return newEnumMap
}
function TableList(props) {
  const {
    goto,
    roles,
    eventPoint: { list },
    eventPointRead,
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  // 批量上下线 --end
  const eventPointMap = getEnumMap(eventPointRead?.readList)
  const initColumns = [
    {
      title: 'CP点',
      dataIndex: 'epNos',
      valueEnum: eventPointMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      ellipsis: true,
      hideInTable: true,
    },
    {
      title: '流量名称',
      dataIndex: 'flowName',
      // ellipsis: true,
      width: 250,
      fixed: 'left',
    },
    {
      title: '流量描述',
      dataIndex: 'flowDesc',
      // ellipsis: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },

    {
      title: '统计主体',
      dataIndex: 'principal',
      width: 300,
      render: (_, record) => {
        return record?.principal?.split(',')?.map((v, index) => {
          return (
            v && (
              <Tag key={v} color="blue" style={{ marginLeft: '2px', marginBottom: '5px' }}>
                {v}
              </Tag>
            )
          )
        })
      },
      //  ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '运行站点',
      dataIndex: 'platform',
      valueEnum: webSite.map,
      render: (_, record) => {
        const site = record?.platform || []
        return site
          ? site?.map((item, i) => (
              <Tag color={item == 'TRIP' ? 'blue' : 'green'} key={i} style={{ marginRight: '5px' }}>
                {webSite.map[item]}
              </Tag>
            ))
          : '-'
      },
    },
    {
      title: '是否验证完成',
      dataIndex: 'valid',
      hideInSearch: true,
      hideInTable: window.tenantAndDomain?.rsk_tenant_id != 'finance',
      valueEnum: {
        false: {
          text: '未验证',
          status: 'Error',
        },
        true: {
          text: '已验证',
          status: 'Success',
        },
      },
    },

    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      ellipsis: true,
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      // hideInSearch: true,
    },
    {
      title: '只看自己',
      dataIndex: 'onlyViewMyself',
      hideInTable: true,
      valueType: 'radio',
      initialValue: 'true',
      valueEnum: {
        false: { text: '全部' },
        true: { text: '只看自己' },
      },
    },
    {
      title: '操作',
      key: 'option',
      width: 220,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          <AuthWrapper auth={['counter_data_flow:view', 'B00000164']} key="view">
            <LinkButton
              key="view"
              onClick={() => {
                window.open(`/counter/detailsView?ruleNo=${record.flowName}`)
              }}>
              查看
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['counter_data_flow:view', 'B00000164']} key="query">
            <LinkButton
              key="query"
              onClick={() => {
                window.open(`/counter/query?ruleNo=${record.flowName}`)
              }}
              disabled={record?.onlineEnable === null}>
              实时查询
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['counter_data_flow:view', 'B00000164']} key="verify">
            {window.tenantAndDomain?.rsk_tenant_id == 'finance' && (
              <LinkButton
                key="verify"
                disabled={!(record?.draftEnable === true)}
                onClick={() => {
                  window.open(`/counter/verify?ruleNo=${record.flowName}`)
                }}>
                验证
              </LinkButton>
            )}
          </AuthWrapper>,
          <AuthWrapper auth={['counter_data_flow:edit', 'B00000163']} key="copy">
            <LinkButton
              key="copy"
              onClick={() => {
                window.open(`/counter/details?type=copy&ruleNo=${record.flowName}`)
              }}
              // disabled={!(record?.draftEnable === true)}
            >
              复制
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000074']} key="edit">
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'COUNTER_FLOW_DATA'}
              reload={reload}
              ruleNo={record?.flowName}
            />
          </AuthWrapper>,
        ]
        return arr
      },
    },
  ]

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    goto(`/counter/detailsView?ruleNo=${record.flowName}`)
  }

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'COUNTER_FLOW_DATA',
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
          message.success(res?.message || '操作成功')
          reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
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
    let res = await applyEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      flowName: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message || '操作成功')
      setSelectedRowKeys([])
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      reload()
    }
    setBatchVisible(false)
  }
  /**
   * 删除
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteCounter({
          flowNames: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="flowName"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return queryCounterList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="submit1"
              type="primary"
              disabled={!isCanOption(roles, ['counter_data_flow:edit', 'B00000163'])}
              onClick={() => {
                window.open(`/counter/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1600,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['counter_data_flow:edit', 'B00000163'])) {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
            arr.push(
              <Button
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchAddRelease}>
                批量添加到待验证清单
              </Button>
            )
          }
          if (isCanOption(roles, ['counter_data_flow:del', 'B00000165'])) {
            arr.push(
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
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
// function mapStateToProps(state) {
//   const {
//     featureList: { treeData },
//   } = state.common
//   return { treeData }
// }
// export default connect(mapStateToProps)(TableList)
export default TableList
