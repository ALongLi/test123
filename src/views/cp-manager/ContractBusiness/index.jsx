/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-14
 * @LastEditors: zhenwangYang
 * @Description: 业务契约管理
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space, Tag } from 'antd'
import { queryPageList, deleteById, applyEnable } from '@/services/cp-manager/contract-business'
import { batchAddRelease } from '@/services/cp-manager'
import { getNewEnumMap } from '@/utils'
import { connect } from 'react-redux'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import ImportContract from '../Components/ModalImportContract'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
function TableList(props) {
  const { goto, eventPointSelect, roles,eventPointRead } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [importVisible, setImportVisible] = useState(false)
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
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <AuthWrapper auth={['risk_contract:view','B00000016']} key="view">
            <Space>
              <LinkButton
                key="view"
                href={`/cp-manager/contract-business/detailsView?ruleNo=${record.configNo}`}
                goto={goto}>
                查看
              </LinkButton>
            </Space>
          </AuthWrapper>,
          <AuthWrapper auth={['risk_contract:edit','B00000017']} key="shopping">
            <Space>
              <LinkButton
                key="copy"
                href={`/cp-manager/contract-business/details?ruleNo=${record.configNo}&type=copy`}
                goto={goto}>
                复制
              </LinkButton>
             
            </Space>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000074']} key="apply">'
            <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'RISK_CONTRACT'}
                reload={reload}
                ruleNo={record?.configNo}
              />
          </AuthWrapper>,
        ]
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
   * 批量添加到待发布清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'RISK_CONTRACT',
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
        rowKey="configNo"
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return queryPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          // labelWidth: 'auto',
          labelWidth: 100,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              disabled={!isCanOption(roles, ['risk_contract:edit','B00000017'])}
              key="submit2"
              type="primary"
              onClick={() => {
                goto('/cp-manager/contract-business/details')
              }}>
              新建
            </Button>,
          ],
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
        // scroll={{
        //   x: 1600,
        // }}
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['risk_contract:edit','B00000018']}>
            <Space>
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle2" auth={['risk_contract:edit','B00000017']}>
            <Space>
              <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                批量申请上线
              </Button>
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                批量申请下线
              </Button>
             

              <Button
                key="import"
                type="primary"
                onClick={() => {
                  setImportVisible(true)
                }}>
                导入在线契约
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle3" auth={['B00000074']}>
             <Button
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchAddRelease}>
                批量添加到待发布清单
              </Button>
          </AuthWrapper>,
        ]}></ProTable>

      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
      {/* 导入在线契约 */}
      <ImportContract
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        reload={reload}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, riskDomainSelect },
  } = state.common
  return { eventPointSelect, riskDomainSelect }
}
export default connect(mapStateToProps)(TableList)
