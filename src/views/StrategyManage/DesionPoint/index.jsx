/*
 * @Author: binbinyu
 * @Date: 2023-10-27
 * @LastEditTime: 2023-10-27
 * @LastEditors: binbinyu
 * @Description: 决策分管理 列表页
 */
import {
  riskLevelDel, // 删除
  getRiskLevelList, // 列表
} from '@/services/strategy-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Tooltip } from 'antd'
import React, { useRef, useState, useCallback } from 'react'
import { batchAddRelease } from '@/services/strategy-manage'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import { connect } from 'react-redux'
import { useSelector } from 'react-redux'
import { getNewEnumMap } from '@/utils'
import { riskLevelBatchEnable } from '@/services/strategy-manage'
import CommonStatus from '@/components/CommonStatus'
import { runtimeStatus } from '@/utils/enum'
import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'

function TableList(props) {
  const { roles, dispatch } = props
  // 改为页面跳转，不再使用弹窗
  const [expandedRowKeys, setExpandedRowKeys] = useState([]) // 表格下拉
  // const [isExpanded, setisExpanded] = useState(false) //  表格下拉伸缩
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('online') // online/offline
  const onSelectChange = (keys, rows) => {
    setSelectedRowKeys(keys)
    setSelectedIds((rows || []).map(item => item.id))
  }
  // 接入点枚举值处理
  const eventPointSelect = useSelector(({ common }) => common?.eventPointRead)
  const eventPointSelectEnum = getNewEnumMap(eventPointSelect?.readList)

  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      fieldProps: {
        showSearch: true,
      },

      render: (_, record) => {
        const len = record?.epNos?.length
        return len && len > 0 ? (
          <div style={{ maxWidth: '200px', width: 'auto' }}>
            <Tooltip title={record?.epNos.join('、')} align="left">
              {record?.epNos?.map((item, i) => {
                return <span key={i}>{item + (i != len - 1 ? '、' : '')}</span>

                // return <span key={i}>{item + (i!= len-1 ? ',' : '')}</span>
              })}
            </Tooltip>
          </div>
        ) : (
          <span>{'default'}</span>
        )
      },

      valueEnum: eventPointSelectEnum,
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
      hideInSearch: true,
      width: 200,
      ellipsis: true,
    },

    {
      title: '备注',
      dataIndex: 'remark',

      hideInSearch: true,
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
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 240,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        let arr = []
        arr.push(
          <a
            key="view"
            onClick={() => {
              window.open(`/strategy-manage/decision-point/detailsView?ruleNo=${record.ruleNo}`, '_blank')
            }}>
            查看
          </a>
        )

        if (isCanOption(roles, ['risk_level:edit', 'B00000062'])) {
          arr.push(
            <a
              key="copy"
              onClick={() => {
                window.open(`/strategy-manage/decision-point/details?type=copy&ruleNo=${record.ruleNo}`, '_blank')
              }}>
              复制
            </a>
          )
        }

        if (isCanOption(roles, ['risk_level:delete', 'B00000063'])) {
          arr.push(
            <a
              key="delete"
              onClick={() => {
                onDelete(record?.id)
              }}>
              删除
            </a>
          )
        }

        if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
          arr.push(
            <CommonShoping
              key="shopping"
              record={record}
              ruleCartType={'RISK_LEVEL'}
              reload={reload}
              ruleNo={record?.ruleNo}
            />
          )
        }

        return arr
      },
    },
  ]
  /**
   * 编辑
   * @param {object} record
   */
  // 页面跳转后不再需要 onEdit
  const onDelete = (ids) => {
    const idList = Array.isArray(ids) ? ids : [ids]
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await riskLevelDel({
          ids: idList,
        })
        if (res?.success !== false) {
          message.success('删除成功')
          actionRef.current.reload()
          await dispatch(getDecisionCode())
        } else if (res?.success === false && res?.message) {
          message.error(res.message)
          // 即使存在不允许删除的记录，仍需要刷新列表以反映已删除的记录
          actionRef.current.reload()
        }
      },
      // centered: true,
    })
  }

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'RISK_LEVEL',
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
          setSelectedRowKeys([])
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
  const handleOnline = () => {
    setBatchType('online')
    setBatchVisible(true)
  }
  const handleOffline = () => {
    setBatchType('offline')
    setBatchVisible(true)
  }
  const handleBatchONOFF = async (val) => {
    let res = await riskLevelBatchEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res?.success !== false) {
      message.success(res.message)
      setSelectedRowKeys([])
      actionRef.current.reload()
    } else if (res?.success === false && res?.message) {
      message.error(res.message)
      setSelectedRowKeys([])
      actionRef.current.reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      actionRef.current.reload()
    }
    setBatchVisible(false)
  }

  const nestedColumns = [
    {
      title: '优先级',
      dataIndex: 'priority',
    },
    {
      title: '决策分',
      dataIndex: 'levelRange',
    },
    {
      title: '决策结果名称',
      dataIndex: 'code',
    },
    {
      title: '决策结果描述',
      dataIndex: 'name',
    },
    // {
    //   title: '备注',
    //   dataIndex: 'remark',
    // },
  ]

  // const handleExpand = (expanded, record) => {
  //   console.log("record--",record)
  //   if (expanded) {
  //     setExpandedRowKeys([...expandedRowKeys, record.id]);
  //   } else {
  //     setExpandedRowKeys(expandedRowKeys.filter((key) => key !== record.id));
  //   }
  // };
  const expandedRowRender = (record) => (
    <ProTable
      columns={nestedColumns}
      dataSource={record.descriptions}
      search={false}
      options={false}
      pagination={false}
      headerTitle={false}
      rowKey="levelRange"
      style={{ marginTop: 15 }}
    />
  )
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="ruleNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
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
          return getRiskLevelList(relParams)
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              id="addDesionCode"
              icon={<PlusOutlined />}
              key="submit"
              type="primary"
              disabled={!isCanOption(roles, ['risk_level:edit', 'B00000062'])}
              onClick={() => {
                window.open(`/strategy-manage/decision-point/details?type=add`, '_blank')
              }} >
              新建
            </Button>,
          ],
        }}
        manualRequest={false} //  是否需要手动触发首次请求
        expandable={{
          expandedRowRender,
          expandedRowKeys,
          onExpandedRowsChange: (expandedRows) => {
            setExpandedRowKeys(expandedRows)
          },
        }}
        rowSelection={{ selectedRowKeys, onChange: onSelectChange }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['risk_level:edit', 'B00000062'])) {
            arr.push(
              ...[
                <Button key="online" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="offline" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
            arr.push(
              <Button key="publish" disabled={selectedRowKeys.length === 0} onClick={handleBatchAddRelease}>
                批量添加到待验证清单
              </Button>
            )
          }
          if (isCanOption(roles, ['risk_level:delete', 'B00000063'])) {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={() => onDelete(selectedIds)}>
                批量删除
              </Button>
            )
          }
          return arr
        }}
      ></ProTable>

      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
function mapStateToProps(state) {
  const { userInfo } = state.common
  return { userInfo }
}
export default connect(mapStateToProps)(TableList)
