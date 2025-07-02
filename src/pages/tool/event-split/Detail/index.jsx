import { Button, Card, Col, Form, Input, message, notification, Row, Select, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, {
  ProFormDependency,
  ProFormDigit,
  ProFormGroup,
  ProFormList,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

import { Expression } from '@/components'
import { withNavigation } from '@/components/BasePage'
import { getEventSplitDetail, saveEventSplit } from '@/services/event-split'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { useAsyncEffect, useLockFn } from 'ahooks'
import { useSelector } from 'react-redux'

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
function Detail({ goto, query }) {
  const { ruleNo, ruleVersion, type } = query
  const [form] = Form.useForm()

  const formRef = useRef()

  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite || {})

  const { writeList = [] } = eventPointWrite

  const [details, setDetails] = useState({})

  useAsyncEffect(async () => {
    if (ruleNo) {
      const { body } = await getEventSplitDetail({
        configNo: ruleNo,
        version: ruleVersion,
      })
      setDetails(body)
      const condition = convertStrToExpression(body?.condition)
      formRef.current?.setFieldsValue({
        ...body,
        condition,
        condition_expr: condition.expr,
        condition_condition: condition.conditions,
        configNo: type === 'copy' ? `${body?.configNo}_copy` : body?.configNo,

        resultMergeFields: body?.resultMergeFields?.map((v) => ({ value: v })) || [],
      })
    }
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = useLockFn(async (values) => {
    if (type == 'copy') delete details.id
    const res = await saveEventSplit({
      ...details,
      ...values,
      condition: convertExpressionToStr(values?.condition),
      resultMergeFields: values?.resultMergeFields?.map((v) => v.value) || [],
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
                  disabled={type === 'edit'}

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
                disabled={type === 'edit'}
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
              dynamic_split: '动态拆分(需指定拆分list)',
              // 3: '拆固定数量',
            }}
            rules={[{ required: true, message: '请选择' }]}></ProFormSelect>

          <ProFormText
            name="splitFieldPath"
            label="拆分字段取值(需为list)"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          />

          <ProFormList
            name="splitFieldMapping"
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
          {/* <ProFormText
            name="splitPrimaryKey"
            label="拆分后结果唯一标记位"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          /> */}
          {/* <ProForm.Item name="resultMergeFields" label="结果合并字段">
            <TagList />
          </ProForm.Item> */}

          <ProFormSelect
            name="resultMergeType"
            label="返回结果明细"
            fieldProps={{
              options: [
                {
                  label: '不返回',
                  value: 0,
                },
                {
                  label: '默认返回list(MAP)',
                  value: 1,
                },
                {
                  label: '指定返回路径(list拼接)',
                  value: 2,
                },
              ],
            }}
            rules={[{ required: true, message: '请选择' }]}></ProFormSelect>

          <ProFormDependency name={['resultMergeType']}>
            {({ resultMergeType }) => {
              if (resultMergeType == '1') {
                return (
                  <>
                    <ProFormText
                      name="resultMergePrimaryKey"
                      label="拆分后结果唯一标记位"
                      rules={[{ required: true, message: '不能为空' }]}
                    />
                  </>
                )
              } else if (resultMergeType == '2') {
                return (
                  <>
                    <ProFormText
                      name="resultMergePath"
                      label="指定返回路径(list拼接)"
                      placeholder="例：finalResult.***"
                      rules={[
                        { required: true, message: '不能为空' },
                        {
                          validator(_, value) {
                            if (value && /\s/.test(value)) {
                              return Promise.reject(new Error('空格不允许输入,请检查'))
                            }
                            return Promise.resolve()
                          },
                        },
                      ]}
                    />
                  </>
                )
              }
            }}
          </ProFormDependency>

          {type == 'edit' && (
            <Col span={24}>
              <ProFormTextArea
                label="变更描述:"
                name="comment"
                placeholder="请输入变更描述"
                rules={[{ required: true, message: '请输入变更描述' }]}
                rows={4}
                maxLength={256}
              />
            </Col>
          )}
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
