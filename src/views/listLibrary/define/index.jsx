import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Popconfirm, Space, Tag } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useRouteLoaderData } from 'react-router-dom'
import AuthWrapper from '@/components/AuthWrapper'
import { useSelector } from 'react-redux'
import { delList, operate, queryList } from '@/services/bwlist'
import { msgTip } from '@/utils/common'
import {
  ExclamationCircleFilled,
  ExclamationCircleOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useLocalStorageState } from 'ahooks'
// import './index.ctc.css'
import * as clogging from '@/utils/clogging'

const { confirm } = Modal

function TableList(props) {
  const { bwScenesConfigEdit, sourceList, goto, scenesFileds, bwEnumObj } = props
  const actionRef = useRef()
  const globalData = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [columnsStateMap, setColumnsStateMap] = useState({
    ruleNo: {
      show: false,
    },
  })
  const [originFlag, setOriginFlag] = useState(true)
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const tenantDomain = useRouteLoaderData('root-layout') || {}
  const [dataSource, setDataSource] = useState([])

  const initColumns = [
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      width: 140,
      sorter: (a, b) => a.listNo.localeCompare(b.listNo, 'zh-CN'),
    },
    {
      title: '名单库名称',
      dataIndex: 'listName',
      width: 200,
      sorter: (a, b) => a.listName.localeCompare(b.listName, 'zh-CN'),
    },
    {
      title: '来源',
      dataIndex: 'source',
      width: 200,
      valueType: 'select',

      fieldProps: {
        allowClear: true,
        // mode: 'multiple',
        showSearch: true,
        options:
          tenantDomain.rsk_tenant_id == 'finance' ? sourceList : [{ label: '通用', value: '13' }],
        onChange: async (value) => {
          if (['6', '8'].includes(value)) {
            //单选了OFFLINE支付名单库、COUNTER黑名单、OFFLINE业务名单库
            setOriginFlag(false)
          } else {
            setOriginFlag(true)
          }
        },
      },
      sorter: (a, b) => a.source.localeCompare(b.source, 'zh-CN'),
    },
    {
      title: '原始名单编号',
      dataIndex: 'originSource',
      hideInSearch: originFlag,
      hideInTable: true,
    },
    {
      title: '站点',
      dataIndex: 'corp',
      width: 80,
      valueEnum: webSite.map,
      render: (_, { corp }) => {
        const arr = corp.split(',')
        return arr.map((item) => {
          return (
            <Tag className="mt5" color={item == 'CTRIP' ? 'green' : 'blue'}>
              {webSite.map[item]}
            </Tag>
          )
        })
      },
    },
    {
      title: '维度',
      dataIndex: 'dimension',
      width: 200,
      valueType: 'select',
      valueEnum: scenesFileds['default'],
      fieldProps: {
        allowClear: true,
        // mode: 'multiple',
        showSearch: true,
        // options: sourceList,
      },
      render: (text, { dimensionNew }) => {
        return (
          <>
            {dimensionNew?.map(({ newCode }) => (
              <>
                <span key={newCode}>{newCode}</span>
                <br />
              </>
            ))}
          </>
        )
      },
    },
    {
      title: '是否多维',
      dataIndex: 'multi',
      width: 80,

      hideInSearch: true,
      valueEnum: {
        true: {
          text: '是',
        },
        false: {
          text: '否',
        },
      },

      filters: true,
      onFilter: true,
      render: (_, { multi }) => (multi ? <span>是</span> : <span>否</span>),
    },
    {
      title: '规则配置编号',
      dataIndex: 'ruleNo',
      width: 100,
      hideInSearch: true,
      sorter: (a, b) => a.ruleNo - b.ruleNo,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInTable: true,
      sorter: (a, b) => a.status.localeCompare(b.status, 'zh-CN'),
      valueType: 'select',
      valueEnum: {
        0: {
          text: '禁用',
          status: 'Error',
        },
        1: {
          text: '启用',
          status: 'Success',
        },
      },
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: true,
      valueType: 'select',
      width: 80,
      valueEnum: {
        禁用: {
          text: '禁用',
          status: 'Error',
        },
        启用: {
          text: '启用',
          status: 'Success',
        },
      },
    },
    {
      title: '代理写',
      dataIndex: 'rwProxy',
      hideInSearch: true,
      hideInTable: tenantDomain.rsk_tenant_id != 'finance',
      valueEnum: {
        0: '关闭',
        1: '开启',
      },
      width: 80,
    },
    // {
    //   title: '业务线',
    //   dataIndex: 'bizLineDesc',
    //   hideInSearch: true,
    //   width: 100,
    // },

    {
      title: '风险场景',
      dataIndex: 'riskScene',
      hideInSearch: true,
      valueEnum: bwEnumObj.body?.['1'],
      width: 100,
    },
    // {
    //   title: '风险标签',
    //   dataIndex: 'riskLabelDesc',
    //   hideInSearch: true,

    //   width: 100,
    // },
    {
      title: '加密方式',
      dataIndex: 'enType',
      hideInSearch: true,
      valueEnum: {
        sd: '神盾加密',
        tc: 'TC加密',
        plain: '明文',
      },

      width: 100,
    },
    {
      title: '创建人',
      dataIndex: 'dataCreatedName',
      width: 120,
      sorter: (a, b) => a.dataCreatedName.localeCompare(b.dataCreatedName, 'zh-CN'),
    },
    {
      title: '创建时间',
      dataIndex: 'dataCreatedTime',
      width: 200,
      hideInSearch: true,

      sorter: (a, b) =>
        new Date(a.dataCreatedTime).getTime() - new Date(b.dataCreatedTime).getTime(),
    },
    {
      title: '更新人',
      dataIndex: 'dataUpdateName',
      width: 120,
      hideInSearch: true,

      sorter: (a, b) => a.dataUpdateName.localeCompare(b.dataUpdateName, 'zh-CN'),
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      width: 200,
      hideInSearch: true,

      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      hideInSearch: true,
      fixed: 'right',
      align: 'left',
      render: (text, record) => (
          <Space size="middle">
            <AuthWrapper auth={['ist_library:edit', 'B00000194']}>
              <a
                className="lookrow"
                name="edit"
                onClick={() => {
                  sessionStorage.setItem('listItem', JSON.stringify(record))
                  window.open('/bwlist/bwlist/edit?type=edit')
                }}>
                编辑
              </a>
            </AuthWrapper>
            <AuthWrapper auth={['B00000193']}>
              <a
                className="lookrow"
                name="check"
                onClick={() => {
                  sessionStorage.setItem('listItem', JSON.stringify(record))

                  window.open('/bwlist/bwlist/edit?type=view')
                }}>
                查看
              </a>
            </AuthWrapper>

            {record.status == '禁用' && (
              <AuthWrapper auth={['list_library:delete', 'B00000195']}>
                <a
                  key="del"
                  onClick={() => {
                    Modal.confirm({
                      title: '危险操作，请仔细确认！',
                      icon: <ExclamationCircleOutlined />,
                      content:
                        '该操作会删除名单库定义以及场景配置下该名单库相关内容，同时清除名单数据！',
                      async onOk() {
                        const { code, message: msg } = await delList({
                          listNo: record.listNo,
                          id: record.id,
                        })
                        if (code == 0) {
                          message.success(msg)
                        }
                        requestDataSource()
                      },
                      onCancel() {
                        console.log('Cancel')
                      },
                    })
                  }}>
                  删除
                </a>
              </AuthWrapper>
            )}
          </Space>
      ),
    },
  ]

  /**
   *
   * @param {*} status 1: enable, 0: disable
   * @returns
   */
  const batchOperation = async (status) => {
    if (selectedRowKeys.length < 1) {
      message.error('请选择')
      return
    }
    confirm({
      title: '确认这样操作吗',
      icon: <ExclamationCircleFilled />,
      async onOk() {
        try {
          const { code, message: msg } = await operate({
            status,
            invokeScenes: 1,
            listNos: selectedRowKeys,
          })
          msgTip(code, msg)
          requestDataSource()
        } catch (error) {
          clogging.custom({
            type: "error",
            title: "启用|禁用失败",
            message: error.message
          })
          console.log(error)
        }
      },
      onCancel() {
        console.log('Cancel')
      },
    })
  }

  const requestDataSource = async () => {
    const params = formRef.current.getFieldsValue()
    const { body, code, message: msg } = await queryList(params)
    if (code != 0) {
      message.error(msg)
    }
    globalData.current = body.list
    setDataSource(body.list)
  }
  const resetDataSource = async () => {
    actionRef.current.reset()
    const { body, code, message: msg } = await queryList({})
    if (code != 0) {
      message.error(msg)
    }
    globalData.current = body.list
    setDataSource(body.list)
    setOriginFlag(true)
  }

  useEffect(() => {
    requestDataSource()
  }, [])
  return (
    <>
      <ProTable
        rowKey="listNo"
        actionRef={actionRef}
        formRef={formRef}
        rowSelection={{
          selectedRowKeys,
          // onChange: onSelectChange,
          onChange: (selectedRowKeys) => {
            console.log('selectedRowKeys changed: ', selectedRowKeys)
            setSelectedRowKeys(selectedRowKeys)
          },
        }}
        dataSource={dataSource}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 120,
          optionRender: (searchConfig, formProps, dom) => [
            // ...dom.reverse(),
            <Button key="sreach" type="primary" onClick={requestDataSource}>
              查询
            </Button>,
            <Button key="reset" onClick={resetDataSource}>
              重置
            </Button>,
            <AuthWrapper auth={['B00000194']}>
              <Button
                key="submit"
                type="primary"
                onClick={() => {
                  window.open('/bwlist/bwlist/edit')
                }}>
                新增
              </Button>
            </AuthWrapper>,
          ],
        }}
        scroll={{ x: 1500 }}
        headerTitle={
          <>
            <MenuUnfoldOutlined className="mr5" />
             <span className="inline-block font-size-16 font-bold mr5">查询结果</span>
            <span className="font-size-13 c-#9eacb4">最多显示1000条数据</span>
          </>
        }
        options={{
          show: false,
          density: false,
          fullScreen: false,
          setting: true,
          reload: false,
          search: {
            onSearch: (value) => {
              if (!value) {
                setDataSource(globalData.current)
              } else {
                let globalCartQuery = dataSource.filter((item, index) => {
                  let isCheck = false
                  for (let key in item) {
                    if (String(item[key]).indexOf(value) > -1) {
                      isCheck = true
                    }
                  }
                  return isCheck
                })

                setDataSource(globalCartQuery)
              }
            },
          },
        }}
        columnsState={{
          value: columnsStateMap,
          onChange: setColumnsStateMap,
        }}
        manualRequest={false}
        toolBarRender={() => [
          <AuthWrapper auth={['B00000196', 'list_library:edit']}>
            <Button type="primary" key="primary" onClick={() => batchOperation(1)}>
              启用
            </Button>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000196', 'list_library:edit']}>
            <Button type="primary" key="danger" danger onClick={() => batchOperation(0)}>
              禁用
            </Button>
          </AuthWrapper>,
        ]}
      />
    </>
  )
}

export default TableList
