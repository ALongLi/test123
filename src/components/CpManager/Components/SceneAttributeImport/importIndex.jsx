// import { getNSEFetchUrl } from '@/config'
// import { getEnv } from '@/utils'
import { Form, Modal, Typography } from 'antd'
import React from 'react'
import SceneAttributeUploader from './uploaderIndex'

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

// /**
//  * 获取模板的url
//  * @param {url} u
//  * @returns
//  */
// const getTemplateUrl = (u) => {
//   let env = getEnv({});
//   return getNSEFetchUrl(env, u);
// }

function SceneAttributeImport(props) {
  const { importVisible, setImportVisible, reload, sceneCode, sceneVersion } = props
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  return (
    <Modal
      title="场景属性导入"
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
                    <Form.Item
                      name="upload"
                      label="文件上传"
                      valuePropName="fileList"
                      getValueFromEvent={normFile}
                      extra="">
                      <SceneAttributeUploader
                        url={'sceneContract/batchImportAttribute'}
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
        <div style={{}}> 提示：请先将最新的修改保存后再使用该功能。</div>
      </Text>
    </Modal>
  )
}
export default SceneAttributeImport
