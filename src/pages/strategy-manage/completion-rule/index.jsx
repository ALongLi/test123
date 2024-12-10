import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import { batchAddRelease } from '@/services/feature-manage'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useCallback, useRef, useState } from 'react'

import AuthWrapper from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import {
  deleteCompletionRule,
  enableCompletionRule,
  getCompletionRuleList,
} from '@/services/rule-completion'
import { getNewEnumMap } from '@/utils'
import { runtimeStatus } from '@/utils/enum'
import { useSelector } from 'react-redux'

function Index(props) {
  const { goto } = props
  // const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const eventPointSelect = useSelector(({ common }) => common?.eventPointRead)
  const eventPointSelectEnum = getNewEnumMap(eventPointSelect?.readList)

  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '补齐规则编号',
      dataIndex: 'configNo',
      hideInSearch: true,
    },
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNos',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        mode: 'multiple',
      },
      // render(text, { epNo, epName }) {
      //   return eventPointSelect.selectMap[epNo]
      // },
      render: (_, record) => {
        return record.epNos?.map((item) => {
          return <div key={item}>{item}</div>
        })
      },
      valueEnum: eventPointSelectEnum,
    },
    {
      title: '场景',
      dataIndex: 'sceneCodes',
      ellipsis: true,
      hideInSearch: true,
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
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      // render: (_, record) => {
      //   let arr = []
      //   if (isCanOption(roles, ['feature_makeup:view', 'B00000036'])) {
      //     arr.push(
      //       <a
      //         id="btnDetail"
      //         href={`/strategy-manage/completion/rule/detailsView?ruleNo=${record.configNo}`}
      //         target="_blank"
      //         rel="noreferrer">
      //         查看
      //       </a>
      //     )
      //   }
      //   if (isCanOption(roles, ['B00000074'])) {
      //     if (workDomain == 'common') {
      //       arr.push(
      //         ...[
      //           // <LinkButton
      //           //   id="btnCopy"
      //           //   key="copy"
      //           //   href={`/feature-manage/func/details?type=copy&ruleNo=${record.funcName}`}
      //           //   goto={goto}>
      //           //   复制
      //           // </LinkButton>,
      //           <CommonShoping
      //             record={record}
      //             key="shopping"
      //             ruleCartType={'COMPLETION_RULE'}
      //             reload={reload}
      //             ruleNo={record?.configNo}
      //           />,
      //         ]
      //       )
      //     } else {
      //       arr.push(
      //         ...[
      //           <CommonShoping
      //             record={record}
      //             key="shopping"
      //             ruleCartType={'COMPLETION_RULE'}
      //             reload={reload}
      //             ruleNo={record?.configNo}
      //           />,
      //         ]
      //       )
      //     }
      //   }
      //   return arr
      // },
      render: (_, record) => [
        <AuthWrapper auth={['B00000267']} key="btnDetail">
          <a
            id="btnDetail"
            href={`/strategy-manage/completion/rule/detailsView?ruleNo=${record.configNo}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        </AuthWrapper>,
        <AuthWrapper auth={['B00000074']} key="shopping">
          <CommonShoping
            record={record}
            key="shopping"
            ruleCartType={'COMPLETION_RULE'}
            reload={reload}
            ruleNo={record?.configNo}
          />
        </AuthWrapper>,
      ],
    },
  ]

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'COMPLETION_RULE',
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
          message.success(`批量添加到待验证清单成功${res.body}`)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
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
    let res = await enableCompletionRule({
      ...val,
      enable: batchType === 'online' ? true : false,
      ruleNos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    }
  }
  /**
   * 删除
   * @param {string} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteCompletionRule({
          ruleNos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          actionRef.current.reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="configNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          const { body } = await getCompletionRuleList(relParams)
          // setUrlState(params)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',

          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper auth={['B00000268']} key="add">
              <Button
                id="btnAdd"
                icon={<PlusOutlined />}
                key="add"
                type="primary"
                onClick={() => {
                  goto(`/strategy-manage/completion/rule/details?type=add`)
                }}>
                新建分发策略
              </Button>
            </AuthWrapper>,
          ],
        }}
        manualRequest={false}
        // scroll={{
        //   x: 1500,
        // }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        // toolBarRender={() => {
        //   let arr = []
        //   if (isCanOption(roles, ['B00000268'])) {
        //     arr.push(
        //       ...[
        //         <Button
        //           id="btnBatchOnline"
        //           key="show"
        //           disabled={selectedRowKeys.length === 0}
        //           onClick={handleOnline}>
        //           批量申请上线
        //         </Button>,
        //         <Button
        //           id="btnBatchOffline"
        //           key="out"
        //           disabled={selectedRowKeys.length === 0}
        //           onClick={handleOffline}>
        //           批量申请下线
        //         </Button>,
        //       ]
        //     )
        //   }
        //   if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
        //     arr.push(
        //       ...[
        //         <Button
        //           id="btnBatchPulish"
        //           key="add"
        //           disabled={selectedRowKeys.length === 0}
        //           onClick={handleBatchAddRelease}>
        //           批量添加到待验证清单
        //         </Button>,
        //       ]
        //     )
        //   }
        //   if (isCanOption(roles, ['B00000269'])) {
        //     arr.push(
        //       <Button
        //         id="btnBatchDel"
        //         key="del"
        //         disabled={selectedRowKeys.length === 0}
        //         onClick={onDelete}>
        //         批量删除
        //       </Button>
        //     )
        //   }
        //   return arr
        // }}
        toolBarRender={() => [
          <AuthWrapper key="edit" auth={['B00000268']}>
            <Button
              id="btnBatchOnline"
              key="show"
              disabled={selectedRowKeys.length === 0}
              onClick={handleOnline}>
              批量申请上线
            </Button>
            <Button
              id="btnBatchOffline"
              key="out"
              disabled={selectedRowKeys.length === 0}
              onClick={handleOffline}>
              批量申请下线
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="add" auth={['shopping_cart:add', 'B00000074']}>
            <Button
              id="addPublish"
              disabled={selectedRowKeys.length === 0}
              onClick={handleBatchAddRelease}>
              批量添加到待验证清单
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="del" auth={['B00000269']}>
            <Button id="batchDelete" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
          </AuthWrapper>,
        ]}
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

export default withNavigation(Index)
