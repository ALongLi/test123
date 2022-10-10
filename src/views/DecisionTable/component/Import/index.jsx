import React from 'react'
import { Modal, Form, Button, message } from 'antd'
import { Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import importExcel from '@/utils/importExcel'
import { importDetails } from '@/services/decision-table'

const FormItem = Form.Item

const formItemLayout = {
  labelCol: {
    span: 6,
  },
  wrapperCol: {
    span: 14,
  },
}

function Import(props) {
  const { importVisible, setImportVisible ,ruleNo,ruleVersion} = props
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }

  const uploadProps = {
    name: 'batchFile',

    beforeUpload: async (file) => {
      let pattern = /^.*\.(?:xls|xlsx)$/i
      let fileType = pattern.test(file.name)
      const isLt20M = file.size / 1024 / 1024 < 20
      if (!fileType) {
        message.error(`${file.name} 不是excel文件`)
        return false
      }
      if (!isLt20M) {
        Modal.error({
          title: '超过20M限制，不允许上传~',
        })
        return false
      }
      const excelData = await importExcel(file)
      props.onChange(excelData)
    
      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    // async onChange(info) {
     
    // },
    showUploadList: false,
  }

  const downloadTemplate = () => {

    importDetails({
      decisionName: ruleNo,
      version: ruleVersion,
    })
  }
  return (
    <Modal
      title="批量录入"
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
        {/* <FormItem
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
                          href="https://pages.c-ctrip.com/creditcard/risk/特征导入模板.xlsx"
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
                      <Upload {...uploadProps}>
                        <Button icon={<UploadOutlined />} type="primary">
                          选择文件
                        </Button>
                      </Upload>{' '}
                    </Form.Item>
                  </>
                )

              case 'dict':
                return null
            }
          }}
        </FormItem> */}
        <FormItem label="批量录入模板" name="template">
          <Button type="link">
            <a
              // href="javascript:void(0)"
              onClick={downloadTemplate}
             >
              下载
            </a>
          </Button>
        </FormItem>
        <Form.Item
          name="upload"
          label="文件录入"
          valuePropName="fileList"
          getValueFromEvent={normFile}
          extra="">
          <Upload {...uploadProps}>
            <Button icon={<UploadOutlined />} type="primary">
              选择文件
            </Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default Import
