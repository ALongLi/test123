import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { add, del, disabled, enable, getList } from '@/services/fact-monitor/attribute'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import React, { useCallback, useRef, useState } from 'react'
import { connect } from 'react-redux'

import '../common-mobile.css'
import { isMobile } from '@/utils/hooks/useMediaQuery'

function Index(props) {
  const { goto, roles, eventPoint } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const initColumns = [
    {
      title: 'CP名称',
      dataIndex: 'epNo',
      width: 200,
      // render: (_, record) => {
      //   return record.epNo.map((item, index) => {
      //     return <div key={`${record.id}-${item}`}>{`${item}-${eventPoint.map[item]}`}</div>
      //   })
      // },
      valueEnum: eventPoint?.selectMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      valueEnum: { true: '已启用', false: '未启用' },
      ellipsis: true,
      render: (_, record) => {
        if (record.enabled == true) {
          return <span className="pl4 pr4 bg-#36c6d3 c-#ffffff">已启用</span>
        }
        return <span className="pl4 pr4 bg-#bac3d0 c-#ffffff">未启用</span>
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },

    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },

    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      width: isMobile() ? 60 : 200,
      className: 'operation-column',
      render: (_, record) => {
        return [
          <>
            <AuthWrapper auth={['attr_monitor:view', 'B00000110']}>
              <LinkButton
                key="look"
                onClick={() =>
                  window.open(
                    `/fact-monitor/dashboard/attrGraph?id=${record.id}&epNo=${record.epNo}`
                  )
                }>
                图表
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['attr_monitor:view', 'B00000110']}>
              <LinkButton
                key="look"
                onClick={() =>
                  window.open(`/fact-monitor/attribute/details?type=view&id=${record.id}`)
                }>
                查看
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['attr_monitor:edit', 'B00000111']}>
              <LinkButton
                key="edit"
                onClick={() =>
                  window.open(`/fact-monitor/attribute/details?type=edit&id=${record.id}`)
                }>
                修改
              </LinkButton>
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]

  // 多选框勾选
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  // 刷新表格
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])

  /**
   * 删除
   */
  const onDelete = (type, id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        //type: batch批量删除，single:单条删除
        let res = await del({
          ids: type == 'batch' ? selectedRowKeys : [id],
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }
  // 批量启用与批量禁用
  const handleEnable = (isEnabled) => {
    Modal.confirm({
      title: `确认${isEnabled == true ? '启用' : '禁用'}吗？`,
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = {}
        if (isEnabled) {
          // 启动接口
          res = await enable({
            ids: selectedRowKeys,
          })
        } else {
          // 禁用接口
          res = await disabled({
            ids: selectedRowKeys,
          })
        }
        if (res.code === '0') {
          message.success(res.message || '更新成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res.message || '更新失败,请重试!!!')
        }
      },
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
            pageSize: 20,
          }
          const res = await getList(relParams)
          if (res.code === '0') {
            return {
              data: res.body?.data || [],
              success: true,
              total: res.body?.totalCount || 0,
            }
          }
          return {
            data: [],
            success: true,
            total: 0,
          }
        }}
        // dataSource={list}
        columns={initColumns}
        pagination={{
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['attr_monitor:edit', 'B00000111'])) {
              // 跳转新建页面
              arr.push(
                ...[
                  <Button
                    icon={<PlusOutlined />}
                    key="submit"
                    type="primary"
                    onClick={() => {
                      goto(`/fact-monitor/attribute/details?type=add`)
                    }}>
                    新建
                  </Button>,
                ]
              )
            }
            return arr
          },
        }}
        manualRequest={false}
        scroll={{
          x: 'max-content',
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['attr_monitor:edit', 'B00000111'])) {
            arr.push(
              ...[
                <Button
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => handleEnable(true)}>
                  批量启用
                </Button>,
                <Button
                  key="out"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => handleEnable(false)}>
                  批量禁用
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['attr_monitor:delete', 'B00000112'])) {
            arr.push(
              <Button
                danger
                key="del"
                disabled={selectedRowKeys.length === 0}
                onClick={() => onDelete('batch')}>
                批量删除
              </Button>
            )
          }
          return arr
        }}></ProTable>
    </>
  )
}
function mapStateToProps(state) {
  const {
    featureList: { treeData },
    userInfo,
    eventPoint,
  } = state.common
  return { treeData, userInfo, eventPoint }
}
export default connect(mapStateToProps)(Index)
