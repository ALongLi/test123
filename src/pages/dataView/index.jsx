import React, { useState, useRef, useEffect, useCallback } from 'react'
import { querystring } from '@ctrip/nfes/util'
import ProTable from 'csr!@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import { batchAddRelease } from '@/services/feature-manage'
import { getViewList, viewDvType, opt, del } from '@/services/data-view'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import { connect } from 'react-redux'
import Apply from '../FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import { getCookie } from '@ctrip/nfes/util'
import { getAuthDomainKey } from '@/utils'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import useUrlState from '@/hooks/useUrlState'
import { runtimeStatus } from '@/utils/enum'
function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [urlState, setUrlState] = useUrlState()
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [dvTypeEnum, setDVTypeEnum] = useState({ map: {}, list: [] })

  const initColumns = [
    {
      title: '视图名称',
      dataIndex: 'dvName',
      initialValue: urlState?.dvName,
    },
    {
      title: '视图描述',
      dataIndex: 'dvDesc',
      hideInTable: true,
      initialValue: urlState?.dvDesc,
    },
    {
      title: '视图描述',
      dataIndex: 'dvDes',
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '视图类型',
      dataIndex: 'dvType',
      valueType: 'select',
      valueEnum: dvTypeEnum.map,
      initialValue: urlState?.dvType,
    },
    {
      title: '返回类型',
      dataIndex: 'returnType',
      hideInSearch: true,
    },
    {
      title: '视图取值方式',
      dataIndex: 'dvValueWay',
      hideInSearch: true,
    },
    {
      title: '状态',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },

    {
      title: '创建人',
      dataIndex: 'createdPerson',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updatePerson',
      initialValue: urlState?.updatePerson,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '脚本内容',
      dataIndex: 'scriptContent',
      initialValue: urlState?.scriptContent,
      hideInTable: true,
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
          <>
            <AuthWrapper auth={['nse_data_view:view']}>
              <LinkButton
                key="edit"
                href={`/feature-manage/data-view/detailsView?ruleNo=${record.dvName}`}
                goto={goto}>
                查看
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['nse_data_view:edit']} workDomainAuth={workDomain == 'common'}>
              <LinkButton
                key="copy"
                href={`/feature-manage/data-view/details?type=copy&ruleNo=${record.dvName}`}
                goto={goto}>
                复制
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['nse_data_view:edit']}>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'DATA_VIEW'}
                reload={reload}
                ruleNo={record?.dvName}
              />
            </AuthWrapper>
          </>,
        ]
        // let arr = []
        // if (isCanOption(roles, ['nse_data_view:view'])) {
        //   arr.push(
        //     <a
        //       key="edit"
        //       onClick={() => {
        //         onView(record)
        //       }}>
        //       查看
        //     </a>
        //   )
        // }

        // if (isCanOption(roles, ['nse_data_view:edit'])) {
        //   arr.push(
        //     ...[
        //       <a
        //         key="copy"
        //         onClick={() => {
        //           goto(`/feature-manage/data-view/details?type=copy&ruleNo=${record.dvName}`)
        //         }}>
        //         复制
        //       </a>,
        //       <CommonShoping
        //         record={record}
        //         key="shopping"
        //         ruleCartType={'DATA_VIEW'}
        //         reload={reload}
        //         ruleNo={record?.dvName}
        //       />,
        //     ]
        //   )
        // }
        // return arr
      },
    },
  ]

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    goto(`/feature-manage/data-view/detailsView?ruleNo=${record.dvName}`)
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])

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
      onOk: async () => {
        let res = await del({
          dvName: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }

  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await opt({
      ...val,
      op: batchType === 'online' ? true : false,
      dvName: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      // message.success(res.body || `批量${ batchType === 'online'  ? '上线' : '下线'}成功`)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else {
      message.success(res.message || `批量${batchType === 'online' ? '上线' : '下线'}失败，请重试`)
    }
  }

  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  /**
   * 批量添加到待发布清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'DATA_VIEW',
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
          message.success(`批量添加到待发布清单成功${res.body}`)
          setSelectedRowKeys([])
          reload()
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
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="dvName"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          const { body } = await getViewList(relParams)
          // 因框架问题，回退后页面不刷新
          // setUrlState(params)
          // return getFeatureList(relParams)
          // tempData = body?.dtoList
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
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []
            if (isCanOption(roles, ['nse_data_view:edit', 'nse_data_view:view'])) {
              if (workDomain == 'common') {
                arr.push(
                  ...[
                    ...dom.reverse(),
                    <Button
                      icon={<PlusOutlined />}
                      key="submit"
                      type="primary"
                      disabled={!isCanOption(roles, ['nse_data_view:edit'])}
                      onClick={() => {
                        goto(`feature-manage/data-view/details?type=add`)
                      }}>
                      新建
                    </Button>,
                  ]
                )
              } else {
                return [...dom.reverse()]
              }
            }
            return arr
          },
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
          if (isCanOption(roles, ['nse_data_view:edit']) && workDomain == 'common') {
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
                  批量添加到待发布清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_data_view:delete']) && workDomain == 'common') {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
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
    userInfo,
  } = state
  return { treeData, userInfo }
}
export default connect(mapStateToProps)(Index)
