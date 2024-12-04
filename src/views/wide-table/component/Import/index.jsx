import React, { useEffect, useRef, useState } from 'react'
import { Modal, Form, Button, message,Select } from 'antd'
import { Upload } from 'antd'
import { UploadOutlined,DownloadOutlined } from '@ant-design/icons'
import importExcel from '@/utils/importExcel'
import { queryData,importDetails,downLoadTmpl } from '@/services/wide-table'
import { getNSEFetchUrl } from '@/config'


import { getEnv } from '@/utils'
import WideInput from '@/views/StrategyManage/Components/ActionEditTable/WideInput'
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
  const { importVisible, setImportVisible, 
    name, ruleVersion, type = 'list', params = {},
    tableRef,
    webSite
  } = props
  const env = getEnv()
  const serviceUrl = getNSEFetchUrl('widetabledata/import')
  const  [checkPlatform, setCheckPlatform] = useState(params?.platform)
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  const handleDown = async (id) => {
    if (id) {
      importDetails({
        fileId: id,
      })
    }
  }
  
  const uploadProps = {
    name: 'batchFile',
    action: serviceUrl,
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },

   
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
    onChange : async(info)=> {

      if (info.file.status === 'done') {
        console.log('info.file.response', info)
        const { code, body, message,success } = info.file.response
        const  { resultFileId  =  '',totalCnt,successCnt,failCnt} = body || {}
         
        if (code == 0 && success  && successCnt) {
          // props.onChange(body)
          queryData({
            name: params?.name,
            "pageNo": 1,
            "pageSize": 20,
            platform:checkPlatform
          
          }).then((res) => {
            if(failCnt && failCnt >0 && resultFileId){
              tableRef.current.reload()
              Modal.warning({
                title: '导入结果',
                content: (
                  <div>
                    <p>{`共导入${totalCnt}条;成功${successCnt}条,失败${failCnt}条`}</p>
                    <p>失败明细:<Button
                        type="primary"
                        style={{
                          marginLeft: '5px',
                        }}
                        icon={<DownloadOutlined />}
                        onClick={() => {
                          handleDown(resultFileId)
                        }}>
                        下载
                      </Button>
                      </p>
                  </div>
                )
                ,
              })
              
            }else{
              Modal.success({
                title: '导入成功',
                content: <div>{`共导入${totalCnt}条;成功${successCnt}条,失败${failCnt}条`}</div>,
                onOk:()=>{
                  tableRef.current.reload()
                }
              })
            }
           
          })

        } else {
          tableRef.current.reload()
          Modal.error({
            title: '导入失败',
            content: (
              <div>
                {message}
              </div>
            )
            ,
          })
          
        }
        setImportVisible(false)
        // reload()
      } else if (info.file.status === 'error') {
        message.error(`文件上传失败`)
      }
    },
    showUploadList: false,
    data: {
      ...params,
      platform:checkPlatform
    },
  }

  const downloadTemplate = () => {
    downLoadTmpl({
      name: name,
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
          platform:checkPlatform
        }}>
        <FormItem label="宽表数据模板" name="template">
          <Button type="link">
            <a
                // href="javascript:void(0)"
                onClick={downloadTemplate}>
                下载
              </a>
          </Button>
        </FormItem>
        <FormItem label="站点选择" name="platform"
          rules={[{ required: true, message: '请选择' }]}
        >
           <Select 
            placeholder="请选择站点" 
            options={webSite?.list} 
          
            onChange={(value)=>{
            
              setCheckPlatform(value)
            }}
            />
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
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default Import
