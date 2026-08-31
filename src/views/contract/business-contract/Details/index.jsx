import React, { useState, useRef } from 'react'
import { useSelector } from 'react-redux'
import { Form, Card, Row, Col, Select, Input, Space, Button, message, Modal, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
const { TextArea } = Input
import { save, exportContract, jsonParse } from '@/services/business-contract'
import styles from './index.module.scss'
import ProForm from '@ant-design/pro-form'
import { generateUUID } from '@/utils'
import { getNSEFetchUrl } from '@/config'
import { EditTableBus } from '../../component'
import MyEditor from '@/components/MyEditor'
import { v4 as uuidv4 } from 'uuid'
// import './index.ctc.css'

const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
function processFields(fields, level = 0) {
  return fields.map((field) => {
    const { configNo, children, ...rest } = field
    const processed = {
      id: uuidv4(),
      level, // 添加层级字段
      ...rest,
    }

    // 递归处理子字段时层级+1
    if (children?.length) {
      processed.children = processFields(children, level + 1)
    }
    return processed
  })
}

const Details = (props) => {
  const { query, goto } = props
  const { type, epNo = '' } = query
  const [details, setDetail] = useState(props.details)
  const [isModalOpen, setIsOpen] = useState(false)
  const [fileList, setFileList] = useState([])
  const [param, setParam] = useState(() => {
    let tmp = { input: [], output: [] }
    if (type == 'edit') {
      details.fields?.forEach((item) => {
        if (item.validateType == 'REQUEST') {
          tmp.input.push(item)
        } else {
          tmp.output.push(item)
        }
      })
    } else if (type == 'copy') {
      tmp.input = processFields(details.fields?.requestFieldList || [])
      tmp.output = processFields(details.fields?.responseFieldList || [])
    }
    return tmp
  })
  const [form] = Form.useForm()
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
  // 契约-入参信息
  const inputTableRef = useRef()
  // 契约-出参信息
  const outputTableRef = useRef()
  const areaRef = useRef()

  const submit = async () => {
    const values = form.getFieldsValue()
    if (type == 'edit' && !values.comment) {
      message.error('变更描述不可为空')
    }
    await form.validateFields()
    const inputCheck = await inputTableRef?.current?.checkForm()
    const outputCheck = await outputTableRef?.current?.checkForm()
    const inputRow = inputTableRef.current.getTableData() || []
    const outputRow = outputTableRef.current.getTableData() || []
    // name/path 属性的空格
    const trimProperties = (obj) => {
      if (obj.name && typeof obj.name === 'string') obj.name = obj.name.trim()
      if (obj.path && typeof obj.path === 'string') obj.path = obj.path.trim()
      return obj
    }
    const processedInput = inputRow.map(trimProperties)
    const processedOutput = outputRow.map(trimProperties)
    const param = {
      addOrUpdate: processedInput.concat(processedOutput),
      ...values,
    }
    const result = await save(param, type) //test
    if (result.code == '0') {
      Modal.info({
        title: '保存结果',
        content: '保存成功',
        onOk: () => {
          goto('/business-contract/contract-list')
        },
      })
    }
  }
  const exportContr = async () => {
    const epNo = form.getFieldValue('epNo')
    if (!epNo) {
      message.error('请先选择接入点')
      return
    }
    const result = await exportContract({ epNo })
  }
  const serviceUrl = getNSEFetchUrl(`bizContract/importJson?epNo=${epNo}`)
  const uploadProps = {
    name: 'jsonFile',
    action: serviceUrl,
    withCredentials: true,
    headers: {
      ...window.cusReqHeads,
    },
    onRemove: (file) => {
      const index = fileList.indexOf(file)
      const newFileList = fileList.slice()
      newFileList.splice(index, 1)
      setFileList(newFileList)
    },
    beforeUpload: (file) => {
      let pattern = /^.*\.(?:json)$/i
      let fileType = pattern.test(file.name)
      const isLt20M = file.size / 1024 / 1024 < 20
      if (!fileType) {
        message.error(`${file.name} 不是json文件`)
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
    maxCount: 1,
    onChange(info) {
      if (info.file.status === 'done') {
        const res = info.file.response

        if (res.code === '0' && res.success) {
          Modal.success({
            title: '导入成功',
            content: <div>导入成功</div>,
          })
          let input = [],
            output = []
          res.body.map((item) => {
            if (item.validateType == 'REQUEST') {
              input.push(item)
            } else {
              output.push(item)
            }
          })
          const { newdata, ids, expandIds } = loopDataForimport(input)
          const {
            newdata: outData,
            ids: outIds,
            expandIds: outExpandIds,
          } = loopDataForimport(output)
          inputTableRef.current.update(newdata, ids, expandIds)
          outputTableRef.current.update(outData, outIds, outExpandIds)
        } else {
          Modal.warning({
            title: '导入失败',
            content: <div>{res.message}</div>,
            afterClose: {},
          })
        }
        //reload()
      } else if (info.file.status === 'error') {
        message.error(`文件上传失败`)
      }
      //const file = info.file
      // if (file) {
      //   const reader = new FileReader()
      //   // 读取文件完成后的回调函数
      //   let res={}
      //   reader.onload = function (e) {
      //     const content = e.target.result
      //     const res = JSON.parse(content)

      //     let input=[],output=[]
      //     res.map((item)=>{
      //       if(item.validateType=='REQUEST'){
      //         input.push(item)
      //       }else{
      //         output.push(item)
      //       }
      //     })
      //     inputTableRef.current.update(input)
      //     outputTableRef.current.update(output)
      //   }
      //   // 读取文件为文本
      //   reader.readAsText(file)
      // } else {
      //   console.log('No file selected')
      // }
    },
  }
  const loopDataForimport = (data) => {
    let ids = [],
      expandIds = []
    const loopData = (data, level = 0) => {
      return data.map((item) => {
        const id = item.id || `add_${generateUUID()}` //没有ID给它生成一个
        ids.push(id)
        if (item.children?.length > 0) {
          expandIds.push(id)
          const newChildren = loopData(item.children, level + 1)
          return {
            ...item,
            id,
            level: item.level ?? level,
            required: item.required ? 'Y' : 'N',
            children: newChildren,
          }
        }
        return {
          ...item,
          id,
          level: item.level ?? level,
          required: item.required ? 'Y' : 'N',
          children: null,
        }
      })
    }
    const newdata = loopData(data)
    return {
      newdata,
      ids,
      expandIds,
    }
  }
  return (
    <div className={styles.fmDetails}>
      <ProForm
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        form={form}
        {...layout}
        initialValues={{
          ...details,
          desc: type === 'copy' ? `${details.desc || ''}_copy` : details.desc,
        }}
        onFinish={submit}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type == 'edit'}>
                  {eventPointRead?.readList?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="业务契约描述:"
                name="desc"
                rules={[{ required: true, message: '请输入业务契约描述' }]}>
                <TextArea placeholder="请输入业务契约描述" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        {(type === 'edit' || type === 'add') && (
          <Card className="flex justify-right">
            <Button
              type="primary"
              className="mr10"
              onClick={() => {
                setIsOpen(true)
              }}>
              报文导入
            </Button>
            <Button type="primary" className="mr10" onClick={exportContr}>
              契约导出
            </Button>
            <Upload {...uploadProps}>
              <Button type="primary" icon={<UploadOutlined />}>
                契约导入
              </Button>
            </Upload>
          </Card>
        )}
        <Col span={24}>
          <Card title={'契约入参'}>
            <EditTableBus
              tableRef={inputTableRef}
              validateType="REQUEST"
              query={query}
              fieldsData={param.input}
            />
          </Card>
        </Col>
        <Card title={'契约出参'}>
          <EditTableBus
            tableRef={outputTableRef}
            validateType="RESPONSE"
            query={query}
            fieldsData={param.output}
          />
        </Card>
        <Card title="契约备注">
          <FormItem
            wrapperCol={{
              span: 24,
            }}
            label=""
            name="richTextDesc">
            <MyEditor />
          </FormItem>
        </Card>
        {type === 'edit' && (
          <>
            <Card>
              <Row gutter={16}>
                <Col span={24}>
                  <FormItem
                    label="变更描述:"
                    name="comment"
                    rules={[{ required: true, message: '请输入变更描述' }]}>
                    <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                  </FormItem>
                </Col>
              </Row>
            </Card>
          </>
        )}
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" onClick={submit}>
              保存
            </Button>
            <Button
              type="primary"
              onClick={() => {
                goto('/business-contract/contract-list')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <Modal
        width={'40%'}
        title="报文导入"
        open={isModalOpen}
        destroyOnHidden
        onOk={async () => {
          const epNo = form.getFieldValue('epNo')
          if (!epNo) {
            message.error('请先选择接入点')
            return
          }
          let value = areaRef.current.resizableTextArea.textArea.value
          // value=JSON.parse(value)
          const res = await jsonParse({ epNo, jsonStr: value })
          if (res.code == '0') {
            let inputData = [],
              outputData = []
            res.body.forEach((item) => {
              if (item.validateType == 'REQUEST') {
                inputData.push(item)
              } else {
                outputData.push(item)
              }
            })
            const { newdata, ids, expandIds } = loopDataForimport(inputData)
            const {
              newdata: outData,
              ids: outIds,
              expandIds: outExpandIds,
            } = loopDataForimport(outputData)
            inputTableRef.current.update(newdata, ids, expandIds)
            outputTableRef.current.update(outData, outIds, outExpandIds)
            Modal.success({
              title: '导入成功',
              content: <div>导入成功</div>,
              onOk: () => {
                setIsOpen(false)
              },
            })
          }
          console.log('111', value)
        }}
        onCancel={() => {
          setIsOpen(false)
        }}>
        <TextArea
          ref={areaRef}
          placeholder="请录入eventPoint"
          autoSize={{ minRows: 10, maxRows: 10 }}
        />
      </Modal>
    </div>
  )
}

export default Details
