import { isQualified } from '@/utils/common'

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

export const check = (rule, value, callback) => {
  if (!value) {
    return Promise.reject('请输入参数！')
  }

  let msg = ''
  if (!value || !value.paramName || !value.paramName.trim()) {
    msg += '参数名不可为空！ '
  }
  if (value && !isQualified(value.paramName)) {
    msg += '参数名必须由小写字母、数字、下划线组成！ '
  }
  if (!value.paramDesc) {
    msg += '参数描述不可为空！ '
  }
  if (!value.dataType || !value.dataType.trim()) {
    msg += '数据类型不可为空！ '
  }
  if (value.dataType === 'FIX' && (!value.fixValues || !value.fixValues.trim())) {
    msg += '固定值不可为空！ '
  }
  if (!msg) {
    return Promise.resolve()
  } else {
    return Promise.reject(msg)
  }
}
