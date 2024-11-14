/*
 * @Author: binbinyu
 * @Date: 2024-11-06 19:48:26
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-14 11:32:19
 * @FilePath: \cloudweb\src\views\wide-table\index.jsx
 * @Description: 
 * Copyright (c) 2024 by trip fiance, All Rights Reserved. 
 */

import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { del, enable, getList } from '@/services/wide-table'
import { batchAddRelease } from '@/services/feature-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState } from 'react'
import Apply from '../FeatureManage/Feature/Modal/Apply'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // const authDomainKey = getAuthDomainKey() //取风险域的key名
  // const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  const initColumns = [
    {
      title: '宽表名称',
      dataIndex: 'name',
      hideInTable: true,
      width: 200,
     // ellipsis:true
    },
    {
      title: '宽表描述',
      dataIndex: 'desc',
      hideInTable: true,
      width: 150,
      ellipsis:true
    },
    
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInTable: true,
    },
    {
      title: '查看范围',
      dataIndex: 'onlyViewMyself',
      hideInTable: true,
      valueType: 'radio',
      initialValue: 'true',
      valueEnum: {
        false: { text: '全部' },
        true: { text: '只看自己' },
      },
    },
  
    {
      title: '实时宽表名称',
      dataIndex: 'decisionName',
      hideInSearch: true,
    },
    {
      title: '实时宽表描述',
      dataIndex: 'decisionName',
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
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.createAt - b.createAt,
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
      title: '操作',
      key: 'option',
      width: 250,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_decision_table:view','B00000101'])) {
          arr.push(
            <a
              href={`/decision-table/detailsView?ruleNo=${record.decisionName}`}
              target="_blank" 
              rel="noreferrer">
              查看配置
            </a>,
            <a
              key="data"
              href={`/decision-table/data-config?ruleNo=${record.decisionName}`}
              target="_blank"
              rel="noreferrer"
              >
              数据内容
            </a>
          )
        }
        if (isCanOption(roles, ['nse_decision_table:edit','B00000102'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                href={`/decision-table/details?type=copy&ruleNo=${record.decisionName}`}
                goto={goto}>
                复制
              </LinkButton>,

             
            ]
          )
          
        }
        if(isCanOption(roles, ['B00000074'])){
          arr.push(
            ...[
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'DECISION_TABLE'}
              reload={reload}
              ruleNo={record?.decisionName}
              />
            ]
          )
        }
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
        ruleCartType: 'DECISION_TABLE',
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
    let res = await enable({
      ...val,
      enable: batchType === 'online' ? true : false,
      decisionNames: selectedRowKeys,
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
        let res = await del(selectedRowKeys)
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
        rowKey="decisionName"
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
          const { body } = await getList(relParams)
          // setUrlState(params)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['nse_decision_table:edit','B00000102'])) {
              arr.push(
                ...[
                  <Button
                    icon={<PlusOutlined />}
                    key="submit"
                    type="primary"
                    // disabled={!isCanOption(roles, ['nse_feature_function:edit'])}
                    onClick={() => {
                      goto(`/decision-table/details?type=add`)
                    }}>
                    新建
                  </Button>,
                ]
              )
            }
            return arr
          },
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
        // tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected }) => (
        //   <Space size={24}>
        //     <span>
        //       已选 {selectedRowKeys.length} 项
        //       <a style={{ marginLeft: 8 }} onClick={onCleanSelected}>
        //         取消选择
        //       </a>
        //     </span>
        //   </Space>
        // )}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_decision_table:edit','B00000102'])) {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
               
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add','B00000074'])) {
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
          if (isCanOption(roles, ['nse_decision_table:delete','B00000103'])) {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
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
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
