import React, { useState, useRef, useEffect, useCallback } from 'react'
import { querystring } from '@ctrip/nfes/util'
import ProTable from 'csr!@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, TreeSelect } from 'antd'
import {
  getModelList,
  deleteFeature,
  batchAddRelease,
  applyEnable,
} from '@/services/model-platform'
import { ridUrlParam } from '@/util'
import { isCanOption } from '@/util/member'
import Apply from '../Modal/Apply'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'
import useUrlState from '@/hooks/useUrlState'

import './index.scss'
import { runtimeStatus } from '@/util/enum'
// const getEnumMap = (enumMap = []) => {
//   let newEnumMap = {}
//   enumMap.forEach((item) => {
//     if (item?.value) {
//       newEnumMap[item?.value] = {
//         text: item?.title,
//       }
//     }
//   })
//   return newEnumMap
// }
function TableList(props) {
  const { goto, roles, treeData } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [name, setName] = useState()
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  // const treeDataEnumMap = getEnumMap(treeData)
  const initColumns = [
    {
      title: '模型名称',
      dataIndex: 'modelName',
      width: 200
    },
    {
      title: '模型描述',
      dataIndex: 'desc',
      ellipsis: true,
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
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      // hideInSearch: true,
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
        if (isCanOption(roles, ['nse_model:view'])) {
          arr.push(
            <LinkButton
              key="view"
              href={`/model-platform/model/detailsView?ruleNo=${record.modelName}`}
              goto={goto}>
              查看
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['nse_model:edit'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                goto={goto}
                href={`/model-platform/model/details?type=copy&ruleNo=${record.modelName}`}>
                复制
              </LinkButton>,
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'MODEL'}
                reload={reload}
                ruleNo={record?.modelName}
              />,
            ]
          )
        }
        return arr
      },
    },
  ]

  /**
   * 批量添加到待发布清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'MODEL',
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
          reload()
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
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await applyEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      modelNames: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message || '操作成功')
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
        let res = await deleteFeature({
          modelNames: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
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

  // useEffect(() => {
  //   actionRef.current.reload()
  // }, [currentDomain.code])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="modelName"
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
          return getModelList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="submit"
              type="primary"
              disabled={!isCanOption(roles, ['nse_model:edit'])}
              onClick={() => {
                goto(`/model-platform/model/details?type=add`)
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
          let arr = []
          if (isCanOption(roles, ['nse_model:edit'])) {
            arr.push(
              ...[
                // <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                //   批量申请上线
                // </Button>,
                // <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                //   批量申请下线
                // </Button>,
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待发布清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_model:delete'])) {
            arr.push(
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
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
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    featureList: { treeData },
  } = state
  return { treeData }
}
export default connect(mapStateToProps)(TableList)
