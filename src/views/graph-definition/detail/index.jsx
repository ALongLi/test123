import { Button, Card, Col, Form, message, Row, Space, Input, Table, Checkbox, Tooltip } from 'antd'
import React, { useRef, useState, useEffect } from 'react'

import ProForm, { ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit } from '@ant-design/pro-form'
import { EditableProTable } from '@ant-design/pro-table'
import ProTable from '@ant-design/pro-table'

import { saveConfig, getConfigById,getConfigHistoryById,getGraphServiceEnum, historyList } from '@/services/graph-config'
import { withNavigation } from '@/components/BasePage'
import { v4 as uuidv4 } from 'uuid'
import debounce from 'lodash/debounce'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { checkQualified } from '@/utils/common'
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
  
  // 判断配置是否已发布上线
  const isPublished = !!(details?.configId?.spaceName)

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

  // 图类型枚举
  const [graphTypeOptions, setGraphTypeOptions] = useState([])

  // 监听表单中 graphType 字段的实时值，驱动条件渲染
  const currentGraphType = Form.useWatch('graphType', form)

  // 是否为 model 类型
  const isModelType = currentGraphType === 'model'

  useEffect(() => {
    getGraphServiceEnum().then((res) => {
      if (res.code === '0' && Array.isArray(res.body)) {
        // 接口返回 {key, value}，转成 ProFormSelect 需要的 {value, label} 格式
        // value 存 key（如 'model'），label 显示 value（如 '图分析服务'）
        setGraphTypeOptions(res.body.map((item) => ({ value: item.key, label: item.value })))
      }
    })
  }, [])

  // 有效期类型枚举
  const validTypeEnum = {
    NEVER: '永久有效',
    CUSTOMIZE: '自定义有效期',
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
        
        // 优先取 onlineSnapshot，当 onlineSnapshot 为 null 或空时才取 draftSnapshot
        // 如果是历史版本，数据结构可能在 snapshot 字段中
        const snapshot = detail.onlineSnapshot || detail.snapshot || detail.draftSnapshot || {}
        
        // 处理配置信息数据
        // 页面内统一使用 boolean
        const configData =
          snapshot.vertices?.map((item) => ({
            ...item,
            id: uuidv4(),
            isVertex: item?.type === 'GROUP',
            isOriginal: true, // 标记为原始数据
          })) || []
        
        // 将 isVertex 为 true 的数据放在第一行展示
        const sortedConfigData = [
          ...configData.filter(item => item.isVertex === true),
          ...configData.filter(item => item.isVertex !== true)
        ]
        
        setDataSource(sortedConfigData)
        // 同步 editableForm,使用排序后的数据保证编辑态展示一致
        editableForm.setFieldsValue(
          sortedConfigData.reduce((acc, item) => {
            acc[item.id] = item
            return acc
          }, {})
        )
        
        // 处理样本信息数据
        const sampleData = snapshot.labels?.map((item) => ({ 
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
        setIsShowValidDay(snapshot.evictionPolicy === 'CUSTOMIZE')

        setDetails(detail)
        form.setFieldsValue({
          configId: detail.configId?.configId || '',
          desc: detail.desc || '',
          remark: detail.remark || '',
          graphType: detail.graphType || '',
          evictionPolicy: snapshot.evictionPolicy || '',
          ttlDay: snapshot.ttlDay || 0,
          vertices: sortedConfigData,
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
          rules: [
            { required: true, message: '请输入介质名称' },
            { validator: checkQualified }
          ],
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
        // 如果配置已发布上线，新增的介质不可置为顶点
        const isDisabled = isPublished && !record?.isOriginal
        
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Checkbox
              checked={!!record?.isVertex}
              disabled={isDisabled}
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
            <Tooltip title={isDisabled ? "已发布配置的新增介质不可置为顶点" : "仅有一个点可以置为顶点"}>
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

        // 如果配置已发布上线，原始数据不可编辑
        if (isPublished && record?.isOriginal) {
          return null
        }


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

  // model 类型介质配置列（无顶点列）
  const modelColumns = [
    {
      title: '介质名称',
      dataIndex: 'name',
      width: 150,
      formItemProps: () => ({
        rules: [
          { required: true, message: '请输入介质名称' },
          { validator: checkQualified },
        ],
      }),
    },
    {
      title: '介质描述',
      dataIndex: 'desc',
      width: 200,
      formItemProps: () => ({
        rules: [{ required: false }],
      }),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      render: (text, record, _, action) => {
        const isEditing = editableKeys.includes(record.id)
        if (isEditing) return null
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
      dataIndex: 'clusterName',
      width: '40%',
    },
    {
      title: '团id描述',
      dataIndex: 'clusterDesc',
      width: '60%',
      render: (text) => (
        <Input
          value={text}
          placeholder="请输入团id描述"
          onChange={(e) => {
            const newValue = e.target.value
            setClusterData({
              ...clusterData,
              clusterDesc: newValue
            })
            form.setFieldsValue({
              cluster: {
                ...clusterData,
                clusterDesc: newValue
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
          rules: [
            { required: false },
            { validator: checkQualified }
          ],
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



  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    await editableForm.validateFields()

    if (dataSource.length === 0) {
      message.error('请至少添加一条配置信息')
      return
    }

    let sortedVertices

    if (isModelType) {
      // model 类型：无顶点概念，所有介质统一为 ELEMENT
      sortedVertices = (dataSource || []).map((item) => ({
        id: uuidv4(),
        name: item.name,
        type: 'ELEMENT',
        desc: item.desc || '',
      }))
    } else {
      await sampleForm.validateFields()

      // 校验必须有一条介质数据勾选设置为顶点
      const hasVertex = dataSource.some((item) => item.isVertex === true)
      if (!hasVertex) {
        message.error('请至少勾选一条介质数据设置为顶点')
        return
      }

      // 将 type = 'GROUP' 的顶点数据放在数组第一项
      const verticesData = (dataSource || []).map((item) => ({
        id: uuidv4(),
        name: item.name,
        type: item.isVertex ? 'GROUP' : 'ELEMENT',
        desc: item.desc || '',
      }))
      sortedVertices = [
        ...verticesData.filter(item => item.type === 'GROUP'),
        ...verticesData.filter(item => item.type !== 'GROUP'),
      ]
    }

    const draftSnapshot = {
      vertices: sortedVertices,
      status: true,
    }

    if (!isModelType) {
      draftSnapshot.labels = (sampleDataSource || []).map((item) => ({
        id: uuidv4(),
        name: item.name || '',
        desc: item.desc || '',
      }))
      draftSnapshot.evictionPolicy = values.evictionPolicy || ''
      if (values.evictionPolicy === 'CUSTOMIZE') {
        draftSnapshot.ttlDay = values.ttlDay || 0
      }
    }

    const params = {
      version: type === 'edit' ? (details?.onlineId?.version || version || 0) : 0,
      configId: {
        configId: values.configId,
      },
      graphType: values.graphType || '',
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
              <ProFormSelect
                name="graphType"
                label="图类型"
                placeholder="请选择图类型"
                options={graphTypeOptions}
                rules={[{ required: true, message: '请选择图类型' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="configId"
                label="图配置名称"
                placeholder="请输入图配置名称"
                rules={[
                  { required: true, message: '请输入图配置名称' },
                  { validator: checkQualified }
                ]}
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
                  columns={isModelType ? modelColumns : columns}
                  value={dataSource}
                  onChange={setDataSource}
                  recordCreatorProps={
                    isModelType && dataSource.length >= 1
                      ? false
                      : {
                          position: 'bottom',
                          newRecordType: 'dataSource',
                          record: () => ({ id: uuidv4(), isVertex: false, isOriginal: false }),
                          creatorButtonText: '添加一行配置',
                        }
                  }
                  editable={{
                    type: 'multiple',
                    editableKeys,
                    form: editableForm,
                    onChange: setEditableRowKeys,
                    onCancel: handleCancel,
                    onValuesChange: (record, recordList) => {
                      if (!isModelType && record && Object.prototype.hasOwnProperty.call(record, 'isVertex')) {
                        const normalizedList = normalizeVertexSelection(
                          recordList,
                          record?.id,
                          !!record?.isVertex
                        )
                        syncVerticesToForms(normalizedList)
                        return
                      }
                      syncVerticesToForms(recordList)
                    },
                    actionRender: (row) => {
                      if (!isModelType && isPublished && row?.isOriginal) {
                        return []
                      }
                      return [
                        <a
                          key="delete"
                          onClick={() => {
                            const filterData = dataSource.filter((item) => item.id !== row.id)
                            syncVerticesToForms(filterData)
                            setEditableRowKeys(editableKeys.filter((key) => key !== row.id))
                          }}>
                          删除
                        </a>,
                      ]
                    },
                  }}
                />
              </FormItem>
            </Col>

            {!isModelType && (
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
            )}
          </Row>
        </Card>

        {!isModelType && <Card title="样本信息">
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
        </Card>}
        {!isModelType && <Card title="有效期设置">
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
              </>
            )}
          </Row>
        </Card>}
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

    </div>
  )
}

export default withNavigation(Detail)
