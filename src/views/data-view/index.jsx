import Apply from '@/components/Apply'
import AuthWrapper from '@/components/AuthWrapper'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { del, getViewList, opt, viewDvType } from '@/services/data-view'
import { batchAddRelease } from '@/services/feature-manage'
import { platform, platformEnum } from '@/utils'
import { getWorkDomain } from '@/utils/common'
import { runtimeStatus } from '@/utils/enum'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { useAsyncEffect } from 'ahooks'
import { Button, message, Modal } from 'antd'
import { useCallback, useRef, useState } from 'react'
function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const workDomain = getWorkDomain()

  // const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [dvTypeEnum, setDVTypeEnum] = useState({ map: {}, list: [] })

  const initColumns = [
    {
      title: '视图名称',
      dataIndex: 'dvName',
    },
    {
      title: '视图描述',
      dataIndex: 'dvDesc',
      hideInTable: true,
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
            <AuthWrapper auth={['nse_data_view:view', 'FP29180','B00000042']}>
              <a
                id="linkDetail"
                target="_blank"
                rel="noreferrer"
                key="edit"
                href={`/feature-manage/data-view/detailsView?ruleNo=${record.dvName}`}>
                查看
              </a>
            </AuthWrapper>
            {!record.isGlobal && (
              <>
                <AuthWrapper
                  auth={['nse_data_view:edit', 'FP29181','B00000043']}
                  workDomainAuth={workDomain == 'common' || platform == platformEnum.TENANT}>
                  <LinkButton
                    id="linkCopy"
                    key="copy"
                    href={`/feature-manage/data-view/details?type=copy&ruleNo=${record.dvName}`}
                    goto={goto}>
                    复制
                  </LinkButton>
                </AuthWrapper>
                <AuthWrapper auth={['nse_data_view:edit', 'FP29181','B00000043']}>
                  <CommonShoping
                    record={record}
                    key="shopping"
                    ruleCartType={'DATA_VIEW'}
                    reload={reload}
                    ruleNo={record?.dvName}
                  />
                </AuthWrapper>
              </>
            )}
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

  useAsyncEffect(async () => {
    const dvtype = await viewDvType()
    setDVTypeEnum(dvtype)
  }, [])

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
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'DATA_VIEW',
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
            if (isCanOption(roles, ['nse_data_view:edit', 'nse_data_view:view', 'FP29181'])) {
              if (workDomain == 'common' || platform == platformEnum.TENANT) {
                arr.push(
                  ...[
                    ...dom.reverse(),
                    <Button
                      id="btnAdd"
                      icon={<PlusOutlined />}
                      key="add"
                      type="primary"
                      disabled={!isCanOption(roles, ['nse_data_view:edit', 'FP29181'])}
                      onClick={() => {
                        goto(`/feature-manage/data-view/details?type=add`)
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
          getCheckboxProps: (record) => ({
            disabled: record.isGlobal,
          }),
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (
            isCanOption(roles, ['nse_data_view:edit', 'FP29181']) &&
            (workDomain == 'common' || platform == platformEnum.TENANT)
          ) {
            arr.push(
              ...[
                <Button
                  id="btnBatchOnline"
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button
                  id="btnBatchOffline"
                  key="out"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOffline}>
                  批量申请下线
                </Button>,
                <Button
                  id="btnBatchPublish"
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (
            isCanOption(roles, ['nse_data_view:delete', 'FP30601']) &&
            (workDomain == 'common' || platform == platformEnum.TENANT)
          ) {
            arr.push(
              <Button
                key="del"
                disabled={selectedRowKeys.length === 0}
                onClick={onDelete}
                id="btnBatchDel">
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
// function mapStateToProps(state) {
//   const {
//     featureList: { treeData },
//     userInfo,
//   } = state
//   return { treeData, userInfo }
// }
export default Index
