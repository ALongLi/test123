/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space } from 'antd'
import { queryPageList, deleteById, applyEnable } from '@/services/cp-manager/data-merge'
import { getAllScenesForCPS } from '@/services/common'
import { batchAddRelease } from '@/services/cp-manager'
import { getNewEnumMap } from '@/utils'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import CommonShoping from '@/components/CommonShoping'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
function TableList(props) {
  const { goto, eventPointSelect, eventPointRead, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [scenes, setScenes] = useState({ list: [], map: {} })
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
        return eventPointSelectMap?.[record?.epNo]?.text
      },
    },
    {
      title: '数据合并编码',
      dataIndex: 'mergeDataNo',
    },
    {
      title: '关联字段',
      dataIndex: 'relatedFields',
      hideInTable: true,
    },
    {
      title: '缓存字段',
      dataIndex: 'cachedFields',
      hideInTable: true,
    },
    {
      title: '关联行为',
      dataIndex: 'relatedAction',
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCode',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: scenes.list,
        onSearch: async (val) => {
          const { list, map } = await getAllScenesForCPS({
            epNos: [],
            ruleNo: '',
            ruleType: '',
            queryText: val,
          })
          setScenes({ list, map })
        },
      },
      render: (_, record) => {
        // let str = record?.sceneCodes?.join(',') || '-'
        // return str
        return <p className="whitespace-break-spaces">{record?.sceneCodes?.join('\n\r')}</p>
      },
    },
    {
      title: '关联字段',
      dataIndex: 'relatedFields',
      hideInSearch: true,
      render: (_, record) => {
        return <p className="whitespace-break-spaces">{record?.relatedFields?.join('\n\r')}</p>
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
          <AuthWrapper auth={['nse_merge_data:view', 'B00000025']} key="view">
            <LinkButton
              key="view"
              onClick={() => {
                window.open(`/cp-manager/data-merge/detailsView?ruleNo=${record?.mergeDataNo}`)
              }}>
              查看
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['nse_merge_data:edit', 'B00000026']} key="copy">
            <Space>
              <LinkButton
                key="copy"
                onClick={() => {
                  window.open(
                    `/cp-manager/data-merge/details?ruleNo=${record.mergeDataNo}&type=copy`
                  )
                }}>
                复制
              </LinkButton>
            </Space>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000074']} key="shopping">
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'NSE_MERGE_DATA'}
              reload={reload}
              ruleNo={record?.mergeDataNo}
            />
          </AuthWrapper>,
        ]
      },
    },
  ]
  /**
   * 删除
   * @param {*} selectedRowKeys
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
        ruleCartType: 'NSE_MERGE_DATA',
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
          message.success(res?.body || '操作成功')
          reload()
          setSelectedRowKeys([])
        } else if (res.code === '1') {
          message.warning(res?.body)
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
        rowKey="mergeDataNo"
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
              disabled={!isCanOption(roles, ['nse_merge_data:edit', 'B00000026'])}
              key="submit2"
              type="primary"
              onClick={() => {
                window.open('/cp-manager/data-merge/details?type=add')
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
          x: 1600,
        }}
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['nse_merge_data:edit', 'B00000026']}>
            <Space>
              <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                批量申请上线
              </Button>
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                批量申请下线
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle2" auth={['nse_merge_data:delete', 'B00000027']}>
            <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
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
