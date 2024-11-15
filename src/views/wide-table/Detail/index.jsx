import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'

import ProForm, { ProFormSelect, ProFormText, ProFormTextArea,ProFormDigit } from '@ant-design/pro-form'
import { EditableProTable } from '@ant-design/pro-table'

import { save } from '@/services/wide-table'
import { checkQualified } from '@/utils/common'
import debounce from 'lodash/debounce'
import { useSelector } from 'react-redux'
import styles from './index.module.scss'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
  },
}
const validTypeEnum = 
{
  'never': '永久有效',
  'customize': '自定义有效期',
}

const validFieldEnum = 
{
  'system': '默认',
  'customize': '自定义',
}


export default function Detail(props) {
  const { details, goto, type } = props
  let { publishStatus = '' } = details
  if (type == 'copy') publishStatus = false
  const [form] = Form.useForm()
  const dataTypeOpt = useSelector(({ common }) => common?.featureList?.featureEnum)

  const formRef = useRef()
  const [editableForm] = Form.useForm()
  const [paramsForm] = Form.useForm()

  const [dataSource, setDataSource] = useState(() => details.params || [])
  const [outDataSource, setOutDataSource] = useState(() => details.fields || [])
  const [editableKeys, setEditableRowKeys] = useState(() => [])
  const [outEditableKeys, setOutEditableKeys] = useState(() => [])

  const columns = [
    {
      title: '入参(发布后不支持编辑)',
      dataIndex: 'name',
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
      dataIndex: 'paramType',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      valueEnum: {
        SINGLE: '单值',
        REGION: '区间',
        REGEX:'正则'
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) =>
        publishStatus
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
                  const filterData = dataSource.filter((item) => item.id !== record.id)
                  setDataSource(filterData)
                  form.setFieldsValue({
                    params: filterData,
                  })
                }}>
                删除
              </a>,
            ],
    },
  ]

  const outColumns = [
    {
      title: '出参(发布后不支持编辑，仅可增删)',
      dataIndex: 'name',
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
      // valueEnum: dataTypeOpt,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => [
        !publishStatus && (
          <a
            key="editable"
            onClick={() => {
              console.log(record)
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>
        ),

        <a
          key="delete"
          onClick={() => {
            // const tableDataSource = formRef.current?.getFieldValue('table')
            // formRef.current?.setFieldsValue({
            //   table: dataSource.filter((item) => item.id !== record.id),
            // })
            const filterData = outDataSource.filter((item) => item.id !== record.id)
            setOutDataSource(filterData)
            form.setFieldsValue({
              fields: filterData,
            })
          }}>
          删除
        </a>,
      ],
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
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log("values--",values)
    // const arr = [...values.params, ...values.fields].map((item) => item.name)
    // const arr2 = [...dataSource, ...outDataSource].map((item) => item.name)
    // const set = new Set(arr2)
    // const params = {
    //   version: details.version,
    //   ...values,
    //   params: dataSource,
    //   fields: outDataSource,
    // }
    // if (type == 'copy') delete params.version
    // if (set.size !== arr2.length) {
    //   message.error('参数名称不能重复')
    //   return
    // }
    // await editableForm.validateFields()
    // await paramsForm.validateFields()

    // // 后端通过 decisionName 判断是新增还是编辑
    // const { code } = await save({
    //   ...params,
    // })

    // if (code === '0') {
    //   message.success('保存成功')
    //   goto('/decision-table')
    // }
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
          // version: details.version || '',
          // decisionName: type === 'copy' ? `${details.decisionName}_copy` : details?.decisionName,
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
        <Card title="配置信息">
          <Row>
            {/* <Col span={24}>
              <FormItem
                label="入参配置:"
                name="fname"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <Params name="inputs" defaultLayout={false} localOpt={true} />
              </FormItem>
            </Col> */}

            <Col span={24}>
              <FormItem
                label="入参配置:"
                name="params"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <EditableProTable
                  rowKey="id"
                  // controlled={true}
                  columns={columns}
                  value={dataSource}
                  onChange={setDataSource}
                  recordCreatorProps={
                    publishStatus
                      ? false
                      : {
                          position: 'bottom',
                          newRecordType: 'dataSource',
                          record: () => ({ id: Date.now().toString() }),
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
                        params: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.delete]
                      // 实时保存
                      // return [defaultDom.save, defaultDom.delete, defaultDom.cancel]
                      // return [defaultDom.save, defaultDom.delete]
                    },
                  }}
                />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="出参配置:"
                name="fields"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <EditableProTable
                  rowKey="id"
                  controlled={true}
                  columns={outColumns}
                  value={outDataSource}
                  onChange={setOutDataSource}
                  recordCreatorProps={{
                    position: 'bottom',
                    newRecordType: 'dataSource',
                    record: () => ({ id: Date.now().toString() }),
                    // creatorButtonText: '添加测试case',
                  }}
                  editable={{
                    type: 'multiple',
                    outEditableKeys,
                    form: editableForm,

                    onChange: setOutEditableKeys,
                    onCancel: handleOutCancel,
                    onValuesChange: (record, recordList) => {
                      setOutDataSource(recordList)
                      form.setFieldsValue({
                        fields: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.delete]
                      // 实时保存
                      // return [defaultDom.save, defaultDom.delete, defaultDom.cancel]
                      // return [defaultDom.save, defaultDom.delete]
                    },
                  }}
                />
              </FormItem>
            </Col>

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
                   // mode: 'multiple',
                    // options: scenes.list,
                    // fieldNames: { label: 'value', value: 'key' },
                  }}
                  rules={[{ required: true, message: '这是必填项' }]}
                />
                <span>11111</span>
                </>
              </Col>

              <Col span={24}>
                  <ProFormDigit
                    name="validPeriods"
                    label="有效期（天数）"
                    placeholder="请输入天数"
                    min={0} // 设置最小值
                    max={10000} // 设置最大值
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
                  }}
                  rules={[{ required: true, message: '这是必填项' }]}
                />
              </Col>
              <Col span={24}>
                <ProFormSelect
                  name="customField"
                  label="表定义字段"
                  placeholder="请选择"
                  //disabled
                  valueEnum={validTypeEnum}
                  fieldProps={{
                   // mode: 'multiple',
                    // options: scenes.list,
                    // fieldNames: { label: 'value', value: 'key' },
                  }}
                  rules={[{ required: true, message: '这是必填项' }]}
                />
              </Col>
            </Row>
        </Card>
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/decision-table')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}
