/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { useState, useRef } from 'react'
import { Form, Card, notification, Select, Space, Button, message, Input } from 'antd'
import FormReleva from '../../Components/FormReleva'
import { connect } from 'react-redux'
import { save, getSaveSelectOption } from '@/services/cp-manager/data-merge'

import { useAsyncEffect } from 'ahooks'
import './index.scss'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 20,
  },
}
const { TextArea } = Input
const { Option } = Select

export const defaultOption = {
  fields: [],
  scenes: [],
  relatedActions: [],
}
const Details = (props) => {
  const { details, eventPointSelect, eventPointWrite, type, goto, roles, ruleNo, ruleVersion } =
    props
  const [form] = Form.useForm()
  const myGraphRef = useRef()
  const andOrRef = useRef()
  // 缓存-数据合并
  // 数据合并配置保存页面下拉
  const [inputDataSource, setInputDataSource] = useState(defaultOption)
  /**
   * 保存
   * @param {*} values
   */
  const submit = async (values) => {
    const andOrData = await andOrRef.current.getData()
    if (andOrData.code === '-1') {
      notification['warning']({
        message: '条件表达式验证错误',
        description: andOrData?.message || '',
      })
      return false
    }
    await handleSubmit({
      ...values,
      conditionExpression: andOrData.graphJSON,
    })
  }
  const handleSubmit = replaceAndOrSubmit(async (values, replaceStr) => {
    if (replaceStr) {
      andOrRef.current.setData(replaceStr)

      return false
    }
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    let res = await save({
      ...values,
      mergeDataNo: type === 'edit' ? details?.mergeDataNo : undefined,
      id: type === 'edit' ? details?.id : undefined,
    })
    // Loading.hide()
    if (res.code === '0') {
      message.success('保存成功')
      goto('/cp-manager/data-merge')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  })
  /**
   * 接入点变化
   */
  useAsyncEffect(async () => {
    if (details?.epNo) {
      await getSaveSelectOptionFun(details?.epNo)
    }
  }, [])
  const handleCpChange = async (epNo) => {
    if (epNo) {
      form.setFieldsValue({
        cachedFields: [],
        conditionExpression: '',
        relatedFields: [],
        sceneCodes: [],
        validTime: 1,
      })
      await getSaveSelectOptionFun(epNo)
    }
  }
  const getSaveSelectOptionFun = async (epNo) => {
    let res = await getSaveSelectOption({
      epNo,
    })
    if (res.code === '0') {
      const fields =
        res.body?.fields?.map((item) => {
          return {
            value: item?.value,
            label: `${item?.label}|${item?.value}`,
            dataType: item?.fieldDataType,
          }
        }) || []
      const scenes =
        res?.body?.scenes?.map((item) => {
          return {
            label: `${item?.key}-${item?.label}`,
            value: item?.key,
          }
        }) || []
      const relatedActions =
        res?.body?.relatedActions?.map((item) => {
          return {
            label: `${item?.key}-${item?.label}`,
            value: item?.key,
          }
        }) || []
      setInputDataSource({
        fields,
        scenes,
        relatedActions,
      })
    }
  }
  return (
    <div className="cpDetails">
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
        }}>
        <Card title="基本信息">
          <FormItem label="CP点" name="epNo" rules={[{ required: true, message: '请选择CP点' }]}>
            <Select
              style={{ width: 400 }}
              placeholder="请选择"
              showSearch
              onChange={handleCpChange}
              disabled={type === 'view' || type === 'edit'}>
              {eventPointWrite?.writeList?.map((item) => {
                return (
                  <Option key={item.key} value={item.key}>
                    {item.desc}
                  </Option>
                )
              })}
            </Select>
          </FormItem>
        </Card>
        <FormReleva
          title="缓存-数据合并"
          inputDataSource={inputDataSource}
          goto={goto}
          details={details}
          form={form}
          ruleNo={ruleNo}
          getSaveSelectOptionFun={getSaveSelectOptionFun}
          ruleVersion={ruleVersion}
          andOrRef={andOrRef}
          type={type}
        />
        {type === 'edit' && (
          <Card style={{ marginTop: 20 }}>
            <FormItem
              label="变更描述:"
              name="comment"
              rules={[{ required: true, message: '请输入' }]}>
              <TextArea placeholder="请输入" rows={4} maxLength={256} style={{ width: 400 }} />
            </FormItem>
          </Card>
        )}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              提交
            </Button>
            <Button
              onClick={() => {
                goto('/cp-manager/data-merge')
              }}>
              关闭
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect },
    userInfo: { roles },
  } = state.common
  return { eventPointSelect, roles }
}
export default connect(mapStateToProps)(Details)
