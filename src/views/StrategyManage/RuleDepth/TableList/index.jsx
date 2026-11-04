import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/strategy-manage'
import { getOnlineEnableExperimentOptions } from '@/services/experiment'
import {
  applyEnable,
  deleteFastRule,
  getRuleCategoryList,
  batchCopy,
} from '@/services/strategy-manage/rule-depth'
import { runtimeStatus } from '@/utils/enum'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Select, TreeSelect, Table, Popover, Tag } from 'antd'
import React, { useCallback, useRef, useState } from 'react'
import { connect } from 'react-redux'
import Apply from '../../RuleSpeed/Modal/Apply'
import TransDomain from '@/components/TranserDomain'
import './index.scss'
import {
  batchAddRuleToSet,
  queryAddRuleSetList,
  queryEnableSetByDomain,
  querySetByDomain,
} from '@/services/strategy-manage/rule-depths'
import { useAsyncEffect } from 'ahooks'
// import './index.ctc.css'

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
    eventPoint: { list: eventPointList },
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  //   const [importVisible, setImportVisible] = useState(false)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [rulesVisible, setRulesVisible] = useState(false)
  const [deepRuleList, setDeepRuleList] = useState([])
  const [experimentOptions, setExperimentOptions] = useState([])
  const [deepEnableSet, setDeepEnableSet] = useState([])
  const [deepListDetail, setDeepListDetail] = useState([])
  const [deepSelectVal, setDeepSelectVal] = useState([])
  const [transerDomainOpen, setTranserOpen] = useState(false)
  // 批量上下线 --end
  // const treeDataEnumMap = getEnumMap(treeData)
  //test
  const rulesColumns = [
    {
      title: '深度规则集名称',
      dataIndex: 'ruleSetNo',
      ellipsis: true,
    },
    {
      title: '深度规则集描述',
      dataIndex: 'ruleSetDesc',
      ellipsis: true,
    },
    {
      title: '已关联深度规则个数',
      dataIndex: 'deepRuleNumber',
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      render: (_, record) => {
        return (
          <a
            href={`/strategy-manage/rule-depths/detailsView?ruleNo=${record.ruleSetNo}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        )
      },
    },
  ]

  const initColumns = [
    {
      title: '深度规则名称',
      dataIndex: 'ruleNo',
      // ellipsis: true,
    },
    {
      title: '描述',
      dataIndex: 'ruleDesc',
      //  ellipsis: true,
      // width: 250,
    },
    {
      title: 'Action配置编号',
      dataIndex: 'pushActionCodes',
      hideInSearch: true,

      render: (_, record) => {
        if (!record?.pushActionCodes) {
          return ''
        }
        if (record?.pushActionCodes?.length <= 3) {
          return (
            <>
              {record?.pushActionCodes[0]}
              <br />
              {record?.pushActionCodes[1]}
              <br />
              {record?.pushActionCodes[2]}
            </>
          )
        } else {
          const content = (
            <div>
              {record?.pushActionCodes?.map((item, index) => (
                <p key={`team_${index}`}>{item}</p>
              ))}
            </div>
          )

          return (
            <Popover content={content} title="Action配置编号">
              {record?.pushActionCodes[0]}
              <br />
              {record?.pushActionCodes[1]}
              <br />
              {record?.pushActionCodes[2]}
            </Popover>
          )
        }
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
      title: '规则分类',
      dataIndex: 'categoryCode',
      hideInTable: true,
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
      title: '规则分类',
      dataIndex: 'categoryPath',
      hideInSearch: true,
      // ellipsis: true,
      // width: 150,
    },
    {
      title: '关联深度规则集',
      dataIndex: 'deepRuleSet',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: deepEnableSet,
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
      title: '关联接入点',
      dataIndex: 'relatedEpNos',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: eventPointList?.map((item) => ({
          label: item.desc,
          value: item.code,
        })),
        mode: 'multiple',
      },

      hideInTable: true,
      // ellipsis: true,
    },
    {
      title: '关联接入点',
      dataIndex: 'relatedEpNos',
      hideInSearch: true,
      render: (text, { relatedEpNos }) => {
        return relatedEpNos?.map((item) => <div key={item}>{item}</div>)
      },
      //  ellipsis: true,
    },
    {
      title: '关联深度规则集',
      dataIndex: 'relationDeepRuleSet',
      hideInSearch: true,
      render(text, { relationDeepRuleSet, epName }) {
        return relationDeepRuleSet?.join(',')
      },
      //  ellipsis: true,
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
      title: '关联决策流',
      dataIndex: 'relationMasterDecisionFlow',
      hideInSearch: true,
      render(text, { relationMasterDecisionFlow, epName }) {
        return relationMasterDecisionFlow?.join(',')
      },
      //  width: 150,
      //  ellipsis: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomainCn',
      hideInSearch: true,
      // ellipsis: true,
      width: 80,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      // hideInTable: true,
      width: 80,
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
      // hideInSearch: true,
      width: 80,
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
        if (isCanOption(roles, ['nse_deep_rule:view', 'B00000047'])) {
          arr.push(
            <a
              key="view"
              href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_deep_rule:edit', 'B00000048'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                onClick={() => {
                  window.open(
                    `/strategy-manage/rule-depth/details?type=copy&ruleNo=${record.ruleNo}`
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
                ruleCartType={'DEEP_RULE'}
                reload={reload}
                ruleNo={record?.ruleNo}
              />,
            ]
          )
        }
        return arr
      },
    },
  ]

  const handleAddBatchRules = useCallback(() => {
    setRulesVisible(true)
  }, [])

  const addRulesBatch = async () => {
    if (deepSelectVal.length == 0) {
      Modal.error({
        title: '规则集编号错误',
        content: '待加入的规则集编号不可为空',
      })
      return
    }
    const res = await batchAddRuleToSet({ deepRuleNos: selectedRowKeys, ruleSetNos: deepSelectVal })
    if (res.code == '0') {
      Modal.success({
        content: res.message,
        afterClose: () => {
          setRulesVisible(false)
          setDeepListDetail([])
          setDeepSelectVal([])
          setSelectedRowKeys([])
        },
      })
    } else {
      Modal.error({
        title: '批量加入异常',
        content: res.message,
      })
    }
  }
  const cancelRules = () => {
    setRulesVisible(false)
    setDeepListDetail([])
    setDeepSelectVal([])
  }
  const deepRuleSetChange = async (value) => {
    let res = await queryAddRuleSetList({
      ruleSetNos: value,
    })
    if (res.code == '0') {
      setDeepListDetail(res.body)
      setDeepSelectVal(value)
    }
  }
  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'DEEP_RULE',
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
      ruleNos: selectedRowKeys,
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
  useAsyncEffect(async () => {
    const result = await querySetByDomain()
    if (result.code == '0') {
      setDeepRuleList(result.body)
    }
  }, [])

  useAsyncEffect(async () => {
    const result = await queryEnableSetByDomain()
    if (result.code == '0') {
      setDeepEnableSet(result.body)
    }
  }, [])

  useAsyncEffect(async () => {
    setExperimentOptions(await getOnlineEnableExperimentOptions())
  }, [])
  //迁移风险域
  const ruleTranfser = () => {
    setTranserOpen(true)
  }
  // 首字母排序函数
  const sortByFirstChar = (a, b) => {
    if (a.status.substr(0, 1) < b.status.substr(0, 1)) {
      return -1
    }
    if (a.status.substr(0, 1) > b.status.substr(0, 1)) {
      return 1
    }
    return 0
  }
  const transDomainHandle = async (param) => {
    const { targetDomain, nameSuffix } = param
    const result = await batchCopy({
      ruleNos: selectedRowKeys,
      nameSuffix,
      riskDomain: targetDomain,
    })
    const successTotal = result.body.filter((item) => {
      return item.status == 'succ'
    })
    const failTotal = result.body.length - successTotal.length
    Modal.warning({
      title: '复制结果',
      width: '40%',
      content: (
        <div>
          <div>
            成功数:{successTotal.length},失败数:{failTotal}
          </div>
          <Table
            style={{ wordBreak: 'break-all' }}
            bordered
            columns={[
              {
                key: 'ruleNo',
                dataIndex: 'ruleNo',
                title: '规则名',
              },
              {
                key: 'message',
                dataIndex: 'message',
                title: '结果',
              },
              {
                key: 'status',
                dataIndex: 'status',
                title: '状态',
                width: '100px',
                sorter: (a, b) => sortByFirstChar(a, b),
              },
            ]}
            dataSource={result.body}
          />
        </div>
      ),
      onOk: () => {
        if (failTotal == 0) {
          //全部复制成功，刷下列表页
          reload()
          setSelectedRowKeys([])
          setTranserOpen(false)
        }
      },
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="ruleNo"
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
          labelWidth: '120',
          labelWrap: true,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!isCanOption(roles, ['nse_deep_rule:edit', 'B00000048'])}
              onClick={() => {
                window.open(`/strategy-manage/rule-depth/details?type=add`)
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
          if (isCanOption(roles, ['nse_deep_rule:edit', 'B00000048'])) {
            arr.push(
              ...[
                <Button
                  type="primary"
                  id="btnShare"
                  key="share"
                  onClick={ruleTranfser}
                  disabled={selectedRowKeys.length === 0}>
                  批量复制到其它风险域
                </Button>,
                <Button
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleAddBatchRules}>
                  批量添加到深度规则集
                </Button>,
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
          if (isCanOption(roles, ['nse_deep_rule:delete', 'B00000049'])) {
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

      <Modal
        title="批量添加到深度规则集"
        width={'60%'}
        open={rulesVisible}
        onOk={addRulesBatch}
        destroyOnHidden={true}
        destroyOnClose={true}
        onCancel={cancelRules}>
        <div className="flex items-center">
          <div className="w-10%">深度规则集选择</div>
          <div className="w-50%">
            <Select mode={'multiple'} style={{ width: '100%' }} onChange={deepRuleSetChange}>
              {deepRuleList.map((item) => {
                return (
                  <Select.Option
                    key={item.key}
                    value={item.value}>{`${item.value}(${item.desc})`}</Select.Option>
                )
              })}
            </Select>
          </div>
        </div>
        <div className="flex mt20px">
          <div className="w10%">已选列表</div>
          <div className="w90%">
            <ProTable
              headerTitle=""
              rowKey="id"
              columns={rulesColumns}
              manualRequest={false}
              toolBarRender={false}
              bordered
              dataSource={deepListDetail}
              search={false}></ProTable>
          </div>
        </div>
      </Modal>
      <TransDomain
        isModalOpen={transerDomainOpen}
        handleCancel={() => setTranserOpen(false)}
        handleOk={(param) => transDomainHandle(param)}
        type={'fastRule'}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    ruleCategoryList: { treeData },
    userInfo,
    eventPoint,
  } = state.common
  return { treeData, userInfo, eventPoint }
}
export default connect(mapStateToProps)(TableList)
