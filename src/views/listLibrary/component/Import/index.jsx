import { DownloadOutlined, UploadOutlined } from '@ant-design/icons'
import { Button, Form, message, Modal, Upload } from 'antd'

import { getEnv } from '@/utils'
import { downloadTemplate, importDetails } from '@/services/bwlist'
import { getFetchUrlOld } from '@/config/serviceUrl'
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
  const { importVisible, setImportVisible, reload, params = {} } = props
  const env = getEnv()
  const serviceUrl = getFetchUrlOld(env, 'bw/importBWList')
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  const handleDown = async (id) => {
    if (id) {
      importDetails(id)
    }
  }
  const uploadProps = {
    name: 'excel',
    action: serviceUrl,
    withCredentials: true,
    accept: '.xls,.xlsx',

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

      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    onChange(info) {
      if (info.file.status === 'done') {
        const { code, body, message } = info.file.response

        const { errorCount, successCount, fileId } = body

        let errorCon =
          errorCount > 0 ? (
            <p>
              失败明细:
              <Button
                type="primary"
                style={{
                  marginLeft: '5px',
                }}
                icon={<DownloadOutlined />}
                onClick={() => {
                  handleDown(fileId)
                }}>
                下载
              </Button>
            </p>
          ) : null

        if (code == 0) {
          if (errorCount == 0) {
            Modal.success({
              title: message,
              content: (
                <div>
                  <p>{`成功数量:${successCount},失败数量:${errorCount}`}</p>
                  {errorCon}
                </div>
              ),
            })
          } else {
            Modal.warning({
              title: message,
              content: (
                <div>
                  <p>{`成功数量:${successCount},失败数量:${errorCount}`}</p>
                  {errorCon}
                </div>
              ),
            })
          }
          // props.onChange(body)
        } else {
          Modal.warning({
            title: '导入失败',
            content: <div>{message}</div>,
          })
        }
        setImportVisible(false)
        reload()
      } else if (info.file.status === 'error') {
        message.error(`文件上传失败`)
      }
    },
    showUploadList: false,
    data: params,
  }

  // const downloadTemplate = () => {
  //   importDetails({
  //     decisionName: ruleNo,
  //     version: ruleVersion,
  //   })
  // }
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
        <FormItem label="批量录入模板" name="template">
          <Button type="link">
            {/* <a href="/static/矩阵.xlsx" target="_blank" download={"录入模板" + '.xlsx'}>
              下载
            </a> */}
            <a onClick={downloadTemplate}>下载</a>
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
