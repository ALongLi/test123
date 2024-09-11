/*
 * @Author: yunli5
 * @Date: 2024-09-05
 * @LastEditTime: 2024-09-05
 * @LastEditors: yunli5
 * @Description: 全链路上云开量
 */
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Space, Table, Tag, Input, Form } from 'antd'
import { useRef, useState } from 'react'
import { queryTripLinkList, batchDelete, batchEnable } from '@/services/fulllink-cloud'
import { batchAddRelease } from '@/services/cp-manager'
import { isCanOption } from '@/utils/member'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'

const { TextArea } = Input;
const TableList = () => {
  // const { goto, query } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const [batchForm] = Form.useForm()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const initColumns = [
    {
      title: '编号',
      dataIndex: 'configNo',
      render: (_, { configNo }) => {
        return <Tag color='cyan'>{configNo}</Tag>
      }
    },
    {
      title: '接入点',
      dataIndex: 'eventPoints',
      hideInSearch: true,
      render: (_, { eventPoints }) => {
        return eventPoints ? <div>
          {eventPoints.map(eventPoint => {
            return <div>{eventPoint}</div>
          })}
        </div> : null
      }
    },
    {
      title: '开量描述',
      dataIndex: 'configDesc',
      hideInSearch: true,
    },
    {
      title: '开量key值',
      dataIndex: 'keyDesc',
      hideInSearch: true,
    },
    {
      title: '开量数量',
      dataIndex: 'maxRunTimes',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'runtimeStatus',
      fieldProps: {
        allowClear: true,
      },
      valueEnum: {
        DRAFT: { text: '草稿' },
        OFFLINE: { text: '下线' },
        ONLINE: { text: '运行' },
        RELEASE: { text: '待发布' },
      },
      // hideInTable:true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    }, {
      title: '已运行次数/最大运行次数',
      dataIndex: 'runTimes',
      width:100,
      hideInSearch: true,
      render: (_, record) => {
        return record?.runTimes && record?.maxRunTimes ? <>
          {`${record?.runTimes}/${record?.maxRunTimes}`}
        </> : <>-</>
      }

    },

    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 250,
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => {
        let arr = []
        // if (roles.includes('nse_trip_full_link:view')) { //后端权限暂时还没配置上
        arr.push(
          <a
            key="look"
            onClick={() => {
              goto(`detailsView?ruleNo=${record?.configNo}&type=view`)
            }}>
            查看
          </a>
        )
        // }
        // if (roles.includes('nse_trip_full_link:edit')) {
        arr.push(...[
          <div
            key="copy"
          >
            <a
              onClick={() => {
                goto(`details?ruleNo=${record?.configNo}&type=copy`)
              }}>
              复制
            </a>
          </div>,
          <a
            key="del"
            onClick={() => {
              handleBatchCheck(false, [record.configNo])
            }}>
            申请下线
          </a>,
          <CommonShoping
            record={record}
            key="shopping"
            ruleCartType={'TRIP_FULL_LINK'}
            reload={reload}
            ruleNo={record?.configNo}
          />,]
        )
        // }

        return arr
      }
    },
  ]

  const otherColumn = []

  const reload = () => {
    actionRef.current.reload()
  }

  /**
   * 批量上下线
   */
  const handleBatchCheck = async (enable, configNos = selectedRowKeys) => {
    Modal.confirm({
      title: enable == true ? '批量上线' : '批量下线',
      icon: <ExclamationCircleOutlined />,
      content:
        <Form form={batchForm}>
          <Form.Item name='comment' label='变更描述' placeholder="请输入变更描述" rules={[{ required: true, message: '请输入变更描述！' }]}>
            <TextArea />
          </Form.Item>
        </Form>,
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        const values = await batchForm.validateFields()
        const { code, message: msg } = await batchEnable({
          ...values,
          configNos,
          enable
        })
        if (code === '0') {
          message.success(msg || enable == true ? '批量上线成功' : '批量下线成功')
          setSelectedRowKeys([])
          batchForm.resetFields()
          reload()
        } else {
          message.info(msg)
          close()
        }

      },
    })
  }

  /**
   * 批量删除
   */
  const batchFullLinkDelete = async () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchDelete({
          configNos: selectedRowKeys
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else {
          close()
        }
      },
    })
  }

  /**
   * 批量添加到待发布清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'TRIP_FULL_LINK',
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
          message.success(`${res.body}` || '操作成功')
          reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          // message.warning(res?.body)
          Modal.warning({
            title: res?.message,
            content: '',
          })
          reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
      // centered: true,
    })
  }


  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="configNo"
        columns={initColumns}
        actionRef={actionRef}
        formRef={formRef}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          defaultSelectedRowKeys: [],
        }}
        tableAlertRender={false}
        tableAlertOptionRender={false}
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
          const { body } = await queryTripLinkList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              key="add"
              type="primary"
              onClick={() => {
                goto(`details`)
              }}>
              新建
            </Button>,
          ],
        }}
        // scroll={{ x: 1500 }}
        manualRequest={false}
        toolBarRender={() => {
          let arr = []
          // if (isCanOption(roles, ['nse_trip_full_link:edit'])) {
          arr.push(
            ...[
              <Button
                id="btnBatchOnline"
                key="delete"
                disabled={selectedRowKeys.length === 0}
                onClick={batchFullLinkDelete}
              >
                批量删除
              </Button>,
              <Button
                id="btnBatchOffline"
                key="online"
                disabled={selectedRowKeys.length === 0}
                onClick={() => { handleBatchCheck(true) }}>
                批量申请上线
              </Button>,
              <Button
                id="btnBatchOffline"
                key="offline"
                disabled={selectedRowKeys.length === 0}
                onClick={() => { handleBatchCheck(false) }}>
                批量申请下线
              </Button>,
              <Button
                id="btnBatchOffline"
                key="publish"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchAddRelease}>
                批量添加到待发布清单
              </Button>,
            ]
          )
          // }
          return arr
        }}
      />
    </>
  )
}

export default TableList