import { Button, Card, Col, Form, message, Row, Space, Input, Table } from 'antd'
import React, { useRef, useState, useEffect } from 'react'

import ProForm, { ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit } from '@ant-design/pro-form'
import { EditableProTable } from '@ant-design/pro-table'

import { saveConfig, getConfigById, getVertices } from '@/services/graph-config'
import { withNavigation } from '@/components/BasePage'
import { v4 as uuidv4 } from 'uuid'
import debounce from 'lodash/debounce'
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

  const { type, graphServiceNo } = query
  const configId = graphServiceNo
  const [details, setDetails] = useState({})
  const [verticesList, setVerticesList] = useState([]) // 介质列表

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
  }, [graphServiceNo])

  const loadInitData = async () => {
    // 加载介质列表
    const verticesRes = await getVertices()
    if (verticesRes.code === '0') {
      const options = verticesRes.body?.map(item => ({
        label: item.vertexNameZh,
        value: item.vertexType,
      })) || []
      setVerticesList(options)
    }

    // 如果是编辑模式，加载详情
    if (configId && type === 'edit') {
      const res = await getConfigById(configId)
      if (res.code === '0') {
        const detail = res.body || {}
        // 处理配置信息数据
        const configData = detail.vertices?.map((item) => ({ ...item, id: uuidv4() })) || []
        setDataSource(configData)
        
        // 处理样本信息数据
        const sampleData = detail.samples?.map((item) => ({ ...item, id: uuidv4() })) || []
        setSampleDataSource(sampleData)

        // 处理团id数据
        if (detail.cluster) {
          setClusterData({ 
            clusterName: '溯源id', 
            clusterDesc: detail.cluster.clusterDesc || 'cluster_id' 
          })
        }

        // 初始化有效期设置状态
        setIsShowValidDay(detail.evictionPolicy === 'CUSTOMIZE')
        setIsShowCode(detail.validField === 'CUSTOMIZE')
        setCheckCustomField(detail.customField || '')

        setDetails(detail)
        form.setFieldsValue({
          ...detail,
        })
      }
    }
  }

  // 配置信息列的定义
  const columns = [
    {
      title: '介质类型',
      dataIndex: 'vertexType',
      valueType: 'select',
      width: 150,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '请选择介质类型' }],
        }
      },
      fieldProps: () => ({
        options: verticesList,
        placeholder: '请选择',
      }),
    },
    {
      title: '介质名称',
      dataIndex: 'vertexName',
      width: 150,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '请输入介质名称' }],
        }
      },
    },
    {
      title: '介质描述',
      dataIndex: 'vertexDesc',
      width: 200,
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
    },
    {
      title: '关系描述',
      dataIndex: 'edgeDesc',
      width: 200,
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
    },
    {
      title: '属性信息',
      dataIndex: 'properties',
      valueType: 'text',
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
      renderFormItem: () => {
        return <Input placeholder="请输入属性信息，多个用逗号分隔" />
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const filterData = dataSource.filter((item) => item.id !== record.id)
            setDataSource(filterData)
            form.setFieldsValue({
              vertices: filterData,
            })
          }}>
          删除
        </a>,
      ],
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
      dataIndex: 'sampleValue',
      formItemProps: () => {
        return {
          rules: [{ required: false }],
        }
      },
    },
    {
      title: '样本标签描述',
      dataIndex: 'sampleDesc',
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
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            // // 如果编辑的是当前选中的自定义字段，清空表单中的customField值
            // if (record?.sampleValue === checkCustomField) {
            //   form.setFieldsValue({
            //     customField: '',
            //   })
            // }
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            const filterData = sampleDataSource.filter((item) => item.id !== record.id)
            setSampleDataSource(filterData)
            form.setFieldsValue({
              samples: filterData,
            })
            // 如果删除的是当前选中的自定义字段，清空表单中的customField值
            if (record?.sampleValue === checkCustomField) {
              form.setFieldsValue({
                customField: '',
              })
            }
          }}>
          删除
        </a>,
      ],
    },
  ]

  const handleCancel = (key, row, originRow) => {
    const { id } = originRow
    if (!id || id === key) {
      setDataSource(dataSource.filter((item) => item.id !== key))
    }
  }

  const handleSampleCancel = (key, row, originRow) => {
    const { id } = originRow
    if (!id || id === key) {
      setSampleDataSource(sampleDataSource.filter((item) => item.id !== key))
    }
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    await editableForm.validateFields()
    await sampleForm.validateFields()

    const params = {
      ...values,
      id: type === 'edit' ? details?.id : undefined,
      vertices: dataSource,
      samples: sampleDataSource,
      cluster: {
        clusterName: clusterData.clusterName,
        clusterDesc: clusterData.clusterDesc,
      },
    }

    if (dataSource.length === 0) {
      message.error('请至少添加一条配置信息')
      return
    }

    const { code } = await saveConfig(params)

    if (code === '0') {
      message.success('保存成功')
      goto('/graph-definition')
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
                name="configName"
                label="图配置名称"
                placeholder="请输入图配置名称"
                rules={[{ required: true, message: '请输入图配置名称' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="configDesc"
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
                    record: () => ({ id: uuidv4() }),
                    creatorButtonText: '添加一行配置',
                  }}
                  editable={{
                    type: 'multiple',
                    editableKeys,
                    form: editableForm,
                    onChange: setEditableRowKeys,
                    onCancel: handleCancel,
                    onValuesChange: (record, recordList) => {
                      setDataSource(recordList)
                      form.setFieldsValue({
                        vertices: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.save, defaultDoms.cancel]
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
                name="samples"
                {...customLayout}
                wrapperCol={{
                  span: 20,
                }}>
                <EditableProTable
                  rowKey="id"
                  columns={sampleColumns}
                  value={sampleDataSource}
                  onChange={setSampleDataSource}
                  recordCreatorProps={{
                    position: 'bottom',
                    newRecordType: 'dataSource',
                    record: () => ({ id: uuidv4(), enabled: true }),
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
                      // 检查当前选中的自定义字段是否还存在于样本列表中
                      const isFieldPresent = recordList?.some(
                        (item) => item?.sampleValue === checkCustomField
                      )
                      form.setFieldsValue({
                        samples: recordList,
                      })
                      // 如果字段不存在，清空customField值
                      if (!isFieldPresent && checkCustomField) {
                        form.setFieldsValue({
                          customField: '',
                        })
                        setCheckCustomField('')
                      }
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.save, defaultDoms.cancel]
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
                    name="validPeriods"
                    label="有效期（天数）"
                    placeholder="请输入天数"
                    min={0}
                    max={10000}
                    rules={[{ required: true, message: '请输入有效期天数' }]}
                  />
                </Col>
                <Col span={24}>
                  <ProFormSelect
                    name="validField"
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
                      name="customField"
                      label="表定义字段"
                      placeholder="请选择"
                      fieldProps={{
                        options: sampleDataSource,
                        fieldNames: { label: 'sampleValue', value: 'sampleValue' },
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
    </div>
  )
}

export default withNavigation(Detail)
