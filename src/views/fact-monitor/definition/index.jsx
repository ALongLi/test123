import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { add, del, disabled, enable, getList } from '@/services/fact-monitor/definition'
import { isCanOption } from '@/utils/member'
import { DownOutlined, ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, Dropdown, message, Modal, Space } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import Apply from './Modal/Apply'
import { isMobile } from '@/utils/hooks/useMediaQuery'

import { useRouteLoaderData } from 'react-router-dom'
import './index.ctc.css'
import '../common-mobile.css'

function Index(props) {
  const { goto, roles, query, eventPointRead = {} } = props
  const actionRef = useRef()
  const formRef = useRef()
  const { domainList } = useRouteLoaderData('root-layout')
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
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
      valueEnum: eventPointRead?.selectMap,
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
      initialValue: query?.name || '',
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
          return <span className="pl4 pr4 bgc36c6d3 cffffff">已启用</span>
        }
        return <span className="pl4 pr4 bgcbac3d0 cffffff">未启用</span>
      },
    },
    {
      title: '所属风险域',
      dataIndex: 'riskDomain',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: domainList,
        fieldNames: { label: 'domainName', value: 'domainId' },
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
      width: isMobile() ? 60 : 200,
      className: 'operation-column',
      render: (_, record) => {
        return [
          <>
            <Dropdown
              menu={{
                items: [
                  {
                    label: (
                      <AuthWrapper auth={['biz_monitor:view', 'B00000104']}>
                        <LinkButton
                          key="look"
                          onClick={() =>
                            window.open(
                              `/fact-monitor/dashboard/graph?id=${record.id}&bypass=formal`
                            )
                          }>
                          图表(正式)
                        </LinkButton>
                      </AuthWrapper>
                    ),
                    key: 'formal',
                  },
                  {
                    label: (
                      <AuthWrapper auth={['biz_monitor_bypass:view', 'B00000173']}>
                        <LinkButton
                          key="look"
                          onClick={() =>
                            window.open(
                              `/fact-monitor/dashboard/graph?id=${record.id}&bypass=verify`
                            )
                          }>
                          图表(验证)
                        </LinkButton>
                      </AuthWrapper>
                    ),
                    key: 'verify',
                  },
                  {
                    label: (
                      <AuthWrapper auth={['biz_monitor_bypass:view', 'B00000174']}>
                        <LinkButton
                          key="look"
                          onClick={() =>
                            window.open(
                              `/fact-monitor/dashboard/graph?id=${record.id}&bypass=bypass`
                            )
                          }>
                          图表(旁路)
                        </LinkButton>
                      </AuthWrapper>
                    ),
                    key: 'bypass',
                  },
                ],
              }}>
              <a onClick={(e) => e.preventDefault()}>
                <Space.Compact>
                  图表
                  <DownOutlined />
                </Space.Compact>
              </a>
            </Dropdown>
            <AuthWrapper auth={['biz_monitor:edit', 'B00000105']}>
              <LinkButton
                key="copy"
                onClick={() =>
                  window.open(`/fact-monitor/definition/details?type=copy&id=${record.id}`)
                }>
                拷贝
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['biz_monitor:edit', 'B00000105']}>
              <LinkButton
                key="edit"
                onClick={() =>
                  window.open(`/fact-monitor/definition/details?type=edit&id=${record.id}`)
                }>
                修改
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['biz_monitor:delete', 'B00000106']}>
              <LinkButton
                key="del"
                className="cFF005A"
                onClick={() => onDelete('single', record.id)}>
                删除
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
  /**
   * 批量添加到待验证清单
   */
  // const handleAdd = async () => {
  //   const param = selectedRowKeys.map((item) => {
  //     return {
  //       ruleCartType: 'FLOW_SELECTOR',
  //       ruleNo: item,
  //     }
  //   })
  //   Modal.confirm({
  //     title: '确认添加到仪表盘吗',
  //     icon: <ExclamationCircleOutlined />,
  //     content: '',
  //     okText: '确认',
  //     cancelText: '取消',
  //     onOk: async (close) => {
  //       let res = await add(param)
  //       if (res.code === '0') {
  //         message.success(`批量添加到待验证清单成功${res.body}`)
  //         setSelectedRowKeys([])
  //         reload()
  //       } else if (res.code == 1) {
  //         message.warning(res?.message)
  //         actionRef.current.reload()
  //         setSelectedRowKeys([])
  //       } else {
  //         close()
  //       }
  //     },
  //     // centered: true,
  //   })
  // }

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
            if (isCanOption(roles, ['biz_monitor:edit', 'B00000105'])) {
              arr.push(
                ...[
                  <Button
                    icon={<PlusOutlined />}
                    key="Add"
                    type="primary"
                    onClick={() => {
                      // goto(`/fact-monitor/definition/details?type=add`)
                      window.open(`/fact-monitor/definition/details?type=add`)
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
          if (isCanOption(roles, ['biz_monitor:edit', 'B00000105'])) {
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
          if (isCanOption(roles, ['biz_monitor:delete', 'B00000106'])) {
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
    eventPoint,
    eventPointRead,
  } = state.common
  return { treeData, userInfo, eventPoint, eventPointRead }
}
export default connect(mapStateToProps)(Index)
