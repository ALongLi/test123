/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import AuthWrapper from '@/components/AuthWrapper'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { DownDetails } from '@/services/common'
import {
  batchAddRelease,
  getAttributeCategoryEnumTree,
  getAllCategories,
} from '@/services/cp-manager'
import {
  // batchAddRelease,
  applyEnable,
  batchImportScene,
  batchRemoveScene,
  confirmDisable,
  deleteById,
  exportExcel,
  queryPageListNew,
} from '@/services/cp-manager/attrbute-script'
import { convertCategoriesToTreeData } from '@/views/cp-manager/Attrbute/TableListNew'
import { batchSaveAndAddToCart, getFuzzyCompletionRulesByEpNo } from '@/services/rule-completion'
import { getEnumList, getEnumMap, getNewEnumMap } from '@/utils'
import { runtimeStatus } from '@/utils/enum'
import { isCanOption } from '@/utils/member'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import ScenesAdd from '@/views/FeatureManage/Feature/Modal/ScenesAdd'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import { Alert, Button, Form, Input, message, Modal, Space, Table, Tag, Typography } from 'antd'
import { debounce, uniqBy } from 'lodash-es'
import { useCallback, useRef, useState, useEffect } from 'react'
import { connect } from 'react-redux'
// import { Link } from 'react-router-dom'
import Import from '../Components/ModalImportAttrbute'
import { getAllScenesInCp } from '@/services/circuit-break'
// import './index.scss'
// const LINK_URL =
//   'https://pages.c-ctrip.com/creditcard/risk/template/standardAttribute.xlsx'
const LINK_URL = '/static/standardAttribute.xlsx'
function TableList(props) {
  const {
    roles,
    attributeCategorySelect,
    eventPointSelect,
    eventPointRead,
    eventPointWrite,
    attributeDataTypeSelect,
    isNew,
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [completionRules, setCompletionRules] = useState([])

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRows, setSelectedRows] = useState([])
  const [selectedRowEpNo, setSelectedRowEpNo] = useState([])
  const [importVisible, setImportVisible] = useState(false)
  const [tipTable, setTipsTable] = useState([])
  const [isTipTable, setIsTipTable] = useState(false)
  const attributeCategoryEnum = getEnumMap(attributeCategorySelect)
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)

  const [scenarioEnum, setScenarioEnum] = useState([]) //场景枚举

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [bloodCheck, setBloodCheck] = useState([])
  const [exportPar, setExportPar] = useState({})
  // 批量上下线 --end

  //批量添加场景
  const [scenesAddVisible, setScenesAddVisible] = useState(false)
  console.log('eventPointSelectMap--', eventPointSelectMap, eventPointSelect)
  const [attributeCategoryEnumTree, setAttributeCategoryEnumTree] = useState([])
  useEffect(() => {
    const fetchAttributeCategoryEnumTree = async () => {
      const res = await getAttributeCategoryEnumTree()
      const res2 = await getAllCategories()
      if (res.code === '0' && res2.code === '0') {
        const treeData = convertCategoriesToTreeData(res.body, res2.body) // 传入枚举数据
        console.log('🚀 ~ fetchAttributeCategoryEnumTree ~ treeData:', treeData)
        setAttributeCategoryEnumTree(treeData)
      }
    }
    fetchAttributeCategoryEnumTree()
  }, [])

  const handleEpChange = async (value) => {
    // formRef?.current?.resetFields()

    // formRef?.current?.setFieldsValue({
    //   epNos: value,
    // })

    formRef?.current?.setFieldValue('scene', undefined)

    //获取决策分结果
    if (value) {
      //获取场景枚举
      const { code: sceneCode, body: sceneBody } = await getAllScenesInCp({ epNo: value })
      sceneCode == '0' ? setScenarioEnum(getEnumList(sceneBody, 'key')) : null
    } else {
      // setShowSceneCol(false)
    }
  }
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
          onChange: handleEpChange,
        }
      },
      render: (_, record) => {
        return (
          <p>
            {eventPointSelectMap?.[record?.epNo]?.text}
            {record?.temporaryTag && (
              <Tag color="purple" style={{ marginLeft: '4px' }}>
                暂存
              </Tag>
            )}
          </p>
        )
      },
      width: 200,
    },
    {
      title: '属性名称',
      dataIndex: 'attributeCode',
      //  ellipsis: true,
    },
    {
      title: '属性描述',
      dataIndex: 'attributeName',
      //  ellipsis: true,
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
      title: '属性分类',
      dataIndex: 'multiLevelCategory',
      valueType: 'treeSelect',
      hideInSearch: !isNew,
      hideInTable: !isNew,

      fieldProps: {
        treeData: attributeCategoryEnumTree,
        treeNodeFilterProp: 'title',
        treeDefaultExpandAll: true,
        showSearch: true,
        allowClear: true,
        fieldNames: {
          label: 'title',
          value: 'value',
          children: 'children',
        },
      },
    },
    {
      title: '属性分类',
      dataIndex: 'attributeCategory',
      valueType: 'select',
      hideInSearch: isNew,
      hideInTable: isNew,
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
      //ellipsis: true,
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
      title: '场景',
      dataIndex: 'scene',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        options: scenarioEnum,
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
        let arr = [
          <AuthWrapper auth={['standard_attribute:view', 'B00000019']} key="view">
            <LinkButton
              key="view"
              onClick={() => {
                window.open(`/cp-manager/attrbute-script/detailsView?ruleNo=${record?.code}`)
              }}>
              查看
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['standard_attribute:edit', 'B00000020']} key="copy">
            <Space>
              <LinkButton
                key="copy"
                onClick={() => {
                  window.open(
                    `/cp-manager/attrbute-script/details?ruleNo=${record?.code}&type=copy`
                  )
                }}>
                复制
              </LinkButton>
            </Space>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000074']} key="edit">
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'STANDARD_ATTRIBUTE'}
              reload={reload}
              ruleNo={record?.code}
            />
          </AuthWrapper>,
        ]
        return arr
      },
    },
  ]

  //根据cp点切换场景
  // async function fetchSelect(value) {
  //   form.setFieldValue('scenes', undefined)
  //   setSelectedScene([])
  //   const res = await getAllScenesInCp({ epNo: value })
  //   const { body = [] } = res
  //   const newBody = [{ key: 'all', value: '全部场景' }, ...body]
  //   if (res.code == '0') {
  //     let newObj = {}
  //     newBody.forEach((item) => {
  //       newObj[item?.key] = { text: item?.value }
  //     })
  //     setSceneCodeEnum(newObj)
  //   }
  // }
  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'STANDARD_ATTRIBUTE',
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
      message.error('血缘检查失败', msg)
    }
  }

  const onSelectChange = (selectedRowKeys, selectedRows) => {
    setSelectedRowEpNo(uniqBy(selectedRows, 'epNo').map((item) => item.epNo))
    setSelectedRows(selectedRows)
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef?.current?.reload()
  }, [])

  // const exportAll = async () =>{
  //   console.log("导出全部--",exportPar)
  //   await exportExcel(exportPar)
  // }

  const handleAddScenes = async () => {
    setScenesAddVisible(true)
  }

  const handleTipsModal = () => {
    setIsTipTable(false)
  }
  /**
   * 场景批量操作提交：批量添加场景/场景一键移除
   */
  const onSubmit = async (values) => {
    const { operationType, ...rest } = values || {}
    let res
    if (operationType === 'remove') {
      const params = { epNo: rest?.epNo, scene: rest?.scene }
      res = await batchRemoveScene(params)
    } else {
      res = await batchImportScene(rest)
    }
    const { code, body } = res || {}
    const { success = false, tableResults = [] } = body || {}
    if (code === '0') {
      if (success === true) {
        reload()
        setScenesAddVisible(false)
        message.success(operationType === 'remove' ? '场景一键移除成功' : '批量添加场景成功')
      } else {
        setScenesAddVisible(false)
        setTipsTable(tableResults)
        setIsTipTable(true)
      }
    } else {
      reload()
    }
  }

  const handleSearch = debounce(async (value) => {
    if (!value) setCompletionRules([])
    const { body } = await getFuzzyCompletionRulesByEpNo(value, selectedRowEpNo[0])
    setCompletionRules(body)
  }, 500)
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
          const processCategoryCode = (path) => {
            if (!path) return null
            const levels = path.split('/').filter(Boolean)
            return {
              firstLevel: levels[0] || undefined,
              secondLevel: levels[1] || undefined,
              thirdLevel: levels[2] || undefined,
            }
          }
          const relParams = {
            ...params,
            pageNo: params.current,
            epNos: params?.epNos ? [params.epNos] : [],
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
            // multiLevelCategory: processCategoryCode(params?.multiLevelCategory),
          }

          if (isNew) {
            relParams.multiLevelCategory = processCategoryCode(params?.multiLevelCategory)
          }
          delete relParams.current
          setExportPar(relParams)
          return queryPageListNew(relParams)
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
              disabled={!isCanOption(roles, ['standard_attribute:edit', 'B00000020'])}
              onClick={() => {
                window.open(`/cp-manager/attrbute-script/details?type=add`)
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
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['B00000268']}>
            <ModalForm
              title="属性批量补齐"
              layout="horizontal"
              trigger={
                // <Tooltip
                //   placement="bottom"
                //   title="同一CP点下的属性，才能批量补齐"
                //   onClick={(e) => {
                //     //
                //     e.stopPropagation()
                //   }}>
                <Button
                  key="btnMakeupFeature"
                  id="btnMakeupFeature"
                  title="同一CP点下的属性，才能批量补齐"
                  disabled={selectedRowKeys.length === 0 || selectedRowEpNo.length != 1}>
                  属性批量补齐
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
                  skipCheckRiskDomain: true,
                  rules: selectedRows.map(({ attributeCode }) => ({
                    ruleNo: attributeCode,
                    type: 'attribute',
                  })),
                })
                if (code == 1) {
                  // message.warning(msg)

                  Modal.info({
                    title: msg,
                    // okText: '',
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
                                    href={`/strategy-manage/completion/rule/detailsView?ruleNo=${record.ruleNo}`}
                                    to={`/strategy-manage/completion/rule/detailsView?ruleNo=${record.ruleNo}`}
                                    target="_blank"
                                    rel="noreferrer">
                                    {record.ruleNo}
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
                }
                if (code == '-4') {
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
                }
                if (code === '0') {
                  message.success('操作成功')
                  return true
                }
              }}>
              <Alert
                message="确认批量添加属性补齐至待发布清单？"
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
                // valueEnum={scenes.scenesListEnum}
                allowClear={false}
                label="补齐规则编号"
                mode="multiple"
                fieldProps={{
                  showSearch: true,
                  onSearch: handleSearch,
                  options: completionRules,
                  // optionItemRender(item) {
                  //   return item.label + ' - ' + item.value;
                  // },
                  fieldNames: { label: 'ruleNo', value: 'ruleNo' },
                }}
                multiple
                rules={[{ required: true, message: '不能为空' }]}
              />
            </ModalForm>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['standard_attribute:delete', 'B00000021']}>
            <Space>
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle2" auth={['standard_attribute:edit', 'B00000020']}>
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

              <Button type="primary" onClick={handleAddScenes}>
                场景批量操作
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle4" auth={['B00000019']}>
            <Button
              type="primary"
              key="export"
              onClick={() => {
                exportExcel(exportPar)
              }}>
              导出全部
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
        ]}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
          showSizeChanger: true,
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
      {/* 导入属性 */}
      <Import
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        eventPointSelect={eventPointWrite?.writeList}
        reload={reload}
        params={{
          url: `standardAttribute/batchImport`,
          linkUrl: LINK_URL,
          linkTitle: '标准属性模板',
        }}
      />
      {/* 批量申请上线/下线 */}
      <Apply
        batchVisible={batchVisible}
        bloodTest={true}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
        bloodCheck={bloodCheck}
      />
      <ScenesAdd
        scenesAddVisible={scenesAddVisible}
        setScenesAddVisible={setScenesAddVisible}
        eventPointSelect={eventPointWrite?.writeList}
        onSubmit={onSubmit}
        onCancel={() => {
          setScenesAddVisible(false)
        }}
      />
      <Modal
        title="场景批量操作结果"
        open={isTipTable}
        onCancel={handleTipsModal}
        footer={null}
        width={1200}>
        <div
          style={{
            maxHeight: '60vh',
            overflow: 'auto',
            padding: '10px',
          }}>
          {tipTable?.map((table, index) => (
            <div key={index}>
              <h3>{table.tableName}</h3>
              <Table
                dataSource={table.rows}
                columns={table.columnNames.map((columnName, columnIndex) => ({
                  title: columnName,
                  dataIndex: `column-${columnIndex}`,
                  key: `column-${columnIndex}`,
                  render: (_, record) => {
                    console.log('record--', record)
                    return record[columnIndex]
                  },
                }))}
                pagination={false}
              />
            </div>
          ))}
        </div>
      </Modal>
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
