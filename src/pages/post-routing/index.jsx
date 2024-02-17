/*
 * @Author: Zhenwang Yang
 * @Date: 2022-12-30
 * @LastEditTime: 2022-12-30
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由
 */
import React, { useRef } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { deleteById, getList } from '@/services/post-routing'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getEnumMap ,getNewEnumMap} from '@/utils/common'
import AuthWrapper from '@/components/AuthWrapper'
const TableList = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.eventPointRead)
  const eventPointSelectEnum = getNewEnumMap(eventPointSelect?.readList)
  console.log("eventPointSelect,",eventPointSelect,eventPointSelectEnum)
  const initColumns = [
    {
      title: '接入点1',
      // width: 250,
      dataIndex: 'epNos',
      fieldProps: {
        showSearch: true,
        allowClear: true,
       
      },
      render(text, { epNo, epName }) {
        return eventPointSelect.selectMap[epNo]
      },
     
      valueEnum: eventPointSelectEnum,
    },
   
    {
      title: '状态',
      dataIndex: 'enable',
      hideInSearch: true,
      valueEnum: {
        true: { text: '已启用', status: 'Success' },
        false: { text: '未启用', status: 'Error' },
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
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth={['post_route:edit']}>
          <a
            onClick={() => {
              onEdit(record)
            }}>
            编辑
          </a>
        </AuthWrapper>,
        <AuthWrapper key="del" auth={['post_route:delete']}>
          <a
            onClick={() => {
              onDelete(record)
            }}>
            删除
          </a>
        </AuthWrapper>,
      ],
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  /**
   * 删除
   */
  const onDelete = async (record) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteById({
          epNo: record?.epNo,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          reload()
        } else {
          close()
        }
      },
    })
  }
  /**
   * 编辑
   */
  const onEdit = async (record) => {
    goto(`/post-routing/details?epNo=${record?.epNo}`)
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        columns={initColumns}
        actionRef={actionRef}
        formRef={formRef}
        tableAlertOptionRender={false}
        request={async (params) => {
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            current: undefined,
          }
          const { body } = await getList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 80,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['post_route:edit']}>
              <Button
                type="primary"
                onClick={() => {
                  goto(`/post-routing/details`)
                }}>
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}
        manualRequest={false}
        // toolBarRender={false}
      />
    </>
  )
}

export default TableList
