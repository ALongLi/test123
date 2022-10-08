import React, { useState, useMemo, useEffect } from 'react'
import { Form, Button, Modal, Input, Select, Tooltip, Space } from 'antd'
// import { generateDemandId, saveDemandInfo, submitDemandInfo } from '@/services/bench'
import { PlusOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
// import ModalCodeEditor from '../../Components/ModalCodeEditor'
import { ModalCodeEditor } from '@/components/CodeEditor'
import { useSetState } from 'ahooks'
import styles from './EditAttrBute.module.scss'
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
    setCreateModalVisible,
    setAttrVisible,
    demandFormValues,
    onSubmit,
    onCancel,
    // attributeValueSourceSelect,
    attributeCategorySelect,
    // attributeTypeSelect,
    attributeDataTypeSelect,
    type,
  } = props
  const [demandForm] = Form.useForm()
  // const [attrVisible, setAttrVisible] = useState(false)
  // 脚本编辑
  const [scriptVisible, setScriptVisible] = useState(false)
  const [valueScript, setValueScript] = useSetState({
    value: '',
    rowKey: '',
    valueType: '',
  })
  useEffect(() => {
    demandForm.setFieldsValue({
      ...demandFormValues,
    })
  }, [demandFormValues, demandForm])
  // 脚本编辑
  const handleScript = async (val) => {
    const valueType = await demandForm.getFieldValue('dataType')
    setValueScript({
      value: demandFormValues[val] || '',
      rowKey: val,
      valueType: valueType || null,
    })
    setScriptVisible(true)
  }
  const handleOk = (val) => {
    const { rowKey } = valueScript
    demandForm.setFieldsValue({
      [rowKey]: val || '',
    })
    setScriptVisible(false)
  }
  /**
   * 提交
   */
  const submit = async () => {
    const fieldsValue = await demandForm.validateFields()
    await onSubmit({
      ...demandFormValues,
      ...fieldsValue,
      code: fieldsValue.code?.trim(),
    })
  }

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
          {/* <FormItem
            name="type"
            label="数据来源"
            rules={[{ required: true, message: '请选择数据来源！' }]}>
            <Select
              allowClear
              placeholder="请选择数据来源"
              disabled={type === 'view' || type === 'edit'}>
              {attributeTypeSelect?.map((item) => (
                <Option value={item.key} key={item.key}>
                  {item.value}
                </Option>
              ))}
            </Select>
          </FormItem> */}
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
            name="code"
            label="属性编码"
            rules={[{ required: true, message: '请输入属性编码(英文和下划线)！' }]}>
            <Input
              placeholder="请输入属性编码(英文和下划线)"
              disabled={type === 'view' || type === 'edit'}></Input>
          </FormItem>
          <FormItem
            name="name"
            label="属性名称"
            rules={[{ required: true, message: '请输入属性名称！' }]}>
            <Input placeholder="请输入属性名称" disabled={type === 'view'}></Input>
          </FormItem>
          <FormItem
            name="dataType"
            label="属性类型"
            rules={[{ required: true, message: '请选择属性类型！' }]}>
            <Select
              allowClear
              placeholder="请选择属性类型"
              disabled={type === 'view' || type === 'edit'}>
              {attributeDataTypeSelect?.map((item) => (
                <Option value={item.key} key={item.key}>
                  {item.value}
                </Option>
              ))}
            </Select>
          </FormItem>
          <FormItem
            name="defaultValue"
            label="缺省默认"
            rules={[{ required: false, message: '请输入缺省默认！' }]}>
            <Input placeholder="请输入缺省默认" disabled={type === 'view'}></Input>
          </FormItem>
          <FormItem name="remark" label="属性备注">
            <Input placeholder="请输入属性备注" disabled={type === 'view'}></Input>
          </FormItem>
          {/* <FormItem name="valueSource" label="取值来源">
            <Select
              allowClear
              placeholder="请选择取值来源"
              disabled={type === 'view' || type === 'edit'}>
              {attributeValueSourceSelect?.map((item) => (
                <Option value={item.key} key={item.key}>
                  {item.value}
                </Option>
              ))}
            </Select>
          </FormItem>
          <FormItem name="valueMethod" label="取值方法">
            <Input
              placeholder="请输入取值方法"
              disabled={type === 'view' || type === 'edit'}></Input>
          </FormItem> */}
          <FormItem name="valueScript" label="取值脚本">
            {type !== 'view' ? (
              <Button
                // type="primary"
                onClick={() => {
                  handleScript('valueScript')
                }}>
                编辑取值脚本
              </Button>
            ) : (
              <TextArea rows={4} placeholder="请输入取值脚本" disabled={type === 'view'} />
            )}
          </FormItem>
          <FormItem name="validationScript" label="校验脚本">
            <TextArea rows={4} placeholder="可以为空，不写就是没有" disabled={type === 'view'} />
            {/* {type !== 'view' ? (
              <Button
                // type="primary"
                onClick={() => {
                  handleScript('validationScript')
                }}>
                编辑校验脚本
              </Button>
            ) : (
              <TextArea rows={4} placeholder="可以为空，不写就是没有" disabled={type === 'view'} />
            )} */}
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
      <ModalCodeEditor
        scriptVisible={scriptVisible}
        setScriptVisible={setScriptVisible}
        handleOk={handleOk}
        valueScript={valueScript.value}
        valueType={valueScript.valueType}
        width={1000}
      />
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
