import React, { useEffect, useState } from 'react'
import { Input, Select, Card, Button, TreeSelect, Tooltip, Typography, Space, message } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import {
  queryFieldList,
  queryFieldListByName,
  queryFieldListBySameLevel,
} from '@/services/business-contract'
import { generateUUID } from '@/utils'
import './ValidatorInput.scss'

const { TextArea } = Input
const { Text } = Typography

/** 将草稿字段树转成与查询接口一致的结构 */
const normalizeDraftFieldTree = (nodes = []) =>
  (nodes || [])
    .filter((n) => n?.name || n?.path)
    .map((node) => {
      const path = node.path || node.name
      const children = node.children?.length ? normalizeDraftFieldTree(node.children) : undefined
      return {
        name: node.name,
        path,
        type: node.type,
        required: node.required,
        desc: node.desc,
        ...(children?.length ? { children } : {}),
      }
    })

/** 按关键字过滤字段树（命中自身或子节点则保留） */
const filterFieldTreeByKeyword = (nodes = [], keyword = '') => {
  const kw = String(keyword || '')
    .trim()
    .toLowerCase()
  if (!kw) return nodes
  const loop = (list) => {
    const out = []
    ;(list || []).forEach((n) => {
      const children = loop(n.children || [])
      const selfMatch =
        String(n.name || '')
          .toLowerCase()
          .includes(kw) ||
        String(n.path || '')
          .toLowerCase()
          .includes(kw)
      if (selfMatch || children.length) {
        out.push({
          ...n,
          ...(children.length ? { children } : { children: undefined }),
        })
      }
    })
    return out
  }
  return loop(nodes)
}

/** 合并两棵字段树，按 path 去重；同 path 递归合并 children */
const mergeFieldTreesByPath = (base = [], extra = []) => {
  const result = (base || []).map((n) => ({ ...n }))
  const indexByPath = new Map(result.map((n, i) => [n.path, i]))

  ;(extra || []).forEach((node) => {
    const path = node.path || node.name
    if (!path) return
    if (indexByPath.has(path)) {
      const idx = indexByPath.get(path)
      const existing = result[idx]
      result[idx] = {
        ...existing,
        ...node,
        name: existing.name || node.name,
        path,
        children: mergeFieldTreesByPath(existing.children || [], node.children || []),
      }
      if (!result[idx].children?.length) {
        delete result[idx].children
      }
    } else {
      indexByPath.set(path, result.length)
      const next = { ...node, path }
      if (node.children?.length) {
        next.children = mergeFieldTreesByPath([], node.children)
      } else {
        delete next.children
      }
      result.push(next)
    }
  })
  return result
}

// 封装一个带有智能 Tooltip 的 TreeSelect 组件
const SmartTreeSelect = ({
  value,
  onChange,
  placeholder,
  disabled,
  style,
  treeData,
  onFocus,
  onSearch,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false)

  return (
    <Tooltip title={dropdownOpen ? null : value}>
      <TreeSelect
        style={style}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        showSearch
        allowClear
        treeData={treeData}
        onFocus={onFocus}
        onSearch={onSearch}
        treeDefaultExpandAll
        treeNodeLabelProp="displayValue"
        maxTagCount={1}
        dropdownStyle={{ minWidth: 300 }}
        onDropdownVisibleChange={setDropdownOpen}
      />
    </Tooltip>
  )
}

const ValidatorInput = ({
  value = [], // record.validate (校验器实例列表)
  validatorConfigList = [], // record.validatorConfigList (参数值列表)
  onChange, // (newValidate, newValidatorConfigList) => void 回调函数
  validatorList = [], // 所有可用的校验器定义 (enumVal.list.data)
  readOnly = false,
  epNo,
  parentPath,
  validateType,
  fieldQueryFn, // 可选：自定义字段查询函数，返回 { code, body } 格式，body 为树形数据
  draftFields = [], // 当前草稿字段树：用于把新增未落库字段合并进下拉
  pendingOffline = false,
  maxCount, // 可选：校验器数量上限，不传则不限制
  autoCreateDefault = false, // 可选：为空时自动创建一个校验器
}) => {
  const [treeData, setTreeData] = useState([])

  // 加载表达式的树形数据（查询结果 + 草稿新增字段，按 path 去重）
  const treeSelectSearch = async (val) => {
    const keyword = val || ''
    let apiBody = []

    if (fieldQueryFn) {
      const namelist = await fieldQueryFn(keyword)
      if (namelist?.code === '0') {
        apiBody = namelist.body || []
      }
    } else if (keyword) {
      // 原逻辑：无关键字不调接口；有关键字才查
      const namelist = await queryFieldListByName({
        epNo,
        name: keyword,
        path: parentPath ? `${parentPath}.${keyword}` : keyword,
        isOnline: true,
        validateType,
      })
      if (namelist?.code === '0') {
        apiBody = namelist.body || []
      }
    }

    const draftTree = filterFieldTreeByKeyword(normalizeDraftFieldTree(draftFields), keyword)
    const merged = mergeFieldTreesByPath(apiBody, draftTree)

    const loopTree = (data) => {
      return (data || []).map((item) => ({
        ...item,
        label: item.name,
        value: item.path,
        title: (
          <Tooltip title={item.path} placement="left">
            {item.name}
          </Tooltip>
        ),
        displayValue: (
          <div
            style={{
              width: '100%',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}>
            {item.path}
          </div>
        ),
        required: item.required ? 'Y' : 'N',
        children: item.children?.length ? loopTree(item.children) : undefined,
      }))
    }

    setTreeData(loopTree(merged))
  }

  // 初始化加载树形数据（可选，或在聚焦时加载）
  // useEffect(() => { treeSelectSearch('') }, [])

  // 为空时自动补一个校验器，避免用户还要手动点「添加校验器」
  useEffect(() => {
    if (autoCreateDefault && !readOnly && value.length === 0) {
      onChange(
        [{ id: generateUUID(), configNo: undefined }],
        [{ configNo: '', constantParams: [], expressionParams: [] }]
      )
    }
    // 仅在挂载或 value 被清空时触发
  }, [autoCreateDefault, readOnly, value.length])

  const reachedMaxCount = maxCount !== undefined && value.length >= maxCount

  const handleAddValidator = () => {
    if (reachedMaxCount) {
      message.warning(`最多只能添加 ${maxCount} 个校验器`)
      return
    }
    const newValidate = [...value, { id: generateUUID(), configNo: undefined }]
    const newConfigList = [
      ...validatorConfigList,
      { configNo: '', constantParams: [], expressionParams: [] },
    ]
    onChange(newValidate, newConfigList)
  }

  const handleRemoveValidator = (index) => {
    const newValidate = value.filter((_, i) => i !== index)
    const newConfigList = validatorConfigList.filter((_, i) => i !== index)
    onChange(newValidate, newConfigList)
  }

  const handleValidatorChange = (index, newConfigNo) => {
    const newValidate = [...value]
    newValidate[index] = { ...newValidate[index], configNo: newConfigNo }

    const newConfigList = [...validatorConfigList]
    // 校验器类型变更时重置参数
    newConfigList[index] = {
      configNo: newConfigNo,
      constantParams: [],
      expressionParams: [],
    }
    onChange(newValidate, newConfigList)
  }

  const handleParamChange = (validatorIndex, type, paramIndex, val) => {
    const newConfigList = [...validatorConfigList]
    const currentConfig = { ...newConfigList[validatorIndex] }
    const currentParams = [...(currentConfig[type] || [])]

    // 确保数组长度足够
    while (currentParams.length <= paramIndex) {
      currentParams.push('')
    }

    currentParams[paramIndex] = val
    currentConfig[type] = currentParams
    newConfigList[validatorIndex] = currentConfig
    onChange(value, newConfigList)
  }

  const renderTemplate = (validatorDef, validatorIndex) => {
    const { validatorDetailTemplate, params = [] } = validatorDef
    const currentValues = validatorConfigList[validatorIndex] || {
      constantParams: [],
      expressionParams: [],
    }

    // 抽取渲染单个输入框的逻辑
    const renderInput = (type, index, placeholder, labelDesc) => {
      const inputProps = {
        // 属性校验器  placeholder 区分
        placeholder: fieldQueryFn
          ? type == 'expression'
            ? '请输入属性名称'
            : placeholder || '请输入'
          : placeholder || '请输入',
        disabled: readOnly,
        style: { width: '100%' },
      }
      if (type === 'constant') {
        return (
          <div key={`${type}-${index}`} className="param-item">
            <Text className="param-label">{labelDesc}</Text>
            <TextArea
              {...inputProps}
              rows={1}
              value={currentValues.constantParams?.[index] || ''}
              onChange={(e) =>
                handleParamChange(validatorIndex, 'constantParams', index, e.target.value)
              }
            />
          </div>
        )
      } else {
        return (
          <div key={`${type}-${index}`} className="param-item">
            <Text className="param-label">{labelDesc}</Text>
            <SmartTreeSelect
              style={inputProps.style}
              value={currentValues.expressionParams?.[index] || undefined}
              onChange={(val) => handleParamChange(validatorIndex, 'expressionParams', index, val)}
              disabled={readOnly}
              placeholder={inputProps.placeholder}
              treeData={treeData}
              onFocus={() => treeSelectSearch('')}
              onSearch={treeSelectSearch}
            />
          </div>
        )
      }
    }

    if (!validatorDetailTemplate) {
      if (!params || params.length === 0) {
        return <div style={{ color: '#999' }}>该校验器未配置参数</div>
      }

      // 分组参数
      const constantParams = params.filter((p) => p.type === 'constant')
      const expressionParams = params.filter((p) => p.type === 'expression')

      return (
        <div className="grouped-params-container">
          {constantParams.length > 0 && (
            <div className="param-group">
              <div className="param-group-header">
                <div className="param-group-indicator constant" />
                <Text strong className="param-group-title">
                  固定值参数
                </Text>
              </div>
              <Space direction="vertical" style={{ width: '100%' }} size={12}>
                {constantParams.map((param, idx) => {
                  // 注意：handleParamChange需要的是该类型参数数组中的索引
                  // constantParams数组中的idx即为constantParams值数组的索引
                  return renderInput(
                    'constant',
                    idx,
                    param.example || '请输入固定值参数',
                    param.desc || `参数 ${idx + 1}`
                  )
                })}
              </Space>
            </div>
          )}

          {expressionParams.length > 0 && (
            <div className="param-group">
              <div className="param-group-header">
                <div className="param-group-indicator expression" />
                <Text strong className="param-group-title">
                  表达式参数
                </Text>
              </div>
              <Space direction="vertical" style={{ width: '100%' }} size={12}>
                {expressionParams.map((param, idx) => {
                  return renderInput(
                    'expression',
                    idx,
                    param.example || '请选择字段',
                    param.desc || `表达式 ${idx + 1}`
                  )
                })}
              </Space>
            </div>
          )}
        </div>
      )
    }

    // 正则表达式分割占位符，如 {expression0}, {constant1}
    const parts = validatorDetailTemplate.split(/(\{[^}]+\})/g)

    return (
      <div
        className="template-container"
        style={{ lineHeight: '32px', display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        {parts.map((part, partIdx) => {
          if (part.match(/^\{.+\}$/)) {
            // 这是一个占位符
            const key = part.slice(1, -1) // 移除 { }
            // 期望格式: expression0, constant0
            const match = key.match(/^([a-z]+)(\d+)$/i)
            if (match) {
              const typePrefix = match[1] // 'expression' 或 'constant'
              const index = parseInt(match[2], 10)
              // 查找参数定义以获取示例/描述
              // 我们需要按类型过滤参数以找到对应索引的参数
              const typeParams = params.filter((p) => p.type === typePrefix)
              const paramDef = typeParams[index]
              // 标准属性脚本校验器，placeholder 提示词
              const placeholder = fieldQueryFn
                ? paramDef.type == 'expression'
                  ? '请输入属性名称'
                  : paramDef?.example || paramDef?.desc || '请输入'
                : paramDef?.example || paramDef?.desc || '请输入'
              // const placeholder = paramDef?.example || paramDef?.desc || '请输入'
              const labelDesc = paramDef?.desc || ''

              // 在查看模式(readOnly)下，如果使用了validatorDetailTemplate，我们希望展示自然语言
              if (readOnly) {
                const val =
                  typePrefix === 'constant'
                    ? currentValues.constantParams?.[index] || ''
                    : currentValues.expressionParams?.[index] || ''

                // 对于 TreeSelect 的值，可能需要找到对应的 label (可选优化)
                // 这里简单展示 value
                return (
                  <span key={partIdx} style={{ fontWeight: 'bold' }}>
                    {val || '___'}
                  </span>
                )
              }

              return (
                <div
                  key={partIdx}
                  style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    verticalAlign: 'middle',
                    margin: '0 4px',
                  }}>
                  {labelDesc && (
                    <span
                      style={{
                        fontSize: '12px',
                        color: '#8c8c8c',
                        lineHeight: 1.2,
                        marginBottom: 2,
                      }}>
                      {labelDesc}
                    </span>
                  )}
                  {typePrefix === 'constant' ? (
                    <TextArea
                      style={{ width: '150px' }}
                      rows={1}
                      value={currentValues.constantParams?.[index] || ''}
                      placeholder={placeholder}
                      onChange={(e) =>
                        handleParamChange(validatorIndex, 'constantParams', index, e.target.value)
                      }
                      disabled={readOnly}
                    />
                  ) : (
                    <SmartTreeSelect
                      style={{ width: '200px' }}
                      value={currentValues.expressionParams?.[index] || undefined}
                      placeholder={placeholder}
                      onChange={(val) =>
                        handleParamChange(validatorIndex, 'expressionParams', index, val)
                      }
                      disabled={readOnly}
                      treeData={treeData}
                      onFocus={() => treeSelectSearch('')}
                      onSearch={treeSelectSearch}
                    />
                  )}
                </div>
              )
            }
            return <span key={partIdx}>{part}</span>
          } else {
            // 静态文本
            return <span key={partIdx}>{part}</span>
          }
        })}
      </div>
    )
  }

  return (
    <div className="validator-input-list">
      {value.map((item, index) => {
        const configNo = item.configNo
        const validatorDef = validatorList.find((v) => v.configNo === configNo)
        return (
          <Card
            key={item.id || index}
            size="small"
            className="validator-card"
            title={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ marginRight: 8, fontSize: 14 }}>校验器:</span>
                {readOnly ? (
                  <span style={{ fontWeight: 500 }}>
                    {validatorDef ? `${validatorDef.configNo}` : configNo}
                  </span>
                ) : (
                  <Select
                    placeholder="请选择校验器"
                    value={configNo}
                    onChange={(val) => handleValidatorChange(index, val)}
                    disabled={readOnly}
                    showSearch
                    optionLabelProp="valueLabel"
                    filterOption={(input, option) =>
                      (option?.searchLabel ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    style={{ width: '400px' }}
                    options={validatorList.map((v) => {
                      const labelText = `${v.configNo} - ${v.desc}`
                      return {
                        value: v.configNo,
                        valueLabel: (
                          <Tooltip title={labelText} placement="left">
                            <div
                              style={{
                                width: '100%',
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                                textOverflow: 'ellipsis',
                              }}>
                              {labelText}
                            </div>
                          </Tooltip>
                        ),
                        searchLabel: labelText,
                        label: (
                          <Tooltip title={labelText} placement="left">
                            <div
                              style={{
                                width: '100%',
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                                textOverflow: 'ellipsis',
                              }}>
                              {labelText}
                            </div>
                          </Tooltip>
                        ),
                      }
                    })}
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
              </div>
            }
            extra={
              !readOnly && (
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemoveValidator(index)
                  }}
                />
              )
            }
            style={{ marginBottom: 12 }}>
            {validatorDef ? (
              <div className="validator-template-area">{renderTemplate(validatorDef, index)}</div>
            ) : (
              <div style={{ color: '#999', padding: '12px 0', textAlign: 'center' }}>
                请选择校验器以配置规则
              </div>
            )}
          </Card>
        )
      })}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {!readOnly && !pendingOffline && !reachedMaxCount && (
          <Button type="dashed" block onClick={handleAddValidator} icon={<PlusOutlined />}>
            添加校验器
          </Button>
        )}
      </div>
    </div>
  )
}

export default ValidatorInput
