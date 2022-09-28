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

export const addField = (namespace, map, add) => {
    let obj = {
        namespace,
        desc: map[namespace]
    }
    add(obj)
}