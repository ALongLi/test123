/* eslint-disable react/no-unknown-property */
import React , { useState }from 'react'
import { Modal, Form, Select, Button } from 'antd'
import Uploader from '../Uploader'
const FormItem = Form.Item
const typeOptions = [
  // {
  //   label: '接入平台-属性字典',
  //   value: 'dict',
  // },
  {
    label: '文件上传',
    value: 'upload',
  },
]

const formItemLayout = {
  labelCol: {
    span: 6,
  },
  wrapperCol: {
    span: 14,
  },
}
function Import(props) {
  const {
    importVisible,
    setImportVisible,
    reload,
    eventPointSelect,
    params: { url, linkUrl, linkTitle: LINK_TITLE },
  } = props
  const [chooseCP,setChooseCP] = useState('')
  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  return (
    <Modal
      title="导入属性"
      visible={importVisible}
      footer={null}
      onCancel={() => {
        setImportVisible(false)
      }}>
      <Form
        name="import"
        {...formItemLayout}
        initialValues={{
          type: 'upload',
        }}>
        <FormItem
          label="CP点:"
          name="epNo"
          rules={[{ required: true, message: '请选择接入点' }]}
          >
          <Select
            placeholder="请选择接入点"
            showSearch
            style={{ width: '100%' }}
            allowClear
          
            onChange={ (value)=>{
             
              setChooseCP(value)
            }}
            >
            {eventPointSelect?.map((v) => {
              return (
                <Option key={v.key} value={v.key}>
                  {v.value}
                </Option>
              )
            })}
          </Select>
        </FormItem>
        <FormItem
          label="导入类型:"
          name="type"
          rules={[{ required: true, message: '请选择导入类型' }]}>
          <Select placeholder="请选择导入类型" options={typeOptions} />
        </FormItem>

        <FormItem label="文件上传模板" name="template">
          <Button type="link">
            <a href={linkUrl} download={LINK_TITLE}>
              {LINK_TITLE}
            </a>
          </Button>
        </FormItem>
        <Form.Item
          name="upload"
          label="文件上传"
          valuePropName="fileList"
          getValueFromEvent={normFile}
          extra="">
          <Uploader url={url} params={{epNo:chooseCP}} reload={reload} setImportVisible={setImportVisible} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default Import
