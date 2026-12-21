import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import { batchAddRelease } from '@/services/strategy-manage'
import { getOnlineEnableExperimentOptions } from '@/services/experiment'
import {
  getRuleCategoryList,
  deleteFastRule,
  applyEnable,
} from '@/services/strategy-manage/rule-depths'
import { isCanOption } from '@/utils/member'
import Apply from '../../RuleSpeed/Modal/Apply'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'

import './index.scss'
import { runtimeStatus } from '@/utils/enum'
import { withNavigation } from '@/components/BasePage'
import { getNewEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import { getEnableFlowList } from '@/services/flow'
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
  const { goto, roles, eventPointRead } = props

  const eventPointSelectEnum = getNewEnumMap(eventPointRead?.readList)

  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [enableFlow, setEnableFlow] = useState([])
  const [experimentOptions, setExperimentOptions] = useState([])
  //   const [importVisible, setImportVisible] = useState(false)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '深度规则集名称',
      dataIndex: 'ruleSetNo',
      width: 160,
    },
    {
      title: '描述',
      dataIndex: 'ruleSetDesc',
      width: 250,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '关联深度规则个数',
      dataIndex: 'deepRuleNumber',
      hideInSearch: true,
      width: 140,
    },
    {
      title: '关联接入点',
      dataIndex: 'epNos',
      width: 180,
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        allowClear: true,
      },
      render(text, { epNos, epName }) {
        return epNos?.join('，')
      },

      valueEnum: eventPointSelectEnum,
      // hideInSearch: true,
    },
    {
      title: '关联主决策流',
      dataIndex: 'flowNo',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: enableFlow,
        filterOption: (input, option) => option?.value?.toLowerCase().includes(input.toLowerCase()),
      },
      hideInTable: true,
      // ellipsis: true,
    },
    {
      title: '关联实验编号',
      dataIndex: 'experimentNo',
      valueType: 'select',
      hideInTable: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: experimentOptions,
        filterOption: (input, option) =>
          String(option?.label || '')
            .toLowerCase()
            .includes(String(input).toLowerCase()),
      },
    },
    {
      title: '关联主决策流',
      dataIndex: 'relationFlow',
      hideInSearch: true,
      width: 280,
    },
    {
      title: '关联实验编号',
      dataIndex: 'relationExperimentNos',
      hideInSearch: true,
      width: 200,
      render: (_, record) => {
        const experimentNos = record.relationExperimentNos || []
        if (!experimentNos.length) {
          return '-'
        }
        return experimentNos.map((item, index) => (
          <div key={item}>{index < experimentNos.length - 1 ? `${item}，` : item}</div>
        ))
      },
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      width: 140,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '风险域',
      dataIndex: 'riskDomainCn',
      hideInSearch: true,
      width: 100,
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
      width: 100,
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
      width: 100,
      sorter: true,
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
        if (isCanOption(roles, ['nse_deep_rule_set:view', 'B00000045'])) {
          arr.push(
            <a
              key="view"
              target="_blank"
              rel="noreferrer"
              href={`/strategy-manage/rule-depths/detailsView?ruleNo=${record.ruleSetNo}`}>
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_deep_rule_set:edit', 'B00000044'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                onClick={() => {
                  window.open(
                    `/strategy-manage/rule-depths/details?type=copy&ruleNo=${record.ruleSetNo}`
                  )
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
                ruleCartType={'DEEP_RULE_SET'}
                reload={reload}
                ruleNo={record?.ruleSetNo}
              />,
            ]
          )
        }
        return arr
      },
    },
  ]

  useAsyncEffect(async () => {
    const masterFlow = await getEnableFlowList({
      requireOnlineEnable: true,
    })
    // if (masterFlow.code == '0' && masterFlow.body) {
    //   masterFlow.body.forEach((item) => {
    //     item.label = `${item.key}(${item.desc})`
    //   })
    setEnableFlow(masterFlow.body)
    // }
  }, [])
  useAsyncEffect(async () => {
    setExperimentOptions(await getOnlineEnableExperimentOptions())
  }, [])
  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'DEEP_RULE_SET',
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
      nos: selectedRowKeys,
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
        let res = await deleteFastRule({
          ruleNos: selectedRowKeys,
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

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="ruleSetNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return getRuleCategoryList(relParams)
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
              disabled={!isCanOption(roles, ['nse_deep_rule_set:edit', 'B00000044'])}
              onClick={() => {
                window.open(`/strategy-manage/rule-depths/details?type=add`)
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
          if (isCanOption(roles, ['nse_deep_rule_set:edit', 'B00000044'])) {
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
          if (isCanOption(roles, ['nse_deep_rule_set:delete', 'B00000046'])) {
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

export default withNavigation(TableList)
