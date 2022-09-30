export function getDefaultLayout(layout) {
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

export function getDefaultLayoutWithOutLabel(formItemLayout) {
  const formItemLayoutWithOutLabel = {
    wrapperCol: {
      xs: { span: formItemLayout.wrapperCol.xs.span, offset: formItemLayout.labelCol.xs.span },
      sm: { span: formItemLayout.wrapperCol.sm.span, offset: formItemLayout.labelCol.sm.span },
    },
  }
  return formItemLayoutWithOutLabel
}
