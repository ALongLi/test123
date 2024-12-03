import React from 'react'
import { Modal, Form, Select, Button } from 'antd'
import Uploader from '@/views/FeatureManage/Components/Uploader'
import { platform, platformEnum } from '@/utils'
import { useRouteLoaderData } from 'react-router-dom'
const FormItem = Form.Item
const typeOptions = [
  // {
  //   label: '接入平台-属性字典',
  //   value: 'dict',
  // },
  {
    label: '文件上传',
    value: 'upload',
  },
]

const typeFeatureTypeSC = [
  {
    label: '通用特征模板',
    value: 'common',
  },
  // {
  //   label: '决策表特征',
  //   value: 'decision_table',
  // },
]
const formItemLayout = {
  labelCol: {
    span: 6,
  },
  wrapperCol: {
    span: 14,
  },
}
function Import(props) {
  console.log('props特征导入', props)
  const { importVisible, setImportVisible, reload } = props
  const tenantDomain = useRouteLoaderData('root-layout')
  console.log('平台tenantDomain', tenantDomain)
  const { rsk_tenant_id } = tenantDomain || {}

  // 跟盛爷对了下，特征批量导入里这个决策表导入，是针对老引擎决策表的，跟之前一样，针对所有租户下掉吧
  const typeFeatureType =
    rsk_tenant_id == 'finance'
      ? [
          {
            label: '通用特征模板',
            value: 'common',
          },
          // {
          //   label: 'counter名单库特征',
          //   value: 'counter_list_repo',
          // },
          // {
          //   label: '决策表特征',
          //   value: 'decision_table',
          // },
          {
            label: '宽表特征',
            value: 'maxx',
          },
        ]
      : [
          {
            label: '通用特征模板',
            value: 'common',
          },

          // {
          //   label: '决策表特征',
          //   value: 'decision_table',
          // },
        ]
  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  let featureTypeOption = [{ label: '通用特征模板', value: 'common' }]
  if (platformEnum.NSE == platform) {
    featureTypeOption = typeFeatureType
  } else if (platformEnum.SC == platform) {
    featureTypeOption = typeFeatureTypeSC
  }

  return (
    <Modal
      title="导入特征"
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
          label="导入类型:"
          name="type"
          rules={[{ required: true, message: '请选择导入类型' }]}>
          <Select placeholder="请选择导入类型" options={typeOptions} />
        </FormItem>
        <FormItem
          shouldUpdate={(prevValues, currentValues) =>
            prevValues.featureType !== currentValues.featureType
          }
          noStyle>
          {({ getFieldValue }) => {
            const featureType = getFieldValue('featureType')
            let linkUrl = '',
              linkTitle = ''
            if (featureType == 'counter_list_repo') {
              linkUrl = '/static/名单库特征导入模板.xlsx'
              linkTitle = '名单库特征模板'
            } else if (featureType == 'decision_table') {
              linkUrl = '/static/决策表特征导入模板.xlsx'
              linkTitle = '决策表特征模板'
            } else if (featureType == 'maxx') {
              linkUrl = '/static/变量特征导入模板.xlsx'
              linkTitle = '变量特征模板'
            } else if (featureType == 'common') {
              linkUrl = '/static/特征导入模板1213.xlsx'
              linkTitle = '特征模板'
            }
            return (
              <>
                <FormItem
                  label="特征类型:"
                  name="featureType"
                  rules={[{ required: true, message: '请选择特征类型' }]}>
                  <Select placeholder="请选择特征类型" options={featureTypeOption} />
                </FormItem>
                {linkUrl && (
                  <>
                    <FormItem label="文件上传模板" name="template">
                      <Button type="link">
                        <a href={linkUrl} download="文件上传模板">
                          {linkTitle}
                        </a>
                      </Button>
                    </FormItem>
                    <Form.Item
                      name="upload"
                      label="文件上传"
                      valuePropName="fileList"
                      getValueFromEvent={normFile}
                      extra="">
                      <Uploader
                        url={`feature/batchImport`}
                        params={{ type: featureType }}
                        reload={reload}
                        setImportVisible={setImportVisible}
                      />
                    </Form.Item>
                  </>
                )}
              </>
            )
          }}
        </FormItem>
        <FormItem
          shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          noStyle>
          {({ getFieldValue }) => {
            const levelTypeVal = getFieldValue('type')
            const featureType = getFieldValue('featureType')
            switch (levelTypeVal) {
              case 'upload':
                return <></>

              case 'dict':
                return null
            }
          }}
        </FormItem>
      </Form>
    </Modal>
  )
}
export default Import
