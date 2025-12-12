import React, { useState, useRef } from 'react'
import { useSelector } from 'react-redux'
import { Tabs, message, Form } from 'antd'
import { ProFormUploadButton, ProFormTextArea, ModalForm } from '@ant-design/pro-form'
import { parseInputValues } from '@/services/model-platform/inputValues'

const FormItem = Form.Item
const LINK_URL = '/static/model_inputs_template.xlsx'

const BatchInputModal = (props) => {
  const { form, modalVisible, setModalVisible, callback } = props

  const modalForm = useRef()
  const [inputType, setInputType] = useState('excel')
  const inputTypeMap = useSelector(({ common }) => common?.modelList?.inputTypeMap)
  const dataTypeSelect = useSelector(({ common }) => common?.enumList?.dataTypeSelect)

  const uploadProps = {
    title: '上传文件',
    label: '入参文件',
    accept: '.xls,.xlsx,.csv',
    fieldProps: {
      maxCount: 1,
      listType: 'text',
      beforeUpload: (file) => {
        //表示用户手动上传，这样就克服了必须传action的限制
        return false
      },
    },
  }

  const onFinish = async (values) => {
    let dataTypeMapping = dataTypeSelect.reduce((map, item) => {
      map[item?.label] = item?.value
      return map
    }, {})
    let inputs = form.current.getFieldValue('inputs')
    let param = 'excel' === inputType ? values?.inputValuesFile[0] : values.text
    let jsons = await parseInputValues(param, inputType, inputs, inputTypeMap, dataTypeMapping)
    message.success('添加成功！')
    form.current.setFieldsValue({ inputs: jsons })
    callback && callback(jsons)
    setModalVisible(false)
  }

  return (
    <ModalForm
      open={modalVisible}
      formRef={modalForm}
      onFinish={onFinish}
      modalProps={{
        onCancel: () => setModalVisible(false),
      }}
      width={700}
      layout="horizontal">
      <Tabs defaultActiveKey={inputType} onChange={(val) => setInputType(val)}>
        <Tabs.TabPane tab="文件导入" key="excel">
          <FormItem label="文件模板" name="template">
            <a href={LINK_URL}>模型入参模板</a>
          </FormItem>
          <ProFormUploadButton
            name="inputValuesFile"
            {...uploadProps}
            rules={[
              {
                validator: (rule, fileList) =>
                  'excel' != inputType || (fileList && fileList?.length > 0)
                    ? Promise.resolve()
                    : Promise.reject('文件必须上传！'),
              },
            ]}
            extra="excel格式请参考模板文件"
          />
        </Tabs.TabPane>
        <Tabs.TabPane tab="文本输入" key="text">
          <ProFormTextArea
            name="text"
            placeholder="参数名,特征/属性名,数据类型,描述（非必填）"
            fieldProps={{ rows: 12 }}
            rules={[
              {
                validator: (rule, val) =>
                  'text' != inputType || val ? Promise.resolve() : Promise.reject('请输入参数！'),
              },
            ]}
          />
        </Tabs.TabPane>
      </Tabs>
    </ModalForm>
  )
}
export default BatchInputModal
