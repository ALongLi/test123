import React from 'react'
import { Modal, Form, Button } from 'antd'
import MergeDataUploader from './uploaderIndex'
import { getNSEFetchUrl } from '@/config'
import { getEnv } from '@/utils'
import { Typography } from 'antd'

const { Text } = Typography
const FormItem = Form.Item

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
  let env = getEnv({})
  return getNSEFetchUrl(u)
}

function MergeDataImport(props) {
  const { importVisible, setImportVisible, reload, sceneCode } = props
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  return (
    <Modal
      title="数据合并导入"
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
                          href={getTemplateUrl('static/数据合并导入模板.xlsx')}
                          download="文件模板">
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
                      <MergeDataUploader
                        url={'sceneContract/batchImportMergeData'}
                        params={{ sceneCode: sceneCode }}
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
      <Text type="danger">
        <div> 提示：请先将最新的修改保存后再使用该功能。</div>
      </Text>
    </Modal>
  )
}
export default MergeDataImport
