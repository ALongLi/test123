/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 新版场景管理
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'

import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space } from 'antd'
import {
  querySceneContractPageList,
  deleteBySceneIds,
  batchAddRelease,
  enableBasicInfo,
} from '@/services/cp-manager'
import { useParams } from 'react-router-dom'
import { getEnumMap, getNewEnumMap } from '@/utils'
// import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import { runtimeStatus } from '@/utils/enum'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import SceneManageTest from '@/components/SceneManageTest'
function TableList(props) {
  const { goto, eventPointSelect, riskDomainSelect, eventPointRead, eventPointWrite, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const riskDomainSelectMap = getEnumMap(riskDomainSelect)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRow, setSelectedRow] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [testModalOpen, setTestModalOpen] = useState(false)
  const { tenantId } = useParams()
  console.log('tenantId', window.tenantAndDomain?.rsk_tenant_id)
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
      hideInTable: true,
    },
    {
      title: 'CP名称',
      dataIndex: 'epNoCn',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '场景中文名',
      dataIndex: 'sceneName',
      hideInSearch: true,
      // ellipsis: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCode',
      // hideInSearch: true,
      // ellipsis: true,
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
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      valueType: 'select',
      valueEnum: riskDomainSelectMap,
      fieldProps: () => {
        return {
          allowClear: true,
          showSearch: true,
          mode: 'multiple',
        }
      },
      hideInTable: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomainCn',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '流量比例',
      dataIndex: 'flowRatio',
      hideInSearch: true,
      hideInTable: !isCanOption(roles, 'B00000159'),
      ellipsis: true,
    },
    {
      title: 'Trip流量比例',
      dataIndex: 'tripFlowRatio',
      hideInSearch: true,
      hideInTable: !isCanOption(roles, 'B00000160'),
      ellipsis: true,
    },
    {
      title: '旁路笔数上限（每分钟）',
      dataIndex: 'bypassQpm',
      hideInSearch: true,
      ellipsis: true,
      hideInTable: !isCanOption(roles, 'B00000161'),
      width: 170,
    },
    {
      title: '新老引擎验证转发',
      dataIndex: 'isForwardVerifyFlow',
      hideInSearch: true,
      ellipsis: true,
      valueType: 'select',
      valueEnum: {
        true: '启用',
        false: '停用',
      },
      hideInTable: !isCanOption(roles, 'B00000162'),
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.createAt - b.createAt,
      //ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      ellipsis: true,
    },
    {
      title: '修改时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
      // ellipsis: true,
    },
    {
      title: '修改人',
      dataIndex: 'updateUserName',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 210,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          <AuthWrapper key="handle" auth={['scene_contract:view', 'B00000011']}>
            <LinkButton
              key="view"
              onClick={() => { window.open(`/cp-manager/scene-manage/detailsView?ruleNo=${record.sceneCode}`) }}
            >
              基础信息
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['scene_setting:view', 'B00000015']}>
            <LinkButton
              key="manage"
              onClick={() => { window.open(`/cp-manager/scene-admin/detailsView?ruleNo=${record.sceneCode}`) }}
            >
              后台配置
            </LinkButton>
          </AuthWrapper>,

          <AuthWrapper key="handle2" auth={['B00000074']}>
            <Space>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'SCENE_CONTRACT'}
                reload={reload}
                ruleNo={record?.sceneCode}
              />
            </Space>
          </AuthWrapper>,
        ]
        // arr.push(
        //   ...[<AuthWrapper key="handle" auth={['scene_setting:view', 'B00000015']}>
        //   <LinkButton
        //     key="manage"
        //     href={`/cp-manager/scene-admin/detailsView?ruleNo=${record.sceneCode}`}
        //     goto={goto}>
        //     后台配置
        //   </LinkButton>
        // </AuthWrapper>]
        // )
        // if(window.tenantAndDomain?.rsk_tenant_id == 'finance'){

        // }

        return arr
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
        let res = await deleteBySceneIds({
          // ids: selectedRowKeys,
          ids: selectedRow.map((item) => item.id) || [],
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')

          reload()
        } else if (res.code === '1') {
          message.warning(res?.message)
          reload()
        } else {
          close()
        }
        setSelectedRowKeys([])
        setSelectedRow([])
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
        ruleCartType: 'SCENE_CONTRACT',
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
        } else if (res.code == 1) {
          message.warning(res.body)
          reload()
        } else {
          close()
        }
        setSelectedRowKeys([])
        setSelectedRow([])
      },
      // centered: true,
    })
  }

  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await enableBasicInfo({
      ...val,
      enable: batchType === 'online' ? true : false,
      sceneCodes: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      setSelectedRow([])
      reload()
    } else if (res.code === '1') {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setSelectedRow([])
      reload()
    }
    setBatchVisible(false)
  }
  const onSelectChange = (selectedRowKeys, selectedRow) => {
    setSelectedRowKeys(selectedRowKeys)
    setSelectedRow(selectedRow)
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
  const onTest = () => {
    setTestModalOpen(true)
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="sceneCode"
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
          }
          delete relParams.current
          return querySceneContractPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 100,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="submit2"
              type="primary"
              onClick={() => {
                window.open('/cp-manager/scene-manage/details')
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
        scroll={{
          x: 2000,
        }}
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['scene_contract:view', 'B00000011']}>
            <Button key="test" onClick={onTest}>
              测试
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['scene_contract:edit', 'B00000013']}>
            <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['scene_contract:edit', 'B00000012']}>
            <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
              批量申请上线
            </Button>
            <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
              批量申请下线
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['shopping_cart:add', 'B00000074']}>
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
      <SceneManageTest
        open={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        epNoEnum={eventPointRead.selectMap}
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
