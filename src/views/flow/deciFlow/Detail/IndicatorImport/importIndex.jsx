import React, { useState, useEffect } from 'react'
import { Modal, Form, Select, Button } from 'antd'
import MergeDataUploader from './uploaderIndex'
import { getNSEFetchUrl } from '@/config'
import { getEnv, getSSOKey, getAuthDomainKey, isServer } from '@/utils'
import { Space, Typography } from 'antd';

const { Text, Link } = Typography;
const FormItem = Form.Item
const typeOptions = [

]
const formItemLayout = {
  labelCol: {
    span: 6,
  },
  wrapperCol: {
    span: 14,
  },
}

/**
 * 获取模板的url
 * @param {url} u 
 * @returns 
 */
const getTemplateUrl = (u) => {
  let env = getEnv({});
  return getNSEFetchUrl(env, u);
}

function IndicatorImport(props) {
  const { importVisible, setImportVisible, reload,flowNo } = props
  const normFile = (e) => {
    
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  return (
    <Modal
      title="指标导入"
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
          shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          noStyle>
          {({ getFieldValue }) => {
            const levelTypeVal = getFieldValue('type')
            switch (levelTypeVal) {
              case 'upload':
                return (
                  <>
                  
                    <FormItem label="文件模板" name="template">
                      <Button type="link">
                        <a
                          href={'/static/指标导入模板.xlsx'}>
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
                      <MergeDataUploader url={"masterDecisionFlow/batchImportIndicator"} params={{"flowNo":flowNo}} setImportVisible={setImportVisible} />
                    </Form.Item>
                  </>
                )

              case 'dict':
                return null
            }
          }}
        </FormItem>
      </Form>
      <Text type="danger"><div> 提示：请先将最新的修改保存后再使用该功能。</div></Text>
    </Modal>
  )
}
export default IndicatorImport
