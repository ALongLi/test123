export default function lang() {
  const langConf = {
    zh_CN: {
      template_tree_max_level_tips: '已经限制树的最大深度为：',
      pleaseCompleteTheNodeBeingEdited: '请完善当前正在编辑的节点数据！',
      extendedMetadata_same_level_name_cannot_be_added: '同层级已经有同名节点被添加！',
      pleaseInputKeyOrValue: '请至少输入属性名或属性值！',
      pleaseInputKey: '请至少输入属性名！',
      json_format_invalid: '导入的数据不合法！',
      KeyAndValueIsNotAllEmpty: '键名和键值不能都为空！',
      confirm: '确认',
      cancel: '取消',
      addSisterNode: '添加同级节点',
      addSubNode: '添加子节点',
      addYamlNode: 'Yaml输入',
      deleteLevel: '删除节点',
    },
  }

  return (env) => {
    return langConf[env] || langConf['zh_CN']
  }
}
