import CommonStatus from '@/components/CommonStatus'
import { getRuleCategoryList } from '@/services/strategy-manage/common-strategy'
import { isCanOption } from '@/utils/member'
import { TreeSelect } from 'antd'
import ProTable from '@ant-design/pro-table'
import { useRef, useState } from 'react'
import './index.scss'
import { connect, useDispatch } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { getRuleCategory } from '@/store/stateSlice/commonSlice'
import { useAsyncEffect } from 'ahooks'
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
  const actionRef = useRef()
  const formRef = useRef()
  const dispatch = useDispatch()
  const { roles, treeData } = props
  // useState
  // const [selectedRowKeys, setSelectedRowKeys] = useState([])
  //   const [importVisible, setImportVisible] = useState(false)

  // const treeDataEnumMap = getEnumMap(treeData)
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
      renderFormItem: (_, { defaultRender, type }) => {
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
        if (isCanOption(roles, ['nse_fast_rule:view','system_tools_d:view','B00000235'])) {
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
        `/strategy-manage/rule-speed/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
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
        `/strategy-manage/rule-depth/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/strategy-manage/rule-depth/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
    else if (record.strategyType == 'DeepRuleSet')
      window.open(
        `/strategy-manage/rule-depths/detailsView?riskDomain=${record.riskDomain}&ruleNo=${record.strategyNo}`
      )
    // goto(`/strategy-manage/rule-depths/detailsView?riskDomain=${record.riskDomain}&isDebug=true&ruleNo=${record.strategyNo}`)
  }

  useAsyncEffect(async () => {
    if (treeData?.length === 0) {
      await dispatch(getRuleCategory())
    }
  }, [])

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
        // rowSelection={{
        //   selectedRowKeys,
        // }}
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
  } = state.common
  return { treeData }
}

export default connect(mapStateToProps)(withNavigation(TableList))
