import React, { useState, useRef, useEffect, useCallback } from 'react'
import { querystring } from '@ctrip/nfes/util'
import ProTable from 'csr!@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, TreeSelect } from 'antd'
import { batchAddRelease } from '@/services/strategy-manage'
import {
  getRuleCategoryList,
  deleteFastRule,
  applyEnable,
} from '@/services/strategy-manage/rule-depth'
import { ridUrlParam } from '@/util'
import { isCanOption } from '@/util/member'
import Apply from '../../RuleSpeed/Modal/Apply'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'
import './index.scss'
import { runtimeStatus } from '@/util/enum'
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
    // eventPoint: { list },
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
  // const eventPointMap = getEnumMap(list)
  const initColumns = [
    {
      title: '深度规则名称',
      dataIndex: 'ruleNo',
      ellipsis: true,
      width: 150,
    },
    {
      title: '描述',
      dataIndex: 'ruleDesc',
      ellipsis: true,
      width: 150,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus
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
      title: '规则分类',
      dataIndex: 'categoryPath',
      hideInSearch: true,
      ellipsis: true,
      width: 150,
    },
    {
      title: '关联深度规则集',
      dataIndex: 'relationData',
      hideInSearch: true,
      width: 150,
      ellipsis: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomainCn',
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
        if (isCanOption(roles, ['nse_deep_rule:view'])) {
          arr.push(
            <LinkButton
              key="view"
              goto={goto}
              href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
             >
              查看
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['nse_deep_rule:edit'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                goto={goto}

                href={`/strategy-manage/rule-depth/details?type=copy&ruleNo=${record.ruleNo}`
                }>
                复制
              </LinkButton>,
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
  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    goto(`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`)
  }

  /**
   * 批量添加到待发布清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'DEEP_RULE',
        ruleNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待发布清单吗？',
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
  useEffect(() => {
    if (querystring('ticket', location.href)) {
      const newurl = ridUrlParam(location.href, ['ticket'])
      history.replaceState(null, '', newurl)
    }
  }, [])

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
         pageSizeOptions: ['10', '20', '50', '100','500','1000']
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="submit"
              type="primary"
              disabled={!isCanOption(roles, ['nse_deep_rule:edit'])}
              onClick={() => {
                goto(`/strategy-manage/rule-depth/details?type=add`)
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
          if (isCanOption(roles, ['nse_deep_rule:edit'])) {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待发布清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_deep_rule:delete'])) {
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
  const {
    ruleCategoryList: { treeData },
    userInfo,
  } = state
  return { treeData, userInfo }
}
export default connect(mapStateToProps)(TableList)
