import React, { useState, useRef, useEffect, useCallback } from 'react'
import { params, querystring } from '@ctrip/nfes/util'
import ProTable from 'csr!@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Tooltip, TreeSelect } from 'antd'
import { batchAddRelease } from '@/services/strategy-manage'
import { getRuleCategoryList } from '@/services/strategy-manage/common-strategy'
import { ridUrlParam } from '@/util'
import { isCanOption } from '@/util/member'
import Apply from '../Modal/Apply'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import './index.scss'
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
    userInfo: { currentDomain },
    eventPoint: { list },
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  //   const [importVisible, setImportVisible] = useState(false)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  // const treeDataEnumMap = getEnumMap(treeData)
  const eventPointMap = getEnumMap(list)
  const initColumns = [
    {
      title: '规则名称',
      dataIndex: 'strategyNo',
    },
    {
      title: '规则描述',
      dataIndex: 'strategyDesc',
      ellipsis: true,
      width: 200,
      hideInSearch: true,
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
      title: '规则分类',
      dataIndex: 'categoryCode',
      hideInTable: true,
      hideInSearch: true,
      renderFormItem: (_, { defaultRender, type }, form) => {
        if (type !== 'form') {
          return (
            <TreeSelect
              showSearch
              treeNodeFilterProp="title"
              notFoundContent={null}
              treeData={treeData}
              allowClear></TreeSelect>
          )
        }
        return defaultRender(_)
      },
    },
    {
      title: '规则风险域',
      dataIndex: 'riskDomain',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '规则分类',
      dataIndex: 'categoryPath',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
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
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '规则类型',
      dataIndex: 'strategyType',
      // initialValue: 'FastRule',
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      valueEnum: {
        FastRule: { text: '快速规则', status: 'fastrule' },
        Selector: { text: '选择器', status: 'Selector' },
        MasterDecisionFlow: { text: '决策主流', status: 'MasterDecisionFlow' },
        IdentificationTree: { text: '识别子流', status: 'IdentificationTree' },
        DecisionTree: { text: '决策子流', status: 'DecisionTree' },
        DeepRule: { text: '深度规则', status: 'DeepRule' },
        DeepRuleSet: { text: '深度规则集', status: 'DeepRuleSet' },
      },
      hideInTable: true,
    },
    {
      title: '忽略风险域',
      dataIndex: 'isDomainIgnored',
      initialValue: 'true',
      valueEnum: {
        true: { text: '是' },
        false: { text: '否' },
      },
      hideInTable: true,
      //hideInSearch: true,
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
        if (isCanOption(roles, ['nse_fast_rule:view'])) {
          arr.push(
            <a
              key="view"
              onClick={() => {
                onView(record)
              }}>
              查看
            </a>
          )
        }
        return arr
      },
    },
  ]
  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    if (record.strategyType == 'FastRule') {
      window.open(
        `rule-speed/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
      // goto(`/strategy-manage/rule-speed/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    } else if (record.strategyType == 'Selector')
      window.open(
        `/flow/selector/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/flow/selector/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    else if (record.strategyType == 'MasterDecisionFlow')
      window.open(
        `/flow/deciFlow/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/flow/deciFlow/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    else if (record.strategyType == 'DecisionTree')
      window.open(
        `/flow/deciTree/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/flow/deciTree/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    else if (record.strategyType == 'IdentificationTree')
      window.open(
        `/flow/recognition/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/flow/recognition/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    else if (record.strategyType == 'DeepRule')
      window.open(
        `rule-depth/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/strategy-manage/rule-depth/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    else if (record.strategyType == 'DeepRuleSet')
      window.open(
        `rule-depths/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/strategy-manage/rule-depths/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="strategyNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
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
          if (relParams.strategyType != null) return getRuleCategoryList(relParams)
        }}
        manualRequest={true}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
        scroll={{
          x: 1300,
        }}
        rowSelection={{
          selectedRowKeys,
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
    </>
  )
}
function mapStateToProps(state) {
  const {
    ruleCategoryList: { treeData },
    userInfo,
  } = state.common
  return { treeData, userInfo }
}
export default connect(mapStateToProps)(TableList)
