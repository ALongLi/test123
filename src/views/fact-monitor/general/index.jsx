import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { add, del, disabled, enable, getList } from '@/services/fact-monitor/general'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import Apply from './Modal/Apply'
import { isMobile } from '@/utils/hooks/useMediaQuery'
import { useRouteLoaderData } from 'react-router-dom'
import '../common-mobile.css'

function Index(props) {
  const { goto, roles, eventPointRead = {} } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const { domainList } = useRouteLoaderData('root-layout')
  // const [enumData, setEnumData] = useState({})
  const [isVisible, setIsVisible] = useState(false)
  // useEffect(() => {
  //   ;(async () => {
  //     const monitorEnum = await getMonitorEnums()
  //     setEnumData(monitorEnum.body || {})
  //   })()
  // }, [])

  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      width: 200,
      render: (_, record) => {
        return record.epNos.map((item, index) => {
          return <div key={`${record.id}-${item}`}>{`${item}-${eventPointRead.map[item]}`}</div>
        })
      },
      valueEnum: eventPointRead.selectMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
        mode: 'multiple',
      },
      ellipsis: true,
    },
    {
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '描述',
      dataIndex: 'desc',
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
      title: '所属风险域',
      dataIndex: 'riskDomain',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: domainList.map(({ domainName, domainId }) => ({
          value: domainId,
          label: domainName,
        })),
        // fieldNames: { label: 'domainName', value: 'domainId' },
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      hideInSearch: true,
    },
    {
      title: '修改人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '修改时间',
      dataIndex: 'updatedAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      width: isMobile() ? 80 : 300,
      className: 'operation-column',
      render: (_, record) => {
        return [
          <>
            <AuthWrapper auth={['generic_monitor:view', 'B00000107']}>
              <LinkButton
                key="look"
                onClick={() =>
                  window.open(`/fact-monitor/dashboard/general/graph?id=${record.id}&bypass=formal`)
                }>
                图表(正式)
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['generic_monitor:view', 'B00000107']}>
              <LinkButton
                key="look"
                onClick={() =>
                  window.open(`/fact-monitor/dashboard/general/graph?id=${record.id}&bypass=bypass`)
                }>
                图表(旁路)
              </LinkButton>
            </AuthWrapper>

            <AuthWrapper auth={['generic_monitor:edit', 'B00000108']}>
              <LinkButton
                key="copy"
                onClick={() =>
                  window.open(`/fact-monitor/general/details?type=copy&id=${record.id}`)
                }>
                <span className="mr10">拷贝</span>
              </LinkButton>
              <LinkButton
                key="edit"
                onClick={() =>
                  window.open(`/fact-monitor/general/details?type=edit&id=${record.id}`)
                }>
                修改
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['generic_monitor:delete', 'B00000109']}>
              <LinkButton key="del">
                <span className="c-#FF005A" onClick={() => onDelete('single', record.id)}>
                  删除
                </span>
              </LinkButton>
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
  // /**
  //  * 编辑
  //  * @param {object} record
  //  */
  // const onEdit = async (record) => {
  //   console.log(record)
  //   goto(`feature-manage/data-view/detail?type=edit`)
  // }

  const handleAdd = () => {
    setIsVisible(true)
  }
  const handleSubmit = async (values) => {
    const res = await add({
      ids: values.ids,
      widgets: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success('添加成功')
      reload()
      setIsVisible(false)
    } else if (res.code == 1) {
      message.warning(res?.message)
      reload()
      setIsVisible(false)
    } else {
      message.error(res.message || '更新失败,请重试!!!')
    }
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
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
          res = await enable({
            ids: selectedRowKeys,
          })
        } else {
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

  useEffect(() => {
    if (Object.keys(eventPointRead?.selectMap || {}).length > 0) {
      reload()
    }
  }, [Object.keys(eventPointRead?.selectMap || {}).length])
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
            roleEpNos: Object.keys(eventPointRead?.selectMap || {}),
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
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['generic_monitor:edit', 'B00000108'])) {
              arr.push(
                ...[
                  <Button
                    icon={<PlusOutlined />}
                    key="submit"
                    type="primary"
                    onClick={() => {
                      goto(`/fact-monitor/general/details?type=add`)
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
          if (isCanOption(roles, ['generic_monitor:edit', 'B00000108'])) {
            arr.push(
              ...[
                <Button
                  type="primary"
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleAdd}>
                  添加到仪表盘
                </Button>,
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
          if (isCanOption(roles, ['generic_monitor:delete', 'B00000109'])) {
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
      <Apply batchVisible={isVisible} setBatchVisible={setIsVisible} handle={handleSubmit} />
    </>
  )
}
function mapStateToProps(state) {
  const {
    featureList: { treeData },
    userInfo,
    eventPointRead,
  } = state.common
  return { treeData, userInfo, eventPointRead }
}
export default connect(mapStateToProps)(Index)
