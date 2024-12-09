import React from 'react'
import { Modal, Form, Button, message } from 'antd'
import { Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import importExcel from '@/utils/importExcel'
import { importDetails } from '@/services/decision-table'
import { getNSEFetchUrl } from '@/config'

import { getEnv } from '@/utils'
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
  console.log("导入type111111---")
  const { importVisible, setImportVisible, ruleNo, ruleVersion, type = 'list', params = {} } = props
  const env = getEnv()
  const serviceUrl = getNSEFetchUrl('decisionTable/data/import')

  console.log("导入type---",type)
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }

  const action =
    type == 'list'
      ? {}
      : {
          action: serviceUrl,
        }
  const uploadProps = {
    name: 'batchFile',
    // action: serviceUrl,
    ...action,
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },

    // headers: {
    //   'rsk-sso-token': getCookie(ssokey),
    //   'user-work-domain': workDomain,
    // },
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
      if (type === 'list') {
        debugger
        const excelData = await importExcel(file)
        props.onChange(excelData)
      }

      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    onChange(info) {
      if (info.file.status === 'done') {
        const { code, body, message } = info.file.response
        if (type === 'matrix') {
          if (code == 0) {
            props.onChange(body)
          } else {
            Modal.warning({
              title: '导入失败',
              content: <div>{message}</div>,
            })
          }
        }
        setImportVisible(false)
        // reload()
      } else if (info.file.status === 'error') {
        message.error(`文件上传失败`)
      }
    },
    showUploadList: false,
    data: params,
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
      open={importVisible}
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
        <FormItem label="批量录入模板" name="template">
          <Button type="link">
            {type === 'list' ? (
              <a
                // href="javascript:void(0)"
                onClick={downloadTemplate}>
                下载
              </a>
            ) : (
              <a href="/static/矩阵.xlsx" target="_blank" download={ruleNo + '.xlsx'}>
                下载
              </a>
            )}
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
