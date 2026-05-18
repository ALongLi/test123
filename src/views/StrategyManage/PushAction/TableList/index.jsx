import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import { batchAddRelease } from '@/services/strategy-manage'
import {
  getExecutionTypes,
  getActionList,
  applyEnable,
  deleteActionPush,
} from '@/services/strategy-manage/push-action'
import { getAllScenesForCPS, getFuzzyActions } from '@/services/common'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, TreeSelect } from 'antd'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import Apply from '../Modal/Apply'

import LinkButton from '@/components/LinkButton'
import { runtimeStatus } from '@/utils/enum'
import './index.scss'
import { debounce } from 'lodash-es'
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
    treeData,
    eventPoint: { list },
    eventPointRead,
    eventPointWrite,
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [syncExecuteEmun, setSyncExecuteEmun] = useState({})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [actionsList, setActionsList] = useState([])

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [scenes, setScenes] = useState({ list: [], map: {} })
  // 批量上下线 --end
  const eventPointMap = getEnumMap(eventPointRead?.readList)

  const handleSearch = debounce(async (value) => {
    if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions(value,'push_rule')
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      render: (_, record) => {
        return record.epNos?.join(',')
      },
      valueEnum: eventPointMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
        onChange: async (value) => {
          // const { list, map } = await getAllScenesForCPS({
          //   epNos: [value],
          //   ruleNo: '',
          //   ruleType: 'PUSH_ACTION',
          // })
          // formRef?.current?.setFieldsValue({
          //   sceneCodes: '',
          // })
          // setScenes({ list, map })
        },
      },
      width: 200,
      ellipsis: true,
    },
    // {
    //   title: '场景',
    //   dataIndex: 'sceneCodes',
    //   valueType: 'select',
    //   fieldProps: {
    //     showSearch: true,
    //     allowClear: true,
    //     options:scenes.list
    //   },
    //   render: (_, record) => {
    //     return record.sceneCodes?.join(',')
    //   },
    // },
    {
      title: 'Action规则名称',
      dataIndex: 'actionNo',
    },
    {
      title: 'Action规则描述',
      dataIndex: 'actionDesc',
    },
    {
      title: 'Action配置编号',
      dataIndex: 'pushActionCodes',
      render: (_, record) => {
        return <p className="wsbs">{record?.pushActionCodes?.join('\n\r')}</p>
      },
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        placeholder: '输入关键字模糊搜索',
        onSearch: handleSearch,
        options: actionsList,
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
        // fieldNames: { label: 'code', value: 'code' },
      },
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
      title: '推送方式',
      dataIndex: 'syncExecute',
      valueEnum: syncExecuteEmun,
      render: (_, record) => {
        return record?.syncExecute && <span>{syncExecuteEmun[record?.syncExecute]}</span>
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      width: 80,
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 80,
      // hideInSearch: true,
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
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_push_action:view', 'B00000067'])) {
          arr.push(
            <a
              key="view"
              onClick={() => {
                window.open(`/strategy-manage/push-action/detailsView?actionNo=${record.actionNo}`)
              }}>
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_push_action:edit', 'B00000068'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                onClick={() => {
                  window.open(`/strategy-manage/push-action/details?type=copy&actionNo=${record.actionNo}`)
                }}>
                复制
              </LinkButton>,
            ]
          )
        }
        if (isCanOption(roles, ['B00000074'])) {
          arr.push(
            ...[
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'PUSH_ACTION'}
                reload={reload}
                ruleNo={record?.actionNo}
              />,
            ]
          )
        }
        return arr
      },
    },
  ]

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'PUSH_ACTION',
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
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await applyEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      actionNos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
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
        let res = await deleteActionPush({
          actionNos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message)
          actionRef.current.reload()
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
  const getEnumStatus = (enumMap = []) => {
    let newEnumMap = {}
    enumMap.forEach((item) => {
      item?.key ? (newEnumMap[item?.key] = item?.desc) : ''
    })
    return newEnumMap
  }
  useEffect(() => {
    ;(async () => {
      const { code, body, message: msg } = await getExecutionTypes()
      if (code == '0') {
        const pushExcute = getEnumStatus(body)
        setSyncExecuteEmun(pushExcute)
      }
    })()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="actionNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            epNos: params?.epNos ? [params.epNos] : [],
            pushActionCodes: params?.pushActionCodes ? [params.pushActionCodes] : [],
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return getActionList(relParams)
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!isCanOption(roles, ['nse_push_action:edit', 'B00000068'])}
              onClick={() => {
                window.open(`/strategy-manage/push-action/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1300,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_push_action:edit', 'B00000068'])) {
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
              ...[
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_push_action:delete', 'B00000069'])) {
            arr.push(
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
        }}
        tableAlertRender={false}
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
function mapStateToProps(state) {
  const { userInfo } = state.common
  return { userInfo }
}
export default connect(mapStateToProps)(TableList)
