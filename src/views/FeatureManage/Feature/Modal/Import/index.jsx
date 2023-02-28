import React from 'react'
import { Modal, Form, Select, Button } from 'antd'
import Uploader from '@/views/FeatureManage/Components/Uploader'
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
  const { importVisible, setImportVisible, reload } = props
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  return (
    <Modal
      title="导入特征"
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
          label="导入类型:"
          name="type"
          rules={[{ required: true, message: '请选择导入类型' }]}>
          <Select placeholder="请选择导入类型" options={typeOptions} />
        </FormItem>
        <FormItem
          shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          noStyle>
          {({ getFieldValue }) => {
            const levelTypeVal = getFieldValue('type')
            switch (levelTypeVal) {
              case 'upload':
                return (
                  <>
                    <FormItem label="文件上传模板" name="template">
                      <Button type="link">
                        <a
                         // href="https://pages.c-ctrip.com/creditcard/risk/特征导入模板.xlsx"
                          href={'/static/特征导入模板.xlsx'}
                          // eslint-disable-next-line react/no-unknown-property
                          download="文件上传模板">
                          下载
                        </a>
                      </Button>
                    </FormItem>
                    <Form.Item
                      name="upload"
                      label="文件上传"
                      valuePropName="fileList"
                      getValueFromEvent={normFile}
                      extra="">
                      <Uploader
                        url="feature/batchImport"
                        params={{type:'common'}}
                        reload={reload}
                        setImportVisible={setImportVisible}
                      />
                    </Form.Item>
                  </>
                )

              case 'dict':
                return null
            }
          }}
        </FormItem>
      </Form>
    </Modal>
  )
}
export default Import
