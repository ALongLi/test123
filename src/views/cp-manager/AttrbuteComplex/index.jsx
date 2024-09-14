/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-4-18
 * @LastEditors: zhenwangYang
 * @Description: 拼接属性管理
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space } from 'antd'
import {
  queryPageList,
  deleteById,
  // batchAddRelease,
  applyEnable,
  confirmDisable
} from '@/services/cp-manager/attrbute-complex'
import { batchAddRelease } from '@/services/cp-manager'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import { getEnumMap,getNewEnumMap } from '@/utils'
import { runtimeStatus } from '@/utils/enum'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import Import from '../Components/ModalImportAttrbute'
// import './index.scss'
// const LINK_URL = 'https://pages.c-ctrip.com/creditcard/risk/template/complexAttribute.xlsx'
const LINK_URL = '/static/complexAttribute.xlsx' // 拼接属性模板
function TableList(props) {
  const { goto, roles, attributeCategorySelect, eventPointSelect,eventPointRead,eventPointWrite, attributeDataTypeSelect } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [importVisible, setImportVisible] = useState(false)
  const attributeCategoryEnum = getEnumMap(attributeCategorySelect)
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [bloodCheck,setBloodCheck] = useState([])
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
        return eventPointSelectMap?.[record?.epNo]?.text
      },
      width: 200,
    },
    {
      title: '属性名称',
      dataIndex: 'code',
      // ellipsis: true,
    },
    {
      title: '属性描述',
      dataIndex: 'name',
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
      dataIndex: 'dataType',
      valueEnum: attributeDataTypeEnum,
      hideInSearch: true,
    },
    {
      title: '属性分类',
      dataIndex: 'categoryCode',
      valueType: 'select',
      valueEnum: attributeCategoryEnum,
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
          <AuthWrapper auth={['complex_attribute:view','B00000022']} key="view">
            <LinkButton
              key="view"
              href={`/cp-manager/attrbute-complex/detailsView?ruleNo=${record?.configKey}`}
              goto={goto}>
              查看
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['complex_attribute:edit','B00000023']} key="copy">
            <Space>
              <LinkButton
                key="copy"
                goto={goto}
                href={`/cp-manager/attrbute-complex/details?ruleNo=${record?.configKey}&type=copy`}>
                复制
              </LinkButton>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'COMPLEX_ATTRIBUTE'}
                reload={reload}
                ruleNo={record?.configKey}
              />
            </Space>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000074']} key="shopping">
         
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'COMPLEX_ATTRIBUTE'}
              reload={reload}
              ruleNo={record?.configKey}
            />
         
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
        ruleCartType: 'COMPLEX_ATTRIBUTE',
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

  const handleOffline = async() => {
    setBatchType('offline')
    let {body,code,message:msg} = await confirmDisable(selectedRowKeys)
    if(code=='0'){
      const checkinfo=[]
      body.map(item => checkinfo.push({ key: item.ruleNo, ruleNo: item.extra.attributeCode, msg: item.msg, nodeType: item.extra.nodeType }))
      setBloodCheck(checkinfo)
      setBatchVisible(true)
    }else{
      message.error('血缘检查失败',msg)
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
        rowKey="configKey"
        tableClassName={'myProTable'}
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
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="submit2"
              type="primary"
              disabled={!isCanOption(roles, ['complex_attribute:edit','B00000023'])}
              onClick={() => {
                goto(`/cp-manager/attrbute-complex/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = [
            <AuthWrapper key="handle" auth={['complex_attribute:delete','B00000024']}>
              <Space>
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                  批量删除
                </Button>
              </Space>
            </AuthWrapper>,
            <AuthWrapper key="handle2" auth={['complex_attribute:edit','B00000023']}>
              <Space>
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>
               
                <Button
                  type="primary"
                  key="import"
                  onClick={() => {
                    setImportVisible(true)
                  }}>
                  导入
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
      {/* 导入 */}
      <Import
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        reload={reload}
        eventPointSelect={eventPointWrite?.writeList}
        params={{
          url: `complexAttribute/batchImport`,
          linkUrl: LINK_URL,
          linkTitle: '拼接属性模板',
        }}
      />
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
