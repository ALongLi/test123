import React, { useEffect, useRef, useState } from 'react'
import { Modal, Form, Button, message,Select } from 'antd'
import { Upload } from 'antd'
import { UploadOutlined,DownloadOutlined } from '@ant-design/icons'
import importExcel from '@/utils/importExcel'
import { queryData,importDetails,downLoadTmpl,downLoadDeleteTmpl } from '@/services/wide-table'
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
  const deleteServiceUrl = getNSEFetchUrl('widetabledata/bathchDel') // 新增删除接口URL
  const  [checkPlatform, setCheckPlatform] = useState(params?.platform)
  const [operationType, setOperationType] = useState('import') // 新增操作类型状态

  // 操作类型选项
  const operationOptions = [
    { label: '批量导入', value: 'import' },
    { label: '批量删除', value: 'delete' }
  ]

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
    action: operationType === 'import' ? serviceUrl : deleteServiceUrl, // 根据操作类型选择不同的接口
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
         
        if (code == 0 ) {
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
                title: operationType === 'import' ? '导入结果' : '删除结果',
                content: (
                  <div>
                    <p>{`共处理${totalCnt}条;成功${successCnt}条,失败${failCnt}条`}</p>
                    <p>失败明细:<Button
                        type="primary"
                        style={{
                          marginLeft: '5px',
                        }}
                        icon={<DownloadOutlined />}
                        onClick={() => {
                          operationType === 'import' ? handleDown(resultFileId) : handleDown(resultFileId)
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
                title: operationType === 'import' ? '导入成功' : '删除成功',
                content: <div>{`共处理${totalCnt}条;成功${successCnt}条,失败${failCnt}条`}</div>,
                onOk:()=>{
                  tableRef.current.reload()
                }
              })
            }
           
          })

        } else {
          tableRef.current.reload()
          Modal.error({
            title: operationType === 'import' ? '导入失败' : '删除失败',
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
      platform:checkPlatform,
      operationType: operationType // 新增操作类型参数
    },
  }

  const downloadTemplate = () => {
    if (operationType === 'import') {
      downLoadTmpl({
        name: name,
        version: ruleVersion,
      })
    } else {
      downLoadDeleteTmpl({
        name: name,
        version: ruleVersion,
      })
    }
  }

  // 操作类型变化时的处理
  const handleOperationTypeChange = (value) => {
    setOperationType(value)
  }

  return (
    <Modal
      title="批量操作"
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
          platform:checkPlatform,
          operationType: 'import'
        }}>
        <FormItem label="操作类型" name="operationType"
          rules={[{ required: true, message: '请选择操作类型' }]}
        >
          <Select 
            placeholder="请选择操作类型" 
            options={operationOptions}
            onChange={handleOperationTypeChange}
          />
        </FormItem>
        <FormItem label={`${operationType === 'import' ? '导入数据' : '删除数据'}模板`} name="template">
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
