/*
 * @Author: ziqian.wang
 * @Date: 2021/8/18
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import { Input, message, Modal, Table } from 'antd'
import ModalView from '@/components/Modal'
import { InfoView } from '@/components/Confirm'
import { convertExpressionToStr } from '@/utils/expression'
import { requestNSE as request } from '@/config/request'

const { TextArea } = Input

export const testModalShow = (values, testFn) => {
  const textAreaRef = React.createRef()
  ModalView.show({
    title: '表达式测试',
    okText: '测试',
    width: '35%',
    content: <TextArea ref={textAreaRef} rows={8} placeholder="请输入JSON格式的测试数据" />,
    onOk: () => testModalOk(values, textAreaRef.current.resizableTextArea.textArea.value, testFn),
  })
}

const defaultTest = async (values, data) => {
  const { body } = await request({
    url: 'expression/complex/test',
    param: {
      expr: convertExpressionToStr(values),
      data,
    },
    showMsg: true,
  })
  return body
}

const testModalOk = async (values, data, testFn) => {
  let body
  try {
    body = await (testFn ? testFn(values, data) : defaultTest(values, data))
  } catch (error) {
    message.error('测试失败')
    return
  }
  if (!body) return

  Modal.info({
    // width: 1000,
    icon: null,
    title: '测试结果： ' + String(body?.finalResult),
    content: (
      <pre>
        <code>{JSON.stringify(body?.conditionResults, null, 2)}</code>
      </pre>
    ),
  })
}

export const getDefaultLayout = (layout) => {
  const formItemLayout = layout
    ? layout
    : {
      labelCol: {
        xs: { span: 3 },
        sm: { span: 1 },
      },
      wrapperCol: {
        xs: { span: 21 },
        sm: { span: 23 },
      },
    }
  return formItemLayout
}

export const getDefaultLayoutWithOutLabel = (formItemLayout) => {
  const formItemLayoutWithOutLabel = {
    wrapperCol: {
      xs: { span: formItemLayout.wrapperCol.xs.span, offset: formItemLayout.labelCol.xs.span },
      sm: { span: formItemLayout.wrapperCol.sm.span, offset: formItemLayout.labelCol.sm.span },
    },
  }
  return formItemLayoutWithOutLabel
}

export const addRow = (onChange, add, value, index) => {
  if (index != undefined) {
    add({}, index + 1)
  } else {
    add()
  }

  if (!value?.conditions) {
    value.conditions = []
  } else if (index != undefined) {
    value.conditions.splice(index + 1, 0, {})
  } else {
    value.conditions.push({})
  }

  onChange(value)
}

export const removeRow = (onChange, remove, field, value, index) => {
  remove(field.name)

  if (!value.conditions) {
    value.conditions = []
  } else {
    value.conditions.splice(index, 1)
  }

  onChange(value)
}

export const initValue = (value, defaultValue) => {
  if (defaultValue && !value) {
    value = { ...defaultValue }
  } else if (!value) {
    value = {
      expr: '',
      conditions: [],
    }
  } else if (!value.expr) {
    value.expr = ''
  } else if (!value.conditions) {
    value.conditions = []
  }
  return value
}

export const onConditionChange = (val, index, value, onChange) => {
  value.conditions[index] = { ...val }
  onChange(value)
}

export const onExprChange = (val, value, onChange) => {
  value.expr = val
  onChange(value)
}
