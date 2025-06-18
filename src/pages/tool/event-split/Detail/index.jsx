import { Button, Card, Col, Form, message, notification, Row, Select, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, {
  ProFormDigit,
  ProFormGroup,
  ProFormList,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

import { create, edit, view } from '@/services/func'
import { querystring } from '@ctrip/nfes-util'

import { Expression } from '@/components'
import { withNavigation } from '@/components/BasePage'
import { useAsyncEffect, useLockFn } from 'ahooks'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { saveEventSplit } from '@/services/event-split'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'

const layout = {
  labelCol: {
    flex: '200px',
  },
  wrapperCol: {
    span: 10,
  },
}

const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()

  const formRef = useRef()

  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite || {})

  const { writeList = [] } = eventPointWrite

  const [details, setDetails] = useState({
    useContextClass: false,
  })

  useAsyncEffect(async () => {
    const ruleNo = searchParams.get('ruleNo')
    if (ruleNo) {
      const { body } = await view({
        ruleNo,
        ruleVersion: searchParams.get('ruleVersion'),
      })
      form.setFieldsValue({ ...body, comment: '' })
    }
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = useLockFn(async (values) => {
    debugger
    const res = await saveEventSplit({
      ...values,
      condition: convertExpressionToStr(values?.condition),
    })

    // return
    if (res.code === '0') {
      message.success('保存成功')
      goto('/tool/event-split')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  })

  // done()

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          condition: convertStrToExpression(details?.condition),
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProForm.Item
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  // mode="multiple"
                >
                  {writeList?.map((v) => {
                    return (
                      <Select.Option key={v.key} value={v.code}>
                        {v.desc}
                      </Select.Option>
                    )
                  })}
                </Select>
              </ProForm.Item>
            </Col>

            <Col span={24}>
              <ProFormText
                name="configNo"
                label="配置名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormDigit
                name="priority"
                label="优先级"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormTextArea
                label="备注信息:"
                name="remark"
                placeholder="请输入备注"
                rows={4}
                maxLength={256}
              />
            </Col>
          </Row>
        </Card>
        <Card title="拆分条件">
          <ProForm.Item name="condition" {...formItemLayout}>
            <Expression title="" name="condition" type={type} />
          </ProForm.Item>
        </Card>

        <Card title="拆分字段映射配置">
          <ProFormSelect
            name="splitType"
            label="拆分逻辑"
            valueEnum={{
              2: '动态拆分(需指定拆分list)',
              3: '拆固定数量',
            }}
            rules={[{ required: true, message: '请选择' }]}></ProFormSelect>

          <ProFormText
            name="splitFieldPath"
            label="拆分字段取值(需为list)"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          />

          <ProFormList
            name="eventPointConfigs"
            label="映射配置"
            // rules={[{ required: true, message: '这是必填项' }]}
            copyIconProps={false}
            creatorButtonProps={{
              creatorButtonText: '添加一组映射',
              style: { width: '200px' },
              disabled: type == 'view',
            }}
            // deleteIconProps={{
            //   Icon: CloseCircleOutlined,
            //   tooltipText: '删除',
            // }}
            // {...layout}
          >
            <ProFormGroup key="group">
              <ProFormText
                name="sourceFieldPath"
                label="原始请求路径"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
              <ProFormText
                name="targetFieldPath"
                label="拆分后路径"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </ProFormGroup>
          </ProFormList>
          <ProFormText
            name="splitPrimaryKey"
            label="拆分后结果唯一标记位"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          />
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/feature-manage/func')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
