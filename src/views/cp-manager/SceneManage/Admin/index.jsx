/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-4
 * @LastEditors: zhenwangYang
 * @Description: 后台配置
 */
import { saveSceneSetting } from '@/services/cp-manager'
import { ProFormSwitch } from '@ant-design/pro-form'
import {
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Row,
  Select,
  Space,
} from 'antd'
import { useState } from 'react'
import { connect } from 'react-redux'

import { platform, platformEnum } from '@/utils'
import { isCanOption } from '@/utils/member'
import CommonHistoryList from '@/views/cp-manager/Components/SceneHistoryList'
import AuthWrapper from '@/components/AuthWrapper/index'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}
const itemLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}
const { TextArea } = Input
const { Option } = Select

const Details = (props) => {
  const { details, eventPointSelect, type, goto, roles } = props
  const isView = type === 'view'
  const [ruleEnable, setRuleEnable] = useState(details?.isCompleteAllAttributes || false)
  const [form] = Form.useForm()
  /**
   * 保存
   * @param {*} values
   */
  const submit = async (values) => {
    await handleSubmit(values)
  }
  const handleSubmit = async (values) => {
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    let res = await saveSceneSetting({
      ...values,
      id: details?.id,
      isCompleteAllAttributes: ruleEnable,
    })
    // Loading.hide()
    if (res.code === '0') {
      message.success('保存成功')
      goto('/cp-manager/scene-manage')
    }
  }

  return (
    <div>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          isDefaultScenes: details?.isDefaultScenes == true,
          isCompleteAllAttributes: details?.isCompleteAllAttributes,
        }}>
        <Card title="功能信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select placeholder="只能搜索不能录入" showSearch disabled={true}>
                  {eventPointSelect.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.value}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="场景中文名"
                name="sceneName"
                rules={[{ required: true, message: '请输入场景中文名' }]}>
                <Input placeholder="请输入场景中文名" disabled={true} />
              </FormItem>

              <FormItem label="场景版本:" name="sceneVersion" className='hidden'>
                <Input placeholder="场景版本" hidden />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="场景英文名"
                name="sceneCode"
                rules={[
                  { required: true, message: '请输入场景英文名' },
                  // { validator: checkQualifiedCp },
                ]}>
                <Input placeholder="请输入场景英文名" disabled={true} />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="超时时间"
                name="timeout"
                rules={[{ required: true, message: '请输入超时时间' }]}>
                <InputNumber
                  placeholder="请输入超时时间(单位ms)"
                  min={0}
                  max={60000}
                  style={{ width: '100%' }}
                  disabled={isView}
                />
              </FormItem>
            </Col>
            <AuthWrapper auth="B00000159">
              <Col span={8}>
                <FormItem
                  label="流量比例"
                  name="flowRatio"
                  rules={[{ required: true, message: '请输入流量比例' }]}>
                  <InputNumber
                    placeholder="请输入流量比例"
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                    disabled={isView}
                  />
                </FormItem>
              </Col>
            </AuthWrapper>
            <AuthWrapper auth="B00000160">
              {/* {platform == platformEnum.NSE && ( */}
              <Col span={8}>
                <FormItem
                  label="Trip流量比例"
                  name="tripFlowRatio"
                  rules={[{ required: true, message: '请输入Trip流量比例' }]}>
                  <InputNumber
                    placeholder="请输入Trip流量比例"
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                    disabled={isView}
                  />
                </FormItem>
              </Col>
            </AuthWrapper>
            {/* <AuthWrapper auth="B00000255">
              <Col span={8}>
                <FormItem label="补齐全量属性" name="isCompleteAllAttributes">
                  <Checkbox
                    disabled={isView}
                    checked={ruleEnable}
                    onChange={() => setRuleEnable(!ruleEnable)}>
                    启用
                  </Checkbox>
                </FormItem>
              </Col>
            </AuthWrapper> */}

            <Col span={8}>
              <ProFormSwitch
                name="isAutoComplete"
                layout="vertical"
                label="异步自动补齐"
                disabled={isView}
                fieldProps={{
                  checkedChildren: '启用',
                  unCheckedChildren: '停用',
                }}
              />
            </Col>
            {/* {platform == platformEnum.NSE && <Col span={8}></Col>} */}
            <AuthWrapper auth="B00000162">
              <Col span={8}>
                <ProFormSwitch
                  name="isForwardVerifyFlow"
                  layout="vertical"
                  label="新老引擎验证转发"
                  disabled={isView}
                  fieldProps={{
                    checkedChildren: '启用',
                    unCheckedChildren: '停用',
                  }}
                />
              </Col>
            </AuthWrapper>
            {/* <AuthWrapper auth="B00000161">
              <Col span={8}>
                <FormItem
                  label="旁路流量比例"
                  name="bypassRatio"
                  rules={[{ required: true, message: '请输入' }]}>
                  <InputNumber
                    placeholder="请输入"
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                    disabled={isView}
                  />
                </FormItem>
              </Col>
            </AuthWrapper> */}
            <AuthWrapper auth="B00000161">
              {/* {platform == platformEnum.NSE && ( */}
              <Col span={8}>
                <FormItem
                  label="旁路笔数上限（每分钟）"
                  name="bypassQpm"
                  rules={[{ required: true, message: '请输入' }]}>
                  <InputNumber
                    placeholder="请输入"
                    // min={0}
                    // max={100}
                    // formatter={(value) => `${value}%`}
                    // parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                    disabled={isView}
                  />
                </FormItem>
              </Col>
            </AuthWrapper>
            {type === 'edit' && (
              <Col span={16}>
                <FormItem
                  label="变更描述"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  {...itemLayout}>
                  <TextArea placeholder="请输入" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            )}
          </Row>
        </Card>

        {!isView && (
          <div className="details_footer">
            <div className="details_footer_left"></div>
            <Space size={'large'}>
              <Button type="primary" htmlType="submit">
                提交
              </Button>
              <Button
                onClick={() => {
                  goto('/cp-manager/scene-manage')
                }}>
                关闭
              </Button>
            </Space>
          </div>
        )}
      </Form>

      {isView && (
        <div>
          <CommonHistoryList
            ruleNo={details?.sceneCode}
            editAuth={isCanOption(roles, ['scene_setting:edit', 'B00000014'])}
          />
        </div>
      )}
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect },
  } = state.common
  return { eventPointSelect }
}
export default connect(mapStateToProps)(Details)
