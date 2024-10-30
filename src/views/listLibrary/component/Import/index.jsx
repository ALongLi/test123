import { DownloadOutlined, UploadOutlined } from '@ant-design/icons'
import { Button, Form, message, Modal, Upload } from 'antd'
import { useRef, useState } from 'react'
import { getEnv } from '@/utils'
import { downloadTemplate, importDetails, getListLibraryInfo } from '@/services/bwlist'
import { getFetchUrl } from '@/config/serviceUrl'
import ProForm, { ProFormSelect } from '@ant-design/pro-form'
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
  const { importVisible, setImportVisible, reload, params = {}, inputListNo } = props
  const [corpsMap, setCorpsMap] = useState({})
  const [listVal, setListVal] = useState({ listNo: '', corpNo: [] })
  const formRef = useRef()
  const handleBwChange = async (val) => {
    if (!val) {
      setCorpsMap({})
      setListVal({
        listNo: '',
        corpNo: [],
      })
      formRef.current.setFieldsValue({ corps: [] })
      return
    }

    console.log('val---', val)
    const data = await getListLibraryInfo(val)
    const mapVal = {}
    data.body.corps.split(',').forEach((item) => {
      mapVal[item] = item
    })
    setCorpsMap(mapVal)
    setListVal({
      listNo: val,
      corpNo: [],
    })
    formRef.current.setFieldsValue({ corps: [] })
    // if (code == 0) {
    //   const { extDimension, inputDimension, enType, showFlag } = body
    //   setState({
    //     baseDimension: inputDimension || [],
    //     extDimension: extDimension || [],
    //     showFlag,
    //   })
    //   form.setFieldsValue({
    //     enType,
    //   })
    // }
  }
  const env = getEnv()
  const serviceUrl = getFetchUrl('rsk-bwlist/bw/importBWList')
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
      const { listNo, corpNo } = listVal
      if (listNo == '') {
        message.error('名单库编号不可为空')
        return false
      }
      if (corpNo.length == 0) {
        message.error('站点不可为空')
        return false
      }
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
    data: { listNo: listVal.listNo, corps: listVal.corpNo.join(',') }, //
  }

  // const downloadTemplate = () => {
  //   importDetails({
  //     decisionName: ruleNo,
  //     version: ruleVersion,
  //   })
  // }

  // 下载模板方法 新增入参listNo
  const dowloadBtn = () => {
    if (!listVal.listNo) {
      return message.error('名单库编号不可为空')
    }
    downloadTemplate(listVal.listNo)
  }
  return (
    <Modal
      title="批量录入名单库"
      open={importVisible}
      footer={null}
      onCancel={() => {
        setImportVisible(false)
      }}>
      <Form
        name="import"
        ref={formRef}
        {...formItemLayout}
        initialValues={{
          type: 'upload',
        }}>
        <ProFormSelect
          valueEnum={inputListNo}
          name="listNo"
          onChange={handleBwChange}
          label="名单库编号"
          //rules={[{ required: true, message: '请选择' }]}
          fieldProps={{
            showSearch: true,
          }}
        />
        <ProFormSelect
          valueEnum={corpsMap}
          name="corps"
          onChange={(val) => {
            setListVal({
              ...listVal,
              corpNo: val,
            })
          }}
          label="录入站点"
          fieldProps={{
            mode: 'multiple',
          }}
        />
        <FormItem label="批量录入模板" name="template">
          <Button type="link">
            {/* <a href="/static/矩阵.xlsx" target="_blank" download={"录入模板" + '.xlsx'}>
              下载
            </a> */}
            <a onClick={dowloadBtn}>下载</a>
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
