/* eslint-disable react/no-unknown-property */
/*
 * @Author: zhenwangYang
 * @Date: 2023-4-17
 * @LastEditTime: 2023-4-17
 * @LastEditors: zhenwangYang
 * @Description: 导入在线契约
 */
import React from 'react'
import { Modal, Form, Select, Button, message } from 'antd'
import Uploader from '../Uploader'
import { useSelector } from 'react-redux'
import { CodeEditor } from '@/components/CodeEditor'
import { textImport } from '@/services/cp-manager/contract-business'
const { Option } = Select
const FormItem = Form.Item
const typeOptions = [
  {
    label: 'excel',
    value: 'upload',
  },
  {
    label: '请求报文',
    value: 'message',
  },
]
const formItemLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}
const LINK_TITLE = '风险契约导入模板.xlsx'
// const LINK_URL = 'https://pages.c-ctrip.com/creditcard/risk/template/riskContract.xlsx'
const LINK_URL = '/static/riskContract.xlsx'
function Import(props) {
  const { importVisible, setImportVisible, reload } = props
  const [form] = Form.useForm()
  const eventPointSelect = useSelector((state) => state?.common?.eventPointWrite?.writeList)
  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  const handleSubmit = async () => {
    let vals = await form?.validateFields()
    let res = await textImport({
      epNo: vals?.epNo,
      jsonSample: vals?.jsonSample,
    })
    if (res.code === '0') {
      message.success(res?.message || '导入成功')
      reload()
      setImportVisible(false)
    }
  }
  return (
    <Modal
      title="导入在线契约"
      open={importVisible}
      onOk={handleSubmit}
      width={900}
      destroyOnHidden={true}
      destroyOnClose={true}
      onCancel={() => {
        setImportVisible(false)
      }}>
      <Form
        name="import"
        preserve={false}
        {...formItemLayout}
        form={form}
        initialValues={{
          type: 'upload',
        }}>
        <FormItem label="接入点" name="epNo" rules={[{ required: true, message: '请选择' }]}>
          <Select placeholder="请选择" showSearch>
            {eventPointSelect?.map((item) => {
              return (
                <Option key={item.key} value={item.key}>
                  {item.desc}
                </Option>
              )
            })}
          </Select>
        </FormItem>
        <FormItem
          label="文件类型:"
          name="type"
          rules={[{ required: true, message: '请选择导入类型' }]}>
          <Select placeholder="请选择导入类型" options={typeOptions} />
        </FormItem>
        <FormItem
          shouldUpdate={(prevValues, currentValues) =>
            prevValues.type !== currentValues.type || prevValues.epNo !== currentValues.epNo
          }
          noStyle>
          {({ getFieldValue }) => {
            const levelTypeVal = getFieldValue('type')
            const epNo = getFieldValue('epNo')
            const disabled = !epNo
            switch (levelTypeVal) {
              case 'upload':
                return (
                  <>
                    <FormItem label="文件上传模板" name="template">
                      <Button type="link">
                        <a href={LINK_URL} download="文件上传模板">
                          {LINK_TITLE}
                        </a>
                      </Button>
                    </FormItem>
                    <Form.Item
                      name="upload"
                      label="文件上传"
                      valuePropName="fileList"
                      getValueFromEvent={normFile}
                      rules={[{ required: true, message: '请上传' }]}
                      extra="">
                      <Uploader
                        url={`riskContract/batchImport`}
                        reload={reload}
                        setImportVisible={setImportVisible}
                        params={{
                          epNo,
                        }}
                        disabled={disabled}
                      />
                    </Form.Item>
                  </>
                )

              case 'message':
                return (
                  <Form.Item
                    name="jsonSample"
                    label="报文"
                    extra={
                      <>
                        key默认为在线契约英文名,同步映射为中文名,数据类型按有双引号的定义为字符型,无双引号的数字定义为整数型,无双引号的小数定义为浮点型,无双引号的true/false定义为布尔型。最多支持三层嵌套
                      </>
                    }
                    rules={[{ required: true, message: '请输入' }]}>
                    <CodeEditor side={false} showFooter={false} language="json" />
                  </Form.Item>
                )
            }
          }}
        </FormItem>
      </Form>
    </Modal>
  )
}
export default Import
