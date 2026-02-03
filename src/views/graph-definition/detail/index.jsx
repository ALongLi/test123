import { Button, Card, Col, Form, message, Row, Space, Input, Table, Checkbox, Tooltip } from 'antd'
import React, { useRef, useState, useEffect } from 'react'

import ProForm, { ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit } from '@ant-design/pro-form'
import { EditableProTable } from '@ant-design/pro-table'
import ProTable from '@ant-design/pro-table'

import { saveConfig, getConfigById,getConfigHistoryById, historyList } from '@/services/graph-config'
import { withNavigation } from '@/components/BasePage'
import { v4 as uuidv4 } from 'uuid'
import debounce from 'lodash/debounce'
import { QuestionCircleOutlined } from '@ant-design/icons'
import styles from './index.module.scss'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 10,
  },
}

const customLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 20,
  },
}

function Detail({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const [editableForm] = Form.useForm()
  const [sampleForm] = Form.useForm()

  const { type, graphServiceNo, version } = query
  const configId = graphServiceNo
  const [details, setDetails] = useState({})

  // 配置信息数据源
  const [dataSource, setDataSource] = useState([])
  const [editableKeys, setEditableRowKeys] = useState([])

  // 样本信息数据源
  const [sampleDataSource, setSampleDataSource] = useState([])
  const [sampleEditableKeys, setSampleEditableRowKeys] = useState([])

  // 团id数据源
  const [clusterData, setClusterData] = useState({
    clusterName: '溯源id',
    clusterDesc: 'cluster_id'
  })

  // 有效期设置相关状态
  const [isShowValidDay, setIsShowValidDay] = useState(false)
  const [isShowCode, setIsShowCode] = useState(false)
  const [checkCustomField, setCheckCustomField] = useState('')

  // 有效期类型枚举
  const validTypeEnum = {
    NEVER: '永久有效',
    CUSTOMIZE: '自定义有效期',
  }

  // 有效期计算字段枚举
  const validFieldEnum = {
    SYSTEM: '默认',
    CUSTOMIZE: '自定义',
  }

  // 初始化加载数据
  useEffect(() => {
    loadInitData()
  }, [graphServiceNo, version])

  const loadInitData = async () => {
    // 如果是编辑模式，加载详情
    if (configId && type === 'edit') {
      // 如果有 version 参数，调用历史版本接口，否则调用当前版本接口
      const res = version
        ? await getConfigHistoryById(configId, version)
        : await getConfigById(configId)
      
      if (res.code === '0') {
        const detail = res.body || {}
        // 如果是历史版本，数据结构可能在 snapshot 字段中
        const draftSnapshot = detail.snapshot || detail.draftSnapshot || {}
        
        // 处理配置信息数据
        // 页面内统一使用 boolean
        const configData =
          draftSnapshot.vertices?.map((item) => ({
            ...item,
            id: uuidv4(),
            isVertex: item?.type === 'GROUP',
          })) || []
        setDataSource(configData)
        // 同步 editableForm，保证编辑态展示一致
        editableForm.setFieldsValue(
          configData.reduce((acc, item) => {
            acc[item.id] = item
            return acc
          }, {})
        )
        
        // 处理样本信息数据
        const sampleData = draftSnapshot.labels?.map((item) => ({ 
          ...item, 
          // 使用原始id作为表格rowKey，如果没有则生成新的
          tableId: item.id || uuidv4()
        })) || []
        setSampleDataSource(sampleData)
        // 同步 sampleForm，保证编辑态展示一致
        sampleForm.setFieldsValue(
          sampleData.reduce((acc, item) => {
            acc[item.tableId] = item
            return acc
          }, {})
        )

        // 处理团id数据
        if (detail.cluster) {
          setClusterData({ 
            clusterName: '溯源id', 
            clusterDesc: detail.cluster.clusterDesc || 'cluster_id' 
          })
        }

        // 初始化有效期设置状态
        setIsShowValidDay(draftSnapshot.evictionPolicy === 'CUSTOMIZE')
        setIsShowCode(draftSnapshot.timeFieldType === 'CUSTOMIZE')
        setCheckCustomField(draftSnapshot.timeField || '')

        setDetails(detail)
        form.setFieldsValue({
          configId: detail.configId?.configId || '',
          desc: detail.desc || '',
          remark: detail.remark || '',
          evictionPolicy: draftSnapshot.evictionPolicy || '',
          ttlDay: draftSnapshot.ttlDay || 0,
          timeFieldType: draftSnapshot.timeFieldType || '',
          timeField: draftSnapshot.timeField || '',
          vertices: configData,
          labels: sampleData,
        })
      }
    }
  }

  const syncVerticesToForms = (nextList) => {
    setDataSource(nextList)

    // 同步更新 editableForm 中每一行的数据（EditableProTable 使用 rowKey 作为 form key）
    editableForm.setFieldsValue(
      nextList.reduce((acc, item) => {
        acc[item.id] = item
        return acc
      }, {})
    )

    // 同步更新外层 ProForm（用于提交）
    form.setFieldsValue({
      vertices: nextList,
    })
  }

  const normalizeVertexSelection = (list, currentId, checked) => {
    if (!Array.isArray(list)) return []
    if (!checked) {
      return list.map((item) => ({
        ...item,
        isVertex: item.id === currentId ? false : !!item.isVertex,
      }))
    }
    return list.map((item) => ({
      ...item,
      isVertex: item.id === currentId,
    }))
  }

  // 配置信息列的定义
  const columns = [
    
    {
      title: '介质名称',
      dataIndex: 'name',
      width: 150,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '请输入介质名称' }],
        }
      },
    },
    {
      title: '介质描述',
      dataIndex: 'desc',
      width: 200,
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
    },
    {
      title: (
        <span>
          是否置为顶点
          <Tooltip title="仅有一个点可以置为顶点">
            <QuestionCircleOutlined style={{ marginLeft: 6, color: '#8c8c8c' }} />
          </Tooltip>
        </span>
      ),
      dataIndex: 'isVertex',
      width: 150,
      formItemProps: () => {
        return {
          valuePropName: 'checked',
        }
      },
      renderFormItem: (_, { record }) => {
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Checkbox
              checked={!!record?.isVertex}
              onChange={(e) => {
                const checked = e.target.checked
                // 如果勾选，需要取消其他行的勾选,确保只有一行被选中
                const updatedDataSource = normalizeVertexSelection(
                  dataSource,
                  record?.id,
                  checked
                )
                syncVerticesToForms(updatedDataSource)
              }}
            />
            <Tooltip title="仅有一个点可以置为顶点">
              <QuestionCircleOutlined style={{ color: '#8c8c8c' }} />
            </Tooltip>
          </span>
        )
      },
      render: (_, record) => {
        return <Checkbox checked={!!record?.isVertex} disabled />
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      render: (text, record, _, action) => {
        // 判断当前行是否处于编辑状态
        const isEditing = editableKeys.includes(record.id)

        // 编辑态：操作列按钮交给 editable.actionRender 处理，这里不渲染，避免冲突
        if (isEditing) return null

        // 非编辑态：只显示“编辑”
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
        ]
      },
    },
  ]

  // 团id列的定义
  const clusterColumns = [
    {
      title: '团id名称',
      dataIndex: 'name',
      width: '40%',
    },
    {
      title: '团id描述',
      dataIndex: 'desc',
      width: '60%',
      render: (text) => (
        <Input
          value={text}
          placeholder="请输入团id描述"
          onChange={(e) => {
            const newValue = e.target.value
            setClusterData({
              ...clusterData,
              desc: newValue
            })
            form.setFieldsValue({
              cluster: {
                ...clusterData,
                desc: newValue
              }
            })
          }}
        />
      ),
    },
  ]

  // 样本信息列的定义
  const sampleColumns = [
    {
      title: '样本标签名称',
      dataIndex: 'name',
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
    },
    {
      title: '样本标签描述',
      dataIndex: 'desc',
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
    },
   
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      render: (text, record, _, action) => {
        // 判断当前行是否处于编辑状态
        const isEditing = sampleEditableKeys.includes(record.tableId)

        // 编辑态：操作列按钮交给 editable.actionRender 处理，这里不渲染，避免冲突
        if (isEditing) return null

        // 非编辑态：只显示“编辑”
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.tableId)
            }}>
            编辑
          </a>,
        ]
      },
    },
  ]

  const handleCancel = (key, row, originRow) => {
    const { id } = originRow
    if (!id || id === key) {
      setDataSource(dataSource.filter((item) => item.id !== key))
    }
  }

  const handleSampleCancel = (key, row, originRow) => {
    const { tableId } = originRow
    if (!tableId || tableId === key) {
      setSampleDataSource(sampleDataSource.filter((item) => item.tableId !== key))
    }
  }

  // 版本信息列的定义
  const versionColumns = [
    {
      title: '版本号',
      dataIndex: ['snapshotId', 'version'],
      render: (val) => val || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        RELEASE: { text: '已发布', status: 'Success' },
        DRAFT: { text: '草稿', status: 'Default' },
      },
    },
    {
      title: '变更描述',
      dataIndex: 'comment',
      ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createdByUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
    },
    {
      title: '操作',
      width: 150,
      key: 'option',
      valueType: 'option',
      render: (_, record) => {
        const version = record?.snapshotId?.version
        return [
          <a
            key="view"
            onClick={() => {
              goto(`/graph-config-service/definition/detailsView?type=view&graphServiceNo=${configId}&version=${version}`)
            }}>
            查看
          </a>,
        ]
      },
    },
  ]

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    await editableForm.validateFields()
    await sampleForm.validateFields()

    if (dataSource.length === 0) {
      message.error('请至少添加一条配置信息')
      return
    }

    // 构建 draftSnapshot 对象
    const draftSnapshot = {
      vertices: (dataSource || []).map((item) => ({
        id: uuidv4(),
        name: item.name,
        type: item.isVertex ? 'GROUP' : 'ELEMENT',
        desc: item.desc || '',
      })),
      labels: (sampleDataSource || []).map((item) => ({
        id: uuidv4(),
        name: item.name || '',
        desc: item.desc || '',
      })),
      status: true,
      evictionPolicy: values.evictionPolicy || '',
    }

    // 根据有效期类型决定是否添加相关字段
    if (values.evictionPolicy === 'CUSTOMIZE') {
      // 自定义有效期时，添加 ttlDay 和 timeFieldType
      draftSnapshot.ttlDay = values.ttlDay || 0
      draftSnapshot.timeFieldType = values.timeFieldType || ''
      
      // 只有当 timeFieldType 为 CUSTOMIZE 时才添加 timeField
      if (values.timeFieldType === 'CUSTOMIZE') {
        draftSnapshot.timeField = values.timeField || ''
      }
    }

    const params = {
      configId: {
        configId: values.configId,
      },
      draftSnapshot,
      desc: values.desc || '',
      remark: values.remark || '',
    }

    // 如果是编辑模式，添加id和changeDesc
    if (type === 'edit' && details?.id) {
      params.id = details.id
      params.changeDesc = values.changeDesc || ''
    }

    const { code } = await saveConfig(params)

    if (code === '0') {
      message.success('保存成功')
      goto('/graph-config-service/definition')
    }
  }

  return (
    <div className={styles.graphDetails}>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={debounce(submit, 500, { leading: true })}
        initialValues={{
          ...details,
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="configId"
                label="图配置名称"
                placeholder="请输入图配置名称"
                rules={[{ required: true, message: '请输入图配置名称' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="desc"
                label="图配置描述"
                placeholder="请输入图配置描述"
                rules={[{ required: true, message: '请输入图配置描述' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormTextArea
                label="备注"
                name="remark"
                placeholder="请输入备注"
                rows={4}
                maxLength={256}
              />
            </Col>
          </Row>
        </Card>

        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <FormItem
                label="介质配置"
                name="vertices"
                {...customLayout}
                wrapperCol={{
                  span: 20,
                }}>
                <EditableProTable
                  rowKey="id"
                  columns={columns}
                  value={dataSource}
                  onChange={setDataSource}
                  recordCreatorProps={{
                    position: 'bottom',
                    newRecordType: 'dataSource',
                    // 新增行：默认进入编辑态（EditableProTable 默认行为）
                    record: () => ({ id: uuidv4(), isVertex: false }),
                    creatorButtonText: '添加一行配置',
                  }}
                  editable={{
                    type: 'multiple',
                    editableKeys,
                    form: editableForm,
                    onChange: setEditableRowKeys,
                    onCancel: handleCancel,
                    onValuesChange: (record, recordList) => {
                      // 若本次修改的是 isVertex，则强制单选
                      if (record && Object.prototype.hasOwnProperty.call(record, 'isVertex')) {
                        const normalizedList = normalizeVertexSelection(
                          recordList,
                          record?.id,
                          !!record?.isVertex
                        )
                        syncVerticesToForms(normalizedList)
                        return
                      }
                      // 这里保持 boolean 类型，提交时统一转换
                      syncVerticesToForms(recordList)
                      
                      // 检查当前选中的自定义字段是否还存在于介质配置列表中
                      const isFieldPresent = recordList?.some(
                        (item) => item?.name === checkCustomField
                      )
                      // 如果字段不存在，清空timeField值
                      if (!isFieldPresent && checkCustomField) {
                        form.setFieldsValue({
                          timeField: '',
                        })
                        setCheckCustomField('')
                      }
                    },
                    actionRender: (row) => {
                      // 编辑态：只显示“删除”，不显示保存/取消
                      return [
                        <a
                          key="delete"
                          onClick={() => {
                            const filterData = dataSource.filter((item) => item.id !== row.id)
                            syncVerticesToForms(filterData)
                            setEditableRowKeys(editableKeys.filter((key) => key !== row.id))
                            
                            // 如果删除的介质名称正在被表定义字段使用，清空该字段
                            if (row?.name === checkCustomField) {
                              form.setFieldsValue({
                                timeField: '',
                              })
                              setCheckCustomField('')
                            }
                          }}>
                          删除
                        </a>,
                      ]
                    },
                  }}
                />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="团id"
                name="cluster"
                {...customLayout}
                wrapperCol={{
                  span: 20,
                }}>
                <Table
                  columns={clusterColumns}
                  dataSource={[clusterData]}
                  pagination={false}
                  rowKey="clusterName"
                />
              </FormItem>
            </Col>
            
          </Row>
        </Card>

        <Card title="样本信息">
          <Row>
            <Col span={24}>
              <FormItem
                label="样本配置"
                name="labels"
                {...customLayout}
                wrapperCol={{
                  span: 20,
                }}>
                <EditableProTable
                  rowKey="tableId"
                  columns={sampleColumns}
                  value={sampleDataSource}
                  onChange={setSampleDataSource}
                  recordCreatorProps={{
                    position: 'bottom',
                    newRecordType: 'dataSource',
                    // 新增行：默认进入编辑态（EditableProTable 默认行为）
                    record: () => ({ tableId: uuidv4() }),
                    creatorButtonText: '添加一行样本',
                  }}
                  editable={{
                    type: 'multiple',
                    editableKeys: sampleEditableKeys,
                    form: sampleForm,
                    onChange: setSampleEditableRowKeys,
                    onCancel: handleSampleCancel,
                    onValuesChange: (record, recordList) => {
                      setSampleDataSource(recordList)
                      form.setFieldsValue({
                        labels: recordList,
                      })
                    },
                    actionRender: (row) => {
                      // 编辑态：只显示“删除”，不显示保存/取消
                      return [
                        <a
                          key="delete"
                          onClick={() => {
                            const filterData = sampleDataSource.filter((item) => item.tableId !== row.tableId)
                            setSampleDataSource(filterData)
                            form.setFieldsValue({
                              labels: filterData,
                            })
                            setSampleEditableRowKeys(
                              sampleEditableKeys.filter((key) => key !== row.tableId)
                            )
                          }}>
                          删除
                        </a>,
                      ]
                    },
                  }}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="有效期设置">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="evictionPolicy"
                label="有效期类型"
                placeholder="请选择"
                valueEnum={validTypeEnum}
                fieldProps={{
                  onChange: (value) => {
                    setIsShowValidDay(value === 'CUSTOMIZE')
                  },
                }}
                rules={[{ required: true, message: '请选择有效期类型' }]}
              />
            </Col>
            {isShowValidDay && (
              <>
                <Col span={24}>
                  <ProFormDigit
                    name="ttlDay"
                    label="有效期（天数）"
                    placeholder="请输入天数"
                    min={0}
                    max={10000}
                    rules={[{ required: true, message: '请输入有效期天数' }]}
                  />
                </Col>
                <Col span={24}>
                  <ProFormSelect
                    name="timeFieldType"
                    label="有效期计算字段"
                    placeholder="请选择"
                    valueEnum={validFieldEnum}
                    fieldProps={{
                      onChange: (value) => {
                        setIsShowCode(value === 'CUSTOMIZE')
                      },
                    }}
                    rules={[{ required: true, message: '请选择有效期计算字段' }]}
                  />
                </Col>
                {isShowCode && (
                  <Col span={24}>
                    <ProFormSelect
                      name="timeField"
                      label="表定义字段"
                      placeholder="请选择"
                      fieldProps={{
                        options: dataSource,
                        fieldNames: { label: 'name', value: 'name' },
                        onChange: (value) => {
                          setCheckCustomField(value)
                        },
                      }}
                      rules={[{ required: true, message: '请选择表定义字段' }]}
                    />
                  </Col>
                )}
              </>
            )}
          </Row>
        </Card>
        {type === 'edit' && (
          <Card>
            <Row>
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述"
                  name="changeDesc"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            </Row>
          </Card>
        )}

        <div className={styles.graphDetails_footer}>
          <div className={styles.graphDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/graph-definition')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

      {type === 'edit' && configId && (
        <Card title="版本信息">
          <ProTable
            columns={versionColumns}
            request={async (params) => {
              const relParams = {
                configId: configId,
                pageNo: params.current,
                pageSize: params.pageSize,
              }
              const { body } = await historyList(relParams)
              return {
                data: body || [],
                success: true,
               
              }
            }}
            rowKey="id"
            pagination={{
              showQuickJumper: true,
              defaultPageSize: 10,
            }}
            search={false}
            dateFormatter="string"
            headerTitle=""
            toolBarRender={() => []}
          />
        </Card>
      )}
    </div>
  )
}

export default withNavigation(Detail)
