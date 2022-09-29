//视图使用范围枚举
export const dvScopeType = {
  ATTRIBUTE: '属性',
  FEATURE: '特征',
  ATTRIBUTE_AND_FEATURE: '属性和特征',
}
//视图数据源枚举
export const dvDataSource = {
  customer: '自定义数据源',
  test: '测试数据源',
}
//视图类型枚举
export const dvViewType = {
  widthView: '宽表视图',
  bwlistView: '名单视图',
}
export const typeOpt = [
  {
    value: 'STRING',
    label: '字符串',
  },
  {
    value: 'DOUBLE',
    label: '浮点数',
  },
  {
    value: 'LONG',
    label: '整数',
  },
  {
    value: 'BOOLEAN',
    label: '布尔',
  },
]

export const valueTypeEnum = {
  ATTRIBUTE: '属性',
  CONSTANT: '常量',
  MAP: 'MAP',
}