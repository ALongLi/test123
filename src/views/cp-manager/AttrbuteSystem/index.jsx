/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space, Tag } from 'antd'
import {
  queryPageList,
  deleteById,
  // batchAddRelease,
  applyEnable,
} from '@/services/cp-manager/attrbute-system'
import { batchAddRelease } from '@/services/cp-manager'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import { getEnumMap } from '@/utils'
import { runtimeStatus } from '@/utils/enum'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { confirmDisable } from '@/services/cp-manager/attrbute-system'
// import './index.scss'
// const LINK_URL =
//   'https://pages.c-ctrip.com/creditcard/risk/template/standardAttribute.xlsx'
const LINK_URL = '/static/standardAttribute.xlsx'
function TableList(props) {
  const { goto, roles, attributeCategorySelect, eventPointSelect, attributeDataTypeSelect } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [bloodCheck, setBloodCheck] = useState([])
  // 批量上下线 --end
  const initColumns = [
    {
      title: '属性名称',
      dataIndex: 'attributeCode',
      // ellipsis: true,
    },
    {
      title: '属性描述',
      dataIndex: 'attributeName',
      // ellipsis: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '属性类型',
      dataIndex: 'attributeDataType',
      valueEnum: attributeDataTypeEnum,
      hideInSearch: true,
    },
    {
      title: '脚本内容',
      dataIndex: 'valueScript',
      hideInTable: true,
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
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // ellipsis: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
      // ellipsis: true,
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
        let arr = [
          <AuthWrapper auth={['system_attribute:view', 'FP30609', 'B00000206']} key="view">
            <LinkButton
              key="view"
              href={`/cp-manager/attrbute-system/detailsView?ruleNo=${record?.code}`}
              goto={goto}>
              查看
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['system_attribute:edit', 'FP30610', 'B00000207']} key="copy">
            {!record.isGlobal && (
              <Space>
                <LinkButton
                  key="copy"
                  goto={goto}
                  href={`/cp-manager/attrbute-system/details?ruleNo=${record?.code}&type=copy`}>
                  复制
                </LinkButton>
                <CommonShoping
                  record={record}
                  key="shopping"
                  ruleCartType={'SYSTEM_ATTRIBUTE'}
                  reload={reload}
                  ruleNo={record?.code}
                />
              </Space>
            )}
          </AuthWrapper>,
           <AuthWrapper auth={['B00000074']} key="copy">
           {!record.isGlobal && (
             <Space>
              
               <CommonShoping
                 record={record}
                 key="shopping"
                 ruleCartType={'SYSTEM_ATTRIBUTE'}
                 reload={reload}
                 ruleNo={record?.code}
               />
             </Space>
           )}
         </AuthWrapper>,
        ]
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
        ruleCartType: 'SYSTEM_ATTRIBUTE',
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
          // message.warning(res?.body)
          Modal.warning({
            title: res?.message,
            content: '',
          })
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
    } else if (res.code == 1) {
      // message.warning(res?.message)
      Modal.warning({
        title: res?.message,
        content: '',
      })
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
        let res = await deleteById({
          nos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else if (res.code == 1) {
          // message.warning(res?.message)
          Modal.warning({
            title: res?.message,
            content: '',
          })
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
  const handleOffline = async () => {
    setBatchType('offline')
    let { body, code, message: msg } = await confirmDisable(selectedRowKeys)
    if (code == '0') {
      const checkinfo = []
      body.map((item) =>
        checkinfo.push({
          key: item.ruleNo,
          ruleNo: item.extra.attributeCode,
          msg: item.msg,
          nodeType: item.extra.nodeType,
        })
      )
      setBloodCheck(checkinfo)
      setBatchVisible(true)
    } else {
      message.error('血缘检查失败' + msg)
    }
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef?.current?.reload()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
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
          return queryPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            // <Button
            //   icon={<PlusOutlined />}
            //   key="submit"
            //   type="primary"
            //   disabled={!isCanOption(roles, ['system_attribute:edit', 'FP30610','B00000207'])}
            //   onClick={() => {
            //     goto(`/cp-manager/attrbute-system/details?type=add`)
            //   }}>
            //   新建
            // </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
          getCheckboxProps: (record) => ({
            disabled: record.isGlobal,
          }),
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = [
            <AuthWrapper key="handle" auth={['system_attribute:delete', 'FP30611', 'B00000208']}>
              <Space>
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                  批量删除
                </Button>
              </Space>
            </AuthWrapper>,
            <AuthWrapper key="handle2" auth={['system_attribute:edit', 'FP30610', 'B00000207']}>
              <Space>
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>
               
              </Space>
            </AuthWrapper>,
            <AuthWrapper key="handle3" auth={['shopping_cart:add','B00000074']}>
                 <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>
            </AuthWrapper>,
          ]
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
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
        bloodTest={true}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
        bloodCheck={bloodCheck}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, attributeCategorySelect, eventPointSelect },
  } = state.common
  return { attributeDataTypeSelect, attributeCategorySelect, eventPointSelect }
}
export default connect(mapStateToProps)(TableList)
