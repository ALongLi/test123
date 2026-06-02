import { useEffect, useRef, useState } from 'react'
import { Button, message, Modal, Space, Tag } from 'antd'
import AuthWrapper from '@/components/AuthWrapper'
import ProTable from '@ant-design/pro-table'
import {
  ExclamationCircleFilled,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { queryList, batchEnable, deleteListRule } from '@/services/bwlist/rule'
import { msgTip } from '@/utils/common'
import { convertListToMap } from '@/utils/common'
// import './index.ctc.css'
import * as clogging from '@/utils/clogging'

const { confirm } = Modal


const statusEnum = {
  [false]: {
    text: '禁用',
    color: 'red',
  },
  [true]: {
    text: '启用',
    color: 'green',
  }
}
function TableList(props) {
  const { goto, allEnumObj } = props
  const { listNos, validityUnits, listNoMap } = allEnumObj
  const listNoEnum = {}
  listNos?.map(item => listNoEnum[item] = item)
  const validityUnitsEnum = convertListToMap('code', 'name', validityUnits)
  const actionRef = useRef()
  const globalData = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [dataSource, setDataSource] = useState([])
  const [draftRuleNoMap, setDraftRuleNoMap] = useState([])


  const initColumns = [
    {
      title: 'id',
      dataIndex: 'id',
      hideInSearch: true,
      hideInTable: true
    },
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
      sorter: (a, b) => a?.listNo.localeCompare(b?.listNo, 'zh-CN'),
    },
    {
      title: '配置描述',
      dataIndex: 'ruleDesc',
      hideInSearch: true,
      sorter: (a, b) => a?.ruleDesc.localeCompare(b.ruleDesc, 'zh-CN'),
    },
    {
      title: '名单库编号', //枚举
      dataIndex: 'listNo',
      valueEnum: listNoEnum,
      fieldProps: {
        showSearch: true
      },
      sorter: (a, b) => a?.listNo.localeCompare(b?.listNo, 'zh-CN'),
    },
    {
      title: '名单库描述', //根据名单库编号从
      dataIndex: 'listDesc',
      hideInSearch: true,
      sorter: (a, b) => (listNoMap?.[a.listNo]||'').localeCompare((listNoMap?.[b.listNo]||''), 'zh-CN'),
      render: (_, { listNo }) => {
        return <>{listNoMap?.[listNo]}</>
      }
    },
    {
      title: '在线版本',
      dataIndex: 'ruleVersion',
      hideInSearch: true,
      sorter: (a, b) => a?.ruleVersion - b?.ruleVersion,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      hideInTable: true,
      valueEnum: {
        0: { text: '禁用' },
        1: { text: '启用' }
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      hideInSearch: true,
      sorter: (a, b) => a?.status - b?.status,
      valueEnum: statusEnum,
      render: (_, { status, ruleNo }) => {
        return <Tag color={statusEnum?.[status].color}>
          {statusEnum?.[status].text}
          {draftRuleNoMap.includes(ruleNo) ? ' (草稿)' : null}
        </Tag>
      }
    },
    {
      title: '有效期', //确认，好像是个枚举
      dataIndex: 'validity',
      hideInSearch: true,
      render: (_, { validity, validityUnit }) => {
        return <>{validity != 0 ? validity : null}{validityUnitsEnum?.[validityUnit]}</>
      }
    },
    {
      title: '更新人',
      dataIndex: 'updator',
      width: 120,
      render: (_, { updateUserName }) => <>{updateUserName}</>,
      sorter: (a, b) => a?.updateUserName.localeCompare(b?.updateUserName, 'zh-CN'),
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      hideInSearch: true,
      sorter: (a, b) =>
        new Date(a?.datachangeLasttime).getTime() - new Date(b?.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      hideInSearch: true,
      fixed: 'right',
      align: 'left',
      render: (text, { id, ruleNo }) => (
        <Space size="middle">
          <AuthWrapper auth={['list_rule:view', 'B00000190']}>
            <a
              className="lookrow"
              name="view"
              onClick={() => {
                window.open(`/bwlist/ruleConfig/detail?type=view&ruleNo=${ruleNo}`)
              }}>
              查看
            </a>
          </AuthWrapper>
          <AuthWrapper auth={['list_rule:edit', 'B00000203']}>
            <a
              className="lookrow"
              name="check"
              onClick={() => { deleteRuleConfig(id) }}>
              删除
            </a>
          </AuthWrapper>
        </Space>
      ),
    },
  ]

  /**
   * 删除
   */
  const deleteRuleConfig = async (id) => {
    const { code, body, message: msg } = await deleteListRule(id)
    resetDataSource()
  }


  /**
   * 查询
   */
  const requestDataSource = async () => {
    const params = formRef.current.getFieldsValue()
    const { body, code, message: msg } = await queryList(params)
    if (code != 0) {
      message.error(msg)
    } else {
      globalData.current = body.results
      setDataSource(body.results)
      setDraftRuleNoMap(Object.keys(body?.draftRuleMap) || [])
    }
  }
  /**
   * 重置
   */
  const resetDataSource = async () => {
    actionRef.current.reset()
    const { body, code, message: msg } = await queryList({})
    if (code != 0) {
      message.error(msg)
    }
    globalData.current = body.results
    setDataSource(body.results)
    setDraftRuleNoMap(Object.keys(body?.draftRuleMap) || [])
  }

  /**
  * 启用/禁用
  */
  const batchOperation = async (enable) => {
    if (selectedRowKeys.length < 1) {
      message.error('请选择')
      return
    }
    confirm({
      title: '确认这样操作吗',
      icon: <ExclamationCircleFilled />,
      async onOk() {
        try {
          const { code, body, message: msg } = await batchEnable({
            enable,
            ids: selectedRowKeys,
          })
          msgTip(code, body)
          setSelectedRowKeys([])
          requestDataSource()
        } catch (error) {
          clogging.custom({
            type: "error",
            title: "启用|禁用失败",
            message: error.message
          })
          console.log(error)
        }
      }
    })
  }

  useEffect(() => {
    requestDataSource()
  }, [])



  return (
    <>
      <ProTable
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: (selectedRowKeys) => {
            setSelectedRowKeys(selectedRowKeys)
          },
        }}
        dataSource={dataSource}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 120,
          optionRender: () => [
            <Button key="sreach" type="primary" onClick={requestDataSource}>
              查询
            </Button>,
            <Button key="reset" onClick={resetDataSource}>
              重置
            </Button>,
            <AuthWrapper auth={['B00000194']}>
              <Button
                key="add"
                type="primary"
                onClick={() => {
                  window.open('/bwlist/ruleConfig/detail?type=add')
                }}>
                新增
              </Button>
            </AuthWrapper>,
          ],
        }}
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
                let globalCartQuery = dataSource.filter((item) => {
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
        manualRequest={false}
        toolBarRender={() => [
          <AuthWrapper key="enable" auth={['B00000203', 'list_rule:edit']}>
            <Button type="primary" onClick={() => batchOperation(1)}>
              启用
            </Button>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000203', 'list_rule:edit']}>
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