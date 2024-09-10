/*
 * @Author: Zhenwang Yang
 * @Date: 2022-12-30
 * @LastEditTime: 2022-12-30
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由
 */
import React, { useCallback, useRef, useState } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Tag } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { batchDelete, deleteById, getList, postRouteEnable } from '@/services/post-routing'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getEnumMap, getNewEnumMap } from '@/utils/common'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import AuthWrapper from '@/components/AuthWrapper'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import { withNavigation } from '@/components/BasePage'
import { isCanOption } from '@/utils/member'
import { applyEnable } from '@/services/cp-manager'
import { batchAddRelease } from '@/services/feature-manage'
import { runtimeStatus } from '@/utils/enum'
const TableList = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.eventPointRead)
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])

  const eventPointSelectEnum = getNewEnumMap(eventPointSelect?.readList)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const initColumns = [
    {
      title: '名称',
      dataIndex: 'ruleNo',
    },
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNos',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      render(text, { epNo, epName }) {
        return eventPointSelect.selectMap[epNo]
      },

      valueEnum: eventPointSelectEnum,
    },
    {
      title: '场景列表',
      dataIndex: 'sceneCodes',
      // ellipsis: true,
      hideInSearch: true,
      render: (_, record) => {
        return record?.sceneCodes?.map((v) => {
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
      title: '脚本内容',
      dataIndex: 'scriptBody',
      hideInTable: true,
    },
    // {
    //   title: '状态',
    //   dataIndex: 'enable',
    //   hideInSearch: true,
    //   valueEnum: {
    //     true: { text: '已启用', status: 'Success' },
    //     false: { text: '未启用', status: 'Error' },
    //   },
    // },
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
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth={['post_route:edit','B00000057']}>
          <a
            id="btnDetail"
            href={`/post-routing/detailsView?type=see&ruleNo=${record.ruleNo}&epNo=${record.epNo}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        </AuthWrapper>,
        <AuthWrapper key="edit" auth={['post_route:edit','B00000057']}>
          {/* <a
            onClick={() => {
              onEdit(record)
            }}>
            编辑
          </a> */}
          <CommonShoping
            record={record}
            key="shopping"
            ruleCartType={'POST_ROUTE'}
            reload={reload}
            ruleNo={record?.ruleNo}
          />
        </AuthWrapper>,
        // <AuthWrapper key="del" auth={['post_route:delete']}>
        //   <a
        //     onClick={() => {
        //       onDelete(record)
        //     }}>
        //     删除
        //   </a>
        // </AuthWrapper>,
      ],
    },
  ]

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'POST_ROUTE',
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
    let res = await postRouteEnable({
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
  // /**
  //  * 删除
  //  */
  // const onDelete = () => {
  //   Modal.confirm({
  //     title: '确认删除吗？',
  //     icon: <ExclamationCircleOutlined />,
  //     content: '',
  //     okText: '确认',
  //     cancelText: '取消',
  //     onOk: async (close) => {
  //       let res = await deleteFastRule({
  //         ruleNos: selectedRowKeys,
  //       })
  //       if (res.code === '0') {
  //         message.success(res.message)
  //         actionRef.current.reload()
  //         setSelectedRowKeys([])
  //       } else if (res.code == 1) {
  //         message.warning(res?.message)
  //         setSelectedRowKeys([])
  //         reload()
  //       } else {
  //         close()
  //       }
  //     },
  //     // centered: true,
  //   })
  // }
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

  const reload = () => {
    actionRef.current.reload()
  }

  /**
   * 删除
   */
  const onDelete = async (record) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchDelete({
          ruleNos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          reload()
        } else {
          close()
        }
      },
    })
  }
  /**
   * 编辑
   */
  const onEdit = async (record) => {
    goto(`/post-routing/details?epNo=${record?.epNo}`)
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="ruleNo"
        columns={initColumns}
        actionRef={actionRef}
        formRef={formRef}
        tableAlertOptionRender={false}
        tableAlertRender={false}
        request={async (params) => {
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            current: undefined,
          }
          const { body } = await getList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 80,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['post_route:edit','B00000057']}>
              <Button
                type="primary"
                onClick={() => {
                  goto(`/post-routing/details?type=add`)
                }}>
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['post_route:edit','B00000057'])) {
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
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['post_route:delete','B00000205'])) {
            arr.push(
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
        }}
      />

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

export default withNavigation(TableList)
