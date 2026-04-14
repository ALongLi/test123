import { Button, Card, Col, Form, message, Row, Space, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import React, { useRef, useState } from 'react'
import ProForm, {
  ModalForm,
  ProFormRadio,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormDigit,
} from '@ant-design/pro-form'
import { EditableProTable } from '@ant-design/pro-table'
import { save } from '@/services/wide-table'
import { checkQualified } from '@/utils/common'
import debounce from 'lodash/debounce'
import { useSelector } from 'react-redux'
import styles from './index.module.scss'
import { isCanOption } from '@/utils/member'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 10,
  },
}


const placeholderText = `参数名1:参数描述1
参数名2:参数描述2
参数名3:参数描述3
一行代表一个参数，换行代表第二个参数
`

const isRiskLabelTenant = window.tenantAndDomain?.rsk_tenant_id === 'risklabel'

export default function Detail(props) {
  const { details, goto, type, roles } = props

  const publishStatus = details?.publishStatus && details?.onlineStatus && type !== 'copy'
  const [form] = Form.useForm()
  const dataTypeOpt = useSelector(({ common }) => common?.featureList?.featureEnum)

  const formRef = useRef()
  const modalRef = useRef()
  const [editableForm] = Form.useForm()
  const [paramsForm] = Form.useForm()

  // 入参配置
  const [dataSource, setDataSource] = useState(() => details?.inputParams || [])
  //出参配置
  const [outDataSource, setOutDataSource] = useState(() => details?.outputParams || [])
  // 记录原始出参 ID，用于发布后区分原有记录和新增记录
  const originalOutParamIds = useRef(new Set((details?.outputParams || []).map((item) => item.id)))
  const [editableKeys, setEditableRowKeys] = useState(() => [])
  const [outEditableKeys, setOutEditableKeys] = useState(() => [])
  const [isShowValidDay, setIsShowValidDay] = useState(details?.evictionPolicy == 'CUSTOMIZE')
  const [isShowCode, setIsShowCode] = useState(details?.validField == 'CUSTOMIZE')
  const [checkCustomField, setCheckCustomField] = useState(details?.customField)
  // 批量添加
  const [batchVisible, setBatchVisible] = useState(false)

  const validTypeEnum = {
    NEVER: '永久有效',
    CUSTOMIZE: '自定义有效期',
  }

  const validFieldEnum = {
    SYSTEM: '默认',
    CUSTOMIZE: '自定义',
  }

  // 入参colums
  const columns = [
    {
      title: '入参(发布后不支持编辑)',
      dataIndex: 'fieldName',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '描述',
      dataIndex: 'desc',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '类型',
      dataIndex: 'dataType',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: () => ({
        options: dataTypeOpt,
      }),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      hideInTable: publishStatus,
      render: (text, record, _, action) =>
        publishStatus || !isCanOption(roles, ['B00000262'])
          ? []
          : [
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
                  const filterData = dataSource?.filter((item) => item?.id !== record?.id)
                  setDataSource(filterData)
                  form.setFieldsValue({
                    inputParams: filterData,
                  })
                }}>
                删除
              </a>,
            ],
    },
  ]

  // 出参colums
  const outColumns = [
    {
      title: '出参(发布后不支持编辑，仅可增)',
      dataIndex: 'fieldName',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '描述',
      dataIndex: 'desc',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '类型',
      dataIndex: 'dataType',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: () => ({
        options: dataTypeOpt,
      }),
      //valueEnum: dataTypeOpt,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => {
        const isOriginalRecord = originalOutParamIds.current.has(record.id)
        const handleDelete = () => {
          const filterData = outDataSource.filter((item) => item.id !== record.id)
          setOutDataSource(filterData)
          form.setFieldsValue({ outputParams: filterData })
          if (record?.fieldName === checkCustomField) {
            form.setFieldsValue({ customField: '' })
          }
        }

        if (publishStatus) {
          // 发布后：原有记录不允许任何操作，新增记录允许删除
          if (isOriginalRecord || !isCanOption(roles, ['B00000262'])) {
            return []
          }
          return [
            <a key="delete" onClick={handleDelete}>
              删除
            </a>,
          ]
        }

        // 未发布：原有操作保持不变
        if (!isCanOption(roles, ['B00000262'])) return []
        return [
          <a
            key="editable"
            onClick={() => {
              if (record?.fieldName === checkCustomField) {
                form.setFieldsValue({ customField: '' })
              }
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
          <a key="delete" onClick={handleDelete}>
            删除
          </a>,
        ]
      },
    },
  ]

  const handleCancel = (key, row, originRow) => {
    const { field } = originRow
    if (!field) {
      setDataSource(dataSource.filter((item) => item.id !== key))
    }
  }
  const handleOutCancel = (key, row, originRow) => {
    const { field } = originRow
    if (!field) {
      // setDataSource(dataSource.filter((item) => item.id !== key))
      setOutDataSource(outDataSource.filter((item) => item.id !== key))
    }
  }
  function hasDuplicateFieldNames(inputParams, outputParams) {
    // 创建一个Set来存储已经遇到的fieldName
    const fieldNameSet = new Set()

    // 遍历inputParams，将它们的fieldName添加到Set中
    for (const param of inputParams) {
      if (fieldNameSet.has(param.fieldName)) {
        // 如果fieldName在Set中已经存在，则返回false
        return false
      } else {
        fieldNameSet.add(param.fieldName)
      }
    }

    // 遍历outputParams，检查是否有重复的fieldName
    for (const param of outputParams) {
      if (fieldNameSet.has(param.fieldName)) {
        // 如果outputParams中的fieldName在inputParams中已经存在，则返回false
        return false
      } else {
        // 理论上也可以在这里处理inputParams中没有但outputParams中有的fieldName的情况，
        // 但根据题目要求，我们只需要检查重复情况
      }
    }

    // 如果没有发现重复，返回true
    return true
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const params = {
      ...details,
      version: details?.version ? details.version : undefined,
      ...values,
    }
    if (type == 'copy' || type == 'add') delete params.id
    if (!isRiskLabelTenant) delete params.external
    const { inputParams, outputParams } = params || {}
    if (!hasDuplicateFieldNames(inputParams, outputParams)) {
      return message.error('入参和出参不能有重复字段')
    }
    const { code } = await save({
      ...params,
    })

    if (code === '0') {
      message.success('保存成功')
      goto('/wide-table')
    }
  }
  const handleChange = (visible) => {
    if (visible) {
      modalRef?.current?.resetFields()
    }
    setBatchVisible(visible)
  }
  function parseInputParams(input) {
    const lines = input?.split('\n')
    const result = []

    lines?.forEach((line, index) => {
      const [fieldName, desc] = line?.split(':') || []
      result.push({
        id: Date.now().toString() + index,
        fieldName: fieldName?.trim(), // 使用 trim() 去除可能存在的空白字符
        desc: desc?.trim(), // 同样去除描述中的空白字符
        dataType: 'STRING',
      })
    })

    return result
  }
  return (
    <div className={styles.fmDetails}>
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
          version: details.version || '',
          name: type === 'copy' ? `${details.name}_copy` : details?.name,
          ...(isRiskLabelTenant && { external: details?.external ?? false }),
          // comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="name"
                label="实时宽表名称"
                placeholder="请输入实时宽表名称"
                rules={[
                  { required: true, message: '请输入实时宽表名称' },
                  { validator: checkQualified },
                ]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="desc"
                label="实时宽表描述"
                placeholder="请输入实时宽表描述"
                rules={[{ required: true, message: '请输入实时宽表描述' }]}
              />
            </Col>

            {isRiskLabelTenant && (
              <Col span={24}>
                <ProFormRadio.Group
                  name="external"
                  label={
                    <span>
                      是否对外
                      <Tooltip title="供风控外部人员对实时宽表数据进行录入和查看">
                        <QuestionCircleOutlined style={{ marginLeft: 4 }} />
                      </Tooltip>
                    </span>
                  }
                  options={[
                    { label: '是', value: true },
                    { label: '否', value: false },
                  ]}
                  initialValue={false}
                  rules={[{ required: true, message: '请选择是否对外' }]}
                />
              </Col>
            )}

            <Col span={24}>
              <ProFormTextArea
                label="备注信息:"
                name="remark"
                placeholder="请输入备注"
                rows={4}
                maxLength={256}
              />
            </Col>
          </Row>
        </Card>
        <Card
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>配置信息</div>
              {!publishStatus && isCanOption(roles, ['B00000262']) ? (
                <Button
                  type="button"
                  onClick={() => {
                    setBatchVisible(true)
                  }}
                  style={{ background: '#1890ff', color: '#fff' }}>
                  批量添加出入参
                </Button>
              ) : null}
            </div>
          }>
          <Row>
            <Col span={24}>
              <FormItem
                label="入参配置:"
                name="inputParams"
                wrapperCol={{
                  span: 21,
                }}
                labelCol={{ span: 3 }}>
                <EditableProTable
                  rowKey="id"
                  controlled={true}
                  columns={columns}
                  value={dataSource}
                  onChange={setDataSource}
                  recordCreatorProps={
                    publishStatus || !isCanOption(roles, ['B00000261'])
                      ? false
                      : {
                          position: 'bottom',
                          newRecordType: 'dataSource',
                          record: () => ({ id: Date.now().toString(), dataType: 'STRING' }),
                          // creatorButtonText: '添加测试case',
                        }
                  }
                  //  name="table"
                  editable={{
                    type: 'multiple',
                    editableKeys,
                    form: paramsForm,

                    onChange: setEditableRowKeys,
                    onCancel: handleCancel,
                    onValuesChange: (record, recordList) => {
                      setDataSource(recordList)

                      form.setFieldsValue({
                        inputParams: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.delete]
                      // 实时保存
                      // return [defaultDom.save, defaultDom.delete, defaultDom.cancel]
                      // return [defaultDom.save, defaultDom.delete]
                    },
                    // 使用 initialValues 来设置默认值
                    initialValues: (record) => {
                      if (!record.id) {
                        // 假设新添加的行没有 id
                        return { dataType: 'STRING' } // 设置默认值为 'STRING'
                      }
                      return {}
                    },
                  }}
                  pagination={{
                    pageSize: 20,
                  }}
                />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label={
                  <span>
                    出参配置
                    <br />
                    (最多配置100行)
                  </span>
                }
                name="outputParams"
                wrapperCol={{
                  span: 21,
                }}
                labelCol={{ span: 3 }}>
                <EditableProTable
                  rowKey="id"
                  controlled={true}
                  columns={outColumns}
                  value={outDataSource}
                  onChange={setOutDataSource}
                  recordCreatorProps={
                    outDataSource?.length > 99
                      ? false
                      : {
                          position: 'bottom',
                          newRecordType: 'dataSource',
                          record: () => ({ id: Date.now().toString(), dataType: 'STRING' }),
                          // creatorButtonText: '添加测试case',
                        }
                  }
                  editable={{
                    type: 'multiple',
                    outEditableKeys,
                    form: editableForm,

                    onChange: setOutEditableKeys,
                    onCancel: handleOutCancel,
                    onValuesChange: (record, recordList) => {
                      setOutDataSource(recordList)
                      const isFieldPresent = recordList?.some(
                        (record) => record?.fieldName === checkCustomField
                      )
                      form.setFieldsValue({
                        outputParams: recordList,
                      })
                      if (!isFieldPresent) {
                        form.setFieldsValue({
                          customField: '',
                        })
                      }
                    },
                    actionRender: (row, config, defaultDoms) => {
                      // 发布后原有记录不允许在编辑态删除（保护层）
                      if (publishStatus && originalOutParamIds.current.has(row.id)) {
                        return []
                      }
                      return [defaultDoms.delete]
                    },
                  }}
                  pagination={{
                    pageSize: 20,
                  }}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="有效期设置">
          <Row>
            <Col span={24}>
              <>
                <ProFormSelect
                  name="evictionPolicy"
                  label="有效期类型"
                  placeholder="请选择"
                  //disabled
                  valueEnum={validTypeEnum}
                  fieldProps={{
                    onChange: (value) => {
                      setIsShowValidDay(value == 'CUSTOMIZE')
                    },
                  }}
                  rules={[{ required: true, message: '这是必填项' }]}
                />
              </>
            </Col>
            {isShowValidDay && (
              <>
                <Col span={24}>
                  <ProFormDigit
                    name="validPeriods"
                    label="有效期（天数）"
                    placeholder="请输入天数"
                    min={0} // 设置最小值
                    max={10000} // 设置最大值
                    rules={[{ required: true, message: '这是必填项' }]}
                  />
                </Col>
                <Col span={24}>
                  <ProFormSelect
                    name="validField"
                    label="有效期计算字段"
                    placeholder="请选择"
                    //disabled
                    valueEnum={validFieldEnum}
                    fieldProps={{
                      // mode: 'multiple',
                      // options: scenes.list,
                      // fieldNames: { label: 'value', value: 'key' },
                      onChange: (value) => {
                        setIsShowCode(value == 'CUSTOMIZE')
                      },
                    }}
                    rules={[{ required: true, message: '这是必填项' }]}
                  />
                </Col>
                {isShowCode && (
                  <Col span={24}>
                    <ProFormSelect
                      name="customField"
                      label="表定义字段"
                      placeholder="请选择"
                      //disabled
                      // valueEnum={validTypeEnum}
                      fieldProps={{
                        //  mode: 'multiple',
                        options: outDataSource,
                        fieldNames: { label: 'fieldName', value: 'fieldName' },
                        onChange: (value) => {
                          setCheckCustomField(value)
                        },
                      }}
                      rules={[{ required: true, message: '这是必填项' }]}
                    />
                  </Col>
                )}
              </>
            )}

            {type == 'edit' && (
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            )}
          </Row>
        </Card>
        <ModalForm
          title={'批量添加出入参'}
          formRef={modalRef}
          width="500px"
          open={batchVisible}
          onFinish={async (val) => {
            const inputList = parseInputParams(val?.inputParamsList)
            const outputList = parseInputParams(val?.outputParamsList)

            let outTotalList = outDataSource?.concat(outputList)

            if (outTotalList && outTotalList.length > 100) {
              message.error('出参配置最多支持100行')
              return false
            }
            setDataSource([...dataSource, ...inputList])
            setOutDataSource([...outDataSource, ...outputList])

            form.setFieldsValue({
              inputParams: [...dataSource, ...inputList],
              outputParams: [...outDataSource, ...outputList],
            })
            setBatchVisible(false)
          }}
          onOpenChange={handleChange}
          layout="horizontal"
          labelAlign="left">
          <ProFormTextArea
            width="xl"
            label="入参"
            placeholder={placeholderText}
            name="inputParamsList"
            fieldProps={{ rows: 5 }}
          />
          <ProFormTextArea
            width="xl"
            label="出参"
            placeholder={placeholderText}
            name="outputParamsList"
            fieldProps={{ rows: 5 }}
          />
        </ModalForm>

        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/wide-table')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}
