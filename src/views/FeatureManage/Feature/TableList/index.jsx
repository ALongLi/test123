import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Alert, Button, Form, Input, message, Modal, Table, Tag, TreeSelect, Typography } from 'antd'
import {
  getFeatureList,
  deleteFeature,
  share,
  batchUpdatDomain,
  batchAddRelease,
  applyEnable,
} from '@/services/feature-manage'
import { isCanOption } from '@/utils/member'
import Import from '../Modal/Import'
// import BloodLine from '../Modal/BloodLine'
import { connect, useSelector } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'
import Apply from '@/components/Apply'
import TransDomain from '@/components/TranserDomain'
import './index.scss'
import { runtimeStatus } from '@/utils/enum'
import { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { debounce } from 'lodash-es'
import { batchSaveAndAddToCart, getFuzzyCompletionRules } from '@/services/rule-completion'
import { Link } from 'react-router-dom'
import { DownDetails } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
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
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [scenes, setScenes] = useState({})

  const [completionRules, setCompletionRules] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [importVisible, setImportVisible] = useState(false)
  // const [bloodVisible, setBloodVisible] = useState(false)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [transerDomainOpen, setTranserOpen] = useState(false)
  // 批量上下线 --end
  // const treeDataEnumMap = getEnumMap(treeData)
  const initColumns = [
    {
      title: '特征名称',
      dataIndex: 'fname',
      width: 200,
      render: (_, record) => {
        return (
          <>
            {record?.temporaryTag && <Tag color="purple" style={{ marginRight: '4px' }}>暂存</Tag>}
            <span>
              {record?.fname}
            </span>
          </>
        )
      },
    },
    {
      title: '特征描述',
      dataIndex: 'desc',
      width: 150,
    },
    {
      title: '特征类型',
      dataIndex: 'dataType',
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '特征分类',
      dataIndex: 'fcno',
      hideInTable: true,
      // valueType: 'treeSelect',
      // fieldProps: () => {
      //   return {
      //     allowClear: true,
      //     showSearch: true,
      //     treeData,
      //   }
      // },
      renderFormItem: (_, { defaultRender, type }) => {
        if (type !== 'form') {
          return (
            <TreeSelect
              showSearch
              treeNodeFilterProp="title"
              notFoundContent={null}
              treeData={treeData}
              allowClear></TreeSelect>
          )
        }
        return defaultRender(_)
      },
    },
    {
      title: '特征分类',
      dataIndex: 'categoryPath',
      hideInSearch: true,
      width: 150,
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
      title: '特征风险域',
      dataIndex: 'riskDomain',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '是否共享',
      dataIndex: 'shared',
      hideInSearch: true,
      valueEnum: {
        true: {
          text: '是',
        },
        false: {
          text: '否',
        },
      },
    },
    {
      title: '脚本内容',
      dataIndex: 'scriptBody',
      hideInTable: true,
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
      title: '展示其他域共享特征',
      dataIndex: 'isDisplayShared',
      hideInTable: true,
      initialValue: 'true',
      valueEnum: {
        true: {
          text: '是',
        },
        false: {
          text: '否',
        },
      },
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
        if (isCanOption(roles, ['nse_feature:view', 'B00000032'])) {
          arr.push(
            <a
              key="view"
              href={`/feature-manage/feature/detailsView?ruleNo=${record.fname}`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_feature:edit', 'B00000031']) && record.currentDomain) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                id="btnFeatureCopy"
                onClick={() => {
                  window.open(`/feature-manage/feature/details?type=copy&ruleNo=${record.fname}`)
                }}>
                复制
              </LinkButton>,
            ]
          )
        }
        if (isCanOption(roles, ['B00000074']) && record.currentDomain) {
          arr.push(
            ...[
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'FEATURE'}
                reload={reload}
                ruleNo={record?.fname}
              />,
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
        ruleCartType: 'FEATURE',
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
      fnames: selectedRowKeys,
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
          fnames: selectedRowKeys,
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
  /**
   * 共享
   */
  const handleShare = useCallback(
    (type) => {
      Modal.confirm({
        title: type == 'unshare' ? '确认不共享特征吗?' : '确认共享特征吗？',
        icon: <ExclamationCircleOutlined />,
        content: '',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          let res = await share({
            fnames: selectedRowKeys,
            share: type == 'share' ? true : false,
          })

          Modal.warning({
            title: '操作结果',
            content: <div>{res?.message}</div>,
            onOk: () => {
              if (res.code == '0') {
                reload()
                setSelectedRowKeys([])
              }
            },
          })
        },
      })
    },
    [selectedRowKeys]
  )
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
  //迁移风险域
  const ruleTranfser = () => {
    setTranserOpen(true)
  }
  const transDomainHandle = async (param) => {
    const { targetDomain, share } = param
    const result = await batchUpdatDomain({
      fnames: selectedRowKeys,
      share,
      targetRiskDomain: targetDomain,
    })
    Modal.warning({
      title: '迁移结果',
      content: <div className="whitespace-break-spaces break-all">{result.message}</div>,
      onOk: () => {
        if (result.code == '0') {
          reload()
          setSelectedRowKeys([])
          setTranserOpen(false)
        }
      },
    })
  }

  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    let scenesListEnum = {}
    let defaultValue = []
    if (res.code === '0') {
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
      // setScenesList({
      //   scenesListEnum,
      //   defaultValue,
      // })
    }
    return {
      scenesListEnum,
      defaultValue,
    }
  }
  const handleSearch = debounce(async (value) => {
    if (!value) setCompletionRules([])
    const { code, body } = await getFuzzyCompletionRules(value)
    // body.map((item) => ({ label: item.ruleNo + ' - ' + item.desc, value: item.ruleNo }))

    setCompletionRules(
      body.map((item) => ({ label: item.ruleNo + ' - ' + item.desc, value: item.ruleNo }))
    )
  }, 500)

  useAsyncEffect(async () => {
    const { code, body } = await getFuzzyCompletionRules('')
    setCompletionRules(
      body.map((item) => ({ label: item.ruleNo + ' - ' + item.desc, value: item.ruleNo }))
    )
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="fname"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            // orderByUpdateAt: sorter?.updateAt,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          // setUrlState(params)
          return getFeatureList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '140',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="create"
              type="primary"
              id="btnFeatureAdd"
              disabled={!isCanOption(roles, ['nse_feature:edit', 'B00000031'])}
              onClick={() => {
                window.open(`/feature-manage/feature/details?type=add`)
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
          getCheckboxProps: (record) => ({
            disabled: !record.currentDomain,
          }),
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['feature_makeup:edit', 'B00000268'])) {
            arr.push(
              <ModalForm
                title="特征批量补齐"
                layout="horizontal"
                trigger={
                  <Button
                    key="btnMakeupFeature"
                    id="btnMakeupFeature"
                    disabled={selectedRowKeys.length === 0}>
                    特征批量补齐
                  </Button>
                }
                // form={form}
                autoFocusFirstInput
                modalProps={{
                  destroyOnHidden: true,
                  destroyOnClose: true,
                  onCancel: () => console.log('run'),
                }}
                submitTimeout={2000}
                onFinish={async (values) => {
                  // selectedRowKeys
                  const {
                    code,
                    body,
                    message: msg,
                  } = await batchSaveAndAddToCart({
                    ...values,
                    rules: selectedRowKeys.map((ruleNo) => ({
                      ruleNo,
                      type: 'feature',
                    })),
                  })
                  if (code == 1) {
                    // message.warning(msg)
                    Modal.info({
                      title: msg,
                      // okText: '',
                      // getContainer: document.getElementById('content'),
                      width: 800,
                      content: (
                        <>
                          <Table
                            dataSource={body}
                            columns={[
                              {
                                title: '规则编号',
                                dataIndex: 'ruleNo',
                                key: 'ruleNo',
                                render: (text, record) => {
                                  return (
                                    <a
                                      key="detail"
                                      id="detail"
                                      // goto={goto}
                                      href={`/strategy-manage/completion/rule/detailsView?ruleNo=${record.ruleNo}`}
                                      target="_blank"
                                      rel="noreferrer">
                                      {text}
                                    </a>
                                  )
                                },
                              },
                              {
                                title: '错误描述',
                                dataIndex: 'desc',
                              },
                            ]}
                            style={{ width: '700px' }}
                            scroll={{ y: 300 }}
                          />
                        </>
                      ),
                    })

                    // Modal.info({
                    //   title: msg,
                    //   width: 800,

                    //   content: (
                    //     <div>
                    //       <Table
                    //         dataSource={body}
                    //         columns={[
                    //           {
                    //             title: '规则编号',
                    //             dataIndex: 'ruleNo',
                    //             key: 'ruleNo',
                    //             render: (text, record) => {
                    //               return (
                    //                 <LinkButton
                    //                   key="detail"
                    //                   id="detail"
                    //                   goto={goto}
                    //                   href={`/strategy-manage/completion/rule/detailsView?ruleNo=${record.ruleNo}`}>
                    //                   {text}
                    //                 </LinkButton>
                    //               )
                    //             },
                    //           },
                    //           {
                    //             title: '错误描述',
                    //             dataIndex: 'desc',
                    //           },
                    //         ]}
                    //         style={{ width: '700px' }}
                    //         scroll={{ y: 300 }}
                    //       />
                    //     </div>
                    //   ),
                    //   onOk() {},
                    // })
                  } else if (code == '-4') {
                    Modal.info({
                      title: '补齐校验不通过',
                      content: (
                        <div>
                          <span>{`总条数:${body.totalCnt}，校验成功:${body.successCnt}`}</span>
                          <div>
                            查看错误信息:
                            <a
                              onClick={() => {
                                DownDetails({ fileId: body.fileId })
                              }}>
                              下载
                            </a>
                          </div>
                        </div>
                      ),
                    })
                  } else if (code === '0') {
                    message.success('操作成功')
                    return true
                  } else {
                    message.error(msg)
                  }
                }}>
                <Alert
                  message="确认批量添加特征补齐至待发布清单？"
                  type="warning"
                  showIcon
                  className="mb20"
                />

                <Form.Item label="执行平台">
                  <Input value="仿真平台" disabled />
                </Form.Item>
                {/* <Form.Item label="任务有效期" style={{ marginBottom: 8 }}>
                  <Input value="15天" disabled />
                </Form.Item>
                <Typography.Text
                  style={{ display: 'block', marginBottom: 20, color: '#ff4d4f' }}>
                  注：仿真补齐数据在事件查询板块的查询有效期为15天,过期后请至离线表进行数据获取。
                </Typography.Text> */}

                <ProFormSelect
                  name="ruleNos"
                  allowClear={false}
                  label="补齐规则编号"
                  mode="multiple"
                  fieldProps={{
                    showSearch: true,
                    onSearch: handleSearch,
                    options: completionRules,
                    // optionItemRender(item) {
                    //   return item.ruleNo + ' - ' + item.desc
                    // },
                    // fieldNames: { value: 'ruleNo' },
                  }}
                  multiple
                  rules={[{ required: true, message: '不能为空' }]}
                />
              </ModalForm>
            )
          }
          if (isCanOption(roles, ['nse_rename_task:view', 'B00000035'])) {
            arr.push(
              <Button
                key="show"
                id="btnRenameFeature"
                disabled={selectedRowKeys.length === 0}
                onClick={() => {
                  const ids =
                    selectedRowKeys instanceof Array
                      ? encodeURIComponent(selectedRowKeys.join(','))
                      : selectedRowKeys
                  goto(`/feature-manage/rename/details?ids=${ids}`)
                }}>
                特征批量替换
              </Button>
            )
          }
          if (isCanOption(roles, ['nse_feature:edit', 'B00000031'])) {
            arr.push(
              ...[
                <Button
                  key="show"
                  id="btnBatchOnline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button
                  key="out"
                  id="btnBatchOffline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOffline}>
                  批量申请下线
                </Button>,

                <Button
                  type="primary"
                  id="btnShare"
                  key="share"
                  onClick={() => handleShare('share')}
                  disabled={selectedRowKeys.length === 0}>
                  共享
                </Button>,
                <Button
                  type="primary"
                  id="btnShare"
                  key="share"
                  onClick={() => handleShare('unshare')}
                  disabled={selectedRowKeys.length === 0}>
                  取消共享
                </Button>,
                <Button
                  type="primary"
                  id="btnShare"
                  key="share"
                  onClick={ruleTranfser}
                  disabled={selectedRowKeys.length === 0}>
                  批量迁移风险域
                </Button>,
                <Button
                  type="primary"
                  key="import"
                  id="btnImport"
                  onClick={() => {
                    setImportVisible(true)
                  }}>
                  导入
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
            arr.push(
              ...[
                <Button
                  key="add"
                  id="btnBatchPublish"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_feature:delete', 'B00000033'])) {
            arr.push(
              <Button
                key="del"
                id="btnBatchDel"
                disabled={selectedRowKeys.length === 0}
                onClick={onDelete}>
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
      {/* 导入 */}
      <Import importVisible={importVisible} setImportVisible={setImportVisible} reload={reload} />
      {/* 批量申请上线/下线 */}
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
      <TransDomain
        isModalOpen={transerDomainOpen}
        handleCancel={() => setTranserOpen(false)}
        handleOk={(param) => transDomainHandle(param)}
        type="feature"
      />
      {/* <BloodLine fname={fname} bloodVisible={bloodVisible} setBloodVisible={setBloodVisible} /> */}
    </>
  )
}
function mapStateToProps(state) {
  const {
    featureList: { treeData },
  } = state.common
  return { treeData }
}
export default connect(mapStateToProps)(TableList)
