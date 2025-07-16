/*
 * @Author: zhenwangYang
 * @Date: 2023-1-10
 * @LastEditTime: 2023-4-18
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览
 */
import AuthWrapper from '@/components/AuthWrapper'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/cp-manager'
import { applyEnable, deleteById, queryPageList } from '@/services/cp-manager/contract-manage'
import { getNewEnumMap } from '@/utils'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Space, Tag } from 'antd'
import { useCallback, useRef, useState } from 'react'
import { connect } from 'react-redux'
import { useRouteLoaderData } from 'react-router-dom'
function TableList(props) {
  const { featureMakeup, attrMakeup } = useRouteLoaderData('contract-manage')
  console.log('props--', props)
  const { goto, eventPointSelect, roles, eventPointRead, eventPointWrite } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: 'CP名称',
      dataIndex: 'epNos',
      valueType: 'select',
      valueEnum: eventPointSelectMap,
      fieldProps: () => {
        return {
          allowClear: true,
          showSearch: true,
        }
      },
      render: (_, record) => {
        return (
          <p>
            {eventPointSelectMap?.[record?.epNo]?.text}
            {record?.temporaryTag && (
              <Tag color="purple" style={{ marginLeft: '4px' }}>
                暂存
              </Tag>
            )}
          </p>
        )
      },
      width: 200,
    },
    {
      title: '场景列表',
      dataIndex: 'scenes',
      // ellipsis: true,
      hideInSearch: true,
      width: '40%',
      render: (_, record) => {
        return record?.scenes?.map((v) => {
          return (
            v && (
              <Tag key={v} style={{ marginBottom: '4px' }}>
                {v}
              </Tag>
            )
          )
        })
      },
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
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.createAt - b.createAt,
      ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
      ellipsis: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <AuthWrapper auth={['contract_attributes:view', 'B00000008']} key="view">
            <Space>
              <LinkButton
                key="view"
                onClick={()=>{ window.open(`/cp-manager/contract-manage/detailsView?ruleNo=${record?.code}`) }}
              >
                查看属性
              </LinkButton>
            </Space>
          </AuthWrapper>,
          // 切换为特征补齐，切完了，干掉
          // featureMakeup ? (
          //   <AuthWrapper auth={['contract_attributes:view', 'B00000008']} key="view">
          //     <Space>
          //       <LinkButton
          //         key="view"
          //         href={`/cp-manager/contract-feature/detailsView?ruleNo=${record?.code}`}
          //         goto={goto}>
          //         查看特征
          //       </LinkButton>
          //     </Space>
          //   </AuthWrapper>
          // ) : null,

          <AuthWrapper auth={['B00000074']} key="shopping">
            <Space>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'CONTRACT_ATTRIBUTES'}
                reload={reload}
                ruleNo={record?.code}
              />
            </Space>
          </AuthWrapper>,
        ].filter(Boolean)
      },
    },
  ]
  /**
   * 删除
   * @param {*} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await deleteById({
          nos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else if (res.code === '1') {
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
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'CONTRACT_ATTRIBUTES',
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
          message.success(`${res.body}` || '操作成功')
          reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.body)
          reload()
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
    let res = await applyEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message || '操作成功')
      setSelectedRowKeys([])
      reload()
    } else if (res.code === '1') {
      message.warning(res?.message)
      setSelectedRowKeys([])
      reload()
    }
    setBatchVisible(false)
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            epNos: params?.epNos ? [params.epNos] : [],
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
            current: undefined,
          }
          // delete relParams.current
          return queryPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          // labelWidth: 'auto',
          labelWidth: 100,
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={({ selectedRowKeys }) => (
          <Space size={24}>
            <span>已选 {selectedRowKeys.length} 项</span>
          </Space>
        )}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        scroll={{
          x: 1600,
        }}
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['contract_attributes:delete', 'B00000010']}>
            <Space>
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle2" auth={['contract_attributes:edit', 'B00000009']}>
            <Space>
              <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                批量申请上线
              </Button>
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                批量申请下线
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle3" auth={['shopping_cart:add', 'B00000074']}>
            <Button
              key="add"
              disabled={selectedRowKeys.length === 0}
              onClick={handleBatchAddRelease}>
              批量添加到待验证清单
            </Button>
          </AuthWrapper>,
        ]}></ProTable>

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
    enumList: { eventPointSelect },
  } = state.common
  return { eventPointSelect }
}
export default connect(mapStateToProps)(TableList)
