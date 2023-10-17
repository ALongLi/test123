import React, { useState, useEffect } from 'react'
import { Form, Button, Modal, Input, Select, Tooltip, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
// import { ModalCodeEditor } from '@/components/CodeEditor'
import { useAsyncEffect } from 'ahooks'
import styles from './EditAttrBute.module.scss'
import { ProFormDependency } from '@ant-design/pro-form'
import { queryAllAttributes } from '@/services/cp-manager'
const FormItem = Form.Item
const { Option } = Select
const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
const { TextArea } = Input
function CreateForm(props) {
  const {
    createModalVisible,
    setAttrVisible,
    demandFormValues,
    onSubmit,
    onCancel,
    attributeCategorySelect,
    attributeDataTypeSelect,
    type,
    roles,
  } = props
  const [demandForm] = Form.useForm()
  // const [attrVisible, setAttrVisible] = useState(false)
  // 脚本编辑
  // const [scriptVisible, setScriptVisible] = useState(false)
  // const [valueScript, setValueScript] = useSetState({
  //   value: '',
  //   rowKey: '',
  //   valueType: '',
  // })
  const [attributList, setAttributList] = useState([])
  const [attribuMap, setAttribuMap] = useState([])

  useEffect(() => {
    demandForm.setFieldsValue({
      ...demandFormValues,
    })
  }, [demandFormValues, demandForm])
  // 脚本编辑
  // const handleScript = async (val) => {
  //   const { dataType, code, attributeType } = demandForm.getFieldsValue([
  //     'dataType',
  //     'code',
  //     'attributeType',
  //     val,
  //   ])
  //   let formatName = ''
  //   if (code && attributeType == 'Complex') {
  //     formatName = code
  //       .sort((a, b) => a.localeCompare(b))
  //       .reduce((previous, current) => {
  //         previous += '$' + attribuMap[current].split('丨')[0].trim() + '+"_"+'
  //         // previous += current + '_'
  //         return previous
  //       }, '')
  //     formatName = 'return ' + formatName.substring(0, formatName.length - 5) + ';'
  //   }
  //   setValueScript({
  //     value: demandFormValues[val] || formatName,
  //     rowKey: val,
  //     valueType: dataType || null,
  //   })
  //   setScriptVisible(true)
  // }
  // const handleOk = (val) => {
  //   const { rowKey } = valueScript
  //   demandForm.setFieldsValue({
  //     [rowKey]: val || '',
  //   })
  //   setScriptVisible(false)
  // }
  /**
   * 提交
   */
  const submit = async () => {
    const fieldsValue = await demandForm.validateFields()
    const { code, attributeType } = fieldsValue
    let formatValue = {
      code,
    }
    if (code && attributeType == 'Complex') {
      formatValue = code
        .sort((a, b) => a.localeCompare(b))
        .reduce(
          (previous, current) => {
            const checkCode = attribuMap[current].split('丨')[0].trim()
            previous.code += checkCode + '_'
            previous.valueScript += '$' + checkCode + '+"_"+'
            previous.complexAttrs.push(checkCode)
            return previous
          },
          {
            code: '',
            valueScript: '',
            complexAttrs: [],
          }
        )

      formatValue.code = formatValue.code.substring(0, formatValue.code.length - 1)
      formatValue.valueScript =
        'return ' + formatValue.valueScript.substring(0, formatValue.valueScript.length - 5) + ';'
    } else {
      formatValue.code = code?.trim()
    }

    await onSubmit({
      ...demandFormValues,
      ...fieldsValue,
      ...formatValue,
    })
  }
  // 属性类型切换联动
  const attributeTypeChange = (val) => {
    console.log('属性类型切换联动')
    if (val) {
      demandForm.setFieldsValue({
        name: '',
        code: undefined,
        dataType: val === 'Complex' ? 'STRING' : '',
        // dataType: '',
      })
    }
  }
  // 属性名称切换联动
  const codeChange = (val) => {
    debugger

    if (val) {
      const formparams = demandForm.getFieldsValue()
      if (val && formparams.attributeType == 'Complex' && type == 'add') {
        let formatName = val
          .sort((a, b) => a.localeCompare(b))
          .reduce((previous, current) => {
            previous += attribuMap[current].split('丨')[1].trim() + '_'
            return previous
          }, '')
        formatName = formatName.substring(0, formatName.length - 1)
        demandForm.setFieldsValue({ name: formatName })
      }
    }
  }

  useAsyncEffect(async () => {
    if (createModalVisible) {
      const { body } = await queryAllAttributes({})
      setAttribuMap(
        (body || []).reduce((pre, item) => {
          pre[item.key] = `${item.key} 丨 ${item.value}`
          return pre
        }, {})
      )
      setAttributList(
        (body || []).map((d) => ({
          value: d.key,
          label: `${d.key} 丨 ${d.value}`,
          // label: d.name,
          disabled: d?.extra?.attributeType !== 'Single',
        }))
      )
    }
  }, [createModalVisible])

  const renderContent = () => {
    return (
      <>
        <Form
          name="demandForm"
          form={demandForm}
          preserve={false}
          // initialValues={{
          //   ...demandFormValues,
          // }}
          {...formLayout}>
          <FormItem label="属性分类">
            <Space>
              <FormItem
                noStyle
                name="categoryCode"
                rules={[{ required: true, message: '请选择属性分类！' }]}>
                <Select
                  allowClear
                  placeholder="请选择属性分类"
                  disabled={type === 'view'}
                  style={{
                    width: '200px',
                  }}>
                  {attributeCategorySelect?.map((item) => (
                    <Option value={item.key} key={item.key}>
                      {item.value}
                    </Option>
                  ))}
                </Select>
              </FormItem>
              <Tooltip title="添加属性">
                <Button
                  key="button"
                  icon={<PlusOutlined />}
                  type="primary"
                  onClick={() => {
                    setAttrVisible(true)
                  }}>
                  添加
                </Button>
              </Tooltip>
            </Space>
          </FormItem>

          <FormItem
            name="attributeType"
            label="属性类型"
            rules={[{ required: true, message: '请选择属性类型！' }]}>
            <Select
              allowClear
              placeholder="请选择属性类型"
              disabled={type === 'view' || type === 'edit'}
              onChange={attributeTypeChange}
              options={[
                {
                  label: '单属性',
                  value: 'Single',
                  disabled: !roles?.includes('attribute_dict:edit'),
                },
                {
                  label: '拼接属性',
                  value: 'Complex',
                  disabled: !roles?.includes('attribute_dict_complex:edit'),
                },
                {
                  label: '系统属性',
                  value: 'System',
                  disabled: !roles?.includes('attribute_dict_complex:edit'),
                },
              ].filter(Boolean)}></Select>
          </FormItem>

          <ProFormDependency name={['attributeType']}>
            {({ attributeType }) => {
              if (attributeType == 'Complex') {
                return (
                  <FormItem
                    name="code"
                    label="属性名称"
                    rules={[{ required: true, message: '请选择！' }]}>
                    <Select
                      allowClear
                      // showSearch
                      onChange={codeChange}
                      placeholder="请输入属性名称搜索选择！"
                      disabled={type === 'view' || type === 'edit'}
                      options={attributList}
                      mode="multiple"
                      // labelInValue
                      // onSearch={handleSearch}
                    ></Select>
                  </FormItem>
                )
              }
              return (
                <FormItem
                  name="code"
                  label="属性名称"
                  rules={[{ required: true, message: '请输入(英文和下划线)!' }]}>
                  <Input
                    placeholder="请输入(英文和下划线)"
                    disabled={type === 'view' || type === 'edit'}></Input>
                </FormItem>
              )
            }}
          </ProFormDependency>

          <ProFormDependency name={['attributeType', 'code']}>
            {({ attributeType, code }) => {
              // if (code && attributeType == 'Complex' && type == 'add') {
              //   let formatName = code
              //     .sort((a, b) => a.localeCompare(b))
              //     .reduce((previous, current) => {
              //       previous += attribuMap[current].split('丨')[1].trim() + '_'
              //       return previous
              //     }, '')
              //   formatName = formatName.substring(0, formatName.length - 1)
              //   demandForm.setFieldsValue({ name: formatName })
              // }

              return (
                <FormItem
                  name="name"
                  label="属性描述"
                  rules={[{ required: true, message: '请输入！' }]}>
                  <Input
                    placeholder="请输入"
                    disabled={type === 'view' || attributeType == 'Complex'}></Input>
                </FormItem>
              )
            }}
          </ProFormDependency>
          <ProFormDependency name={['attributeType']}>
            {({ attributeType }) => {
              if (attributeType === 'Complex') {
                // demandForm.setFieldsValue({ dataType: 'STRING' })
              }
              return (
                <FormItem
                  name="dataType"
                  label="数据类型"
                  rules={[{ required: true, message: '请选择！' }]}>
                  <Select
                    allowClear
                    placeholder="请选择"
                    disabled={type === 'view' || type === 'edit' || attributeType == 'Complex'}>
                    {attributeDataTypeSelect?.map((item) => (
                      <Option value={item.key} key={item.key}>
                        {item.value}
                      </Option>
                    ))}
                  </Select>
                </FormItem>
              )
            }}
          </ProFormDependency>

          <FormItem
            name="defaultValue"
            label="缺省默认"
            rules={[{ required: false, message: '请输入缺省默认！' }]}>
            <Input placeholder="请输入缺省默认" disabled={type === 'view'}></Input>
          </FormItem>
          <FormItem name="remark" label="属性备注">
            <Input placeholder="请输入属性备注" disabled={type === 'view'}></Input>
          </FormItem>
          {/* 去掉脚本编辑功能 */}
          {/* <FormItem name="valueScript" label="取值脚本">
            {type !== 'view' ? (
              <Button
                onClick={() => {
                  handleScript('valueScript')
                }}>
                编辑取值脚本
              </Button>
            ) : (
              <TextArea rows={4} placeholder="请输入取值脚本" disabled={type === 'view'} />
            )}
          </FormItem> */}
          <FormItem name="validationScript" label="校验脚本">
            <TextArea rows={4} placeholder="可以为空，不写就是没有" disabled={type === 'view'} />
          </FormItem>
        </Form>
      </>
    )
  }
  const renderFooter = () => {
    if (type === 'view') {
      return null
    }
    return (
      <>
        <Button type="primary" onClick={submit}>
          保存
        </Button>
        <Button
          onClick={() => {
            onCancel()
          }}>
          关闭
        </Button>
      </>
    )
  }
  return (
    <>
      <Modal
        // forceRender
        centered={true}
        width={600}
        bodyStyle={{ padding: '32px 20px' }}
        destroyOnClose={true}
        maskClosable={false}
        visible={createModalVisible}
        wrapClassName={styles.createModal}
        title={'属性字典'}
        onCancel={() => {
          onCancel()
        }}
        footer={renderFooter()}>
        {renderContent()}
      </Modal>
      {/* <ModalCodeEditor
        scriptVisible={scriptVisible}
        setScriptVisible={setScriptVisible}
        handleOk={handleOk}
        valueScript={valueScript.value}
        valueType={valueScript.valueType}
        width={1000}
      /> */}
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeCategorySelect, attributeDataTypeSelect },
  } = state.common
  return {
    attributeCategorySelect,
    attributeDataTypeSelect,
  }
}
export default connect(mapStateToProps)(CreateForm)
