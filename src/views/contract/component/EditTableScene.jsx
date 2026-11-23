import React, { useState, useRef, useEffect, useImperativeHandle, useMemo } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Button, message, Tag, Tooltip, AutoComplete, Modal, Checkbox, Select } from 'antd'
import { PlusOutlined, ExpandOutlined, ShrinkOutlined } from '@ant-design/icons'
import { debounce } from 'lodash-es'
import {
  autoMarkFieldsPendingOffline,
  getDetail,
  markFieldsPriority,
  pendingOfflineMark,
} from '@/services/business-contract/bizScene'
import { queryFieldListBySameLevel } from '@/services/business-contract'
// import { contractType } from './config' // Unused
import { queryList } from '@/services/business-contract/validator-configuration'
import { queryFieldListAsTree, getOperatorsV2 } from '@/services/graph/andOrNew'
import {
  getRightValueTypeError,
  NO_RIGHT_VALUE_OPERATORS,
} from '@/components/RuleConfig/rightValueType'

import { generateUUID } from '@/utils'
import ValidatorInput from './ValidatorInput'
import { getFieldTypeEnum } from '@/services/business-contract'
import {
  DragHandle,
  SortableBodyRow,
  TreeTableDndProvider,
  flattenTreeKeys,
  reorderSameLevelTree,
} from './TreeTableDragSort'
import EnumValueMaintain from './EnumValueMaintain'
import ValidatorBranch from './ValidatorBranch'
import './EditTableScene.scss'

const FIELD_NAME_COL_WIDTH = 200
const FIELD_NAME_CELL_PADDING_X = 32
const TREE_INDENT_SIZE = 20
const TREE_INDENT_MARGIN = 10
const TREE_EXPAND_ICON_WIDTH = 24

const FIELD_PRIORITY_OPTIONS = [
  { label: 'P0', value: 'P0' },
  { label: 'P1', value: 'P1' },
  { label: 'P2', value: 'P2' },
  { label: 'P3', value: 'P3' },
]

const getTreeFieldNameStyle = (record) => {
  const level = Number(record?.level) || 0
  const hasChildren = Array.isArray(record?.children) && record.children.length > 0
  const treeOffset = level * TREE_INDENT_SIZE + TREE_INDENT_MARGIN
  const expandOffset = hasChildren ? TREE_EXPAND_ICON_WIDTH : 0

  return {
    '--field-name-col-width': `${FIELD_NAME_COL_WIDTH}px`,
    '--field-name-cell-padding': `${FIELD_NAME_CELL_PADDING_X}px`,
    '--field-name-tree-offset': `${treeOffset}px`,
    '--field-name-expand-offset': `${expandOffset}px`,
  }
}

function Index(props) {
  const {
    type,
    tableRef,
    validateType, //两个值REQUEST、RESPONSE
    value,
    onChange,
    epNo,
    form: contractForm,
    onRefreshFields,
    onSaveBeforeRefresh,
    showBatchPendingOffline = false,
  } = props
  const showPriorityAndPendingOffline = type !== 'add'

  const [dataSource, setDataSource] = useState(value)
  useEffect(() => {
    setDataSource(Array.isArray(value) ? value : [])
  }, [value])
  // 用 ref 始终保存最新的 dataSource，供闭包内读取
  const dataSourceRef = useRef(dataSource)
  useEffect(() => {
    dataSourceRef.current = dataSource
  }, [dataSource])
  const [enumVal, setEnumVal] = useState({ map: {}, list: {} })
  // 只允许单个key进入编辑
  const [editableKey, setEditableKey] = useState(null)
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [fieldTypeEnum, setFieldTypeEnum] = useState([])
  const [hasUserInteracted, setHasUserInteracted] = useState(false) // 标记用户是否已经交互过
  // 每行字段名称的下拉选项（key 为 recordId，value 为选项数组）
  const [fieldNameOptions, setFieldNameOptions] = useState({})
  const [operResult, setOperResult] = useState({})
  const [attrResult, setAttrResult]=useState({})

  // 用 ref 保存最新的 epNo，避免 debounce 闭包捕获旧值
  const epNoRef = useRef(epNo)
  const configNo = contractForm?.getFieldValue('configNo')
  useEffect(() => {
    epNoRef.current = epNo
  }, [epNo])
  const actionRef = useRef()
  const formRef = useRef()
  const deletingRef = useRef(false)
  const [tableForm] = Form.useForm()

  useEffect(() => {
    const fetchFieldTypeEnum = async () => {
      const res = await getFieldTypeEnum()
      if (res.code == '0') {
        const { body } = res
        setFieldTypeEnum(body)
      }
    }
    fetchFieldTypeEnum()
  }, [])


  useEffect(() => {
    const init = async () => {
      //这里用全量数据
      const operResult = await getOperatorsV2()
      let attrResult = { map: {}, list: [] }
      attrResult = await queryFieldListAsTree({
        masterDecisionFlowNo: "",
        replaceConfigMark: false,
        validateType,
        epNo,
        withAppId:true,
        isDraft:true,
        configNo
      })
      setOperResult(operResult)
      setAttrResult(attrResult)
    }
    init()
  }, [epNo])

  const onAdd = async (action, record) => {
    const isAdd = Number(record?.level) < 5
    if (isAdd) {
      setExpandedRowKeys((prev) => [...new Set([...prev, record.id])]) //去重
      await handleAdd(action, record)
    } else {
      message.warning('默认支持最多6层嵌套')
    }
  }
  const handleAdd = async (action, record) => {
    const [list, addId] = loopDataSourceAdd(dataSource, record)
    setDataSource(list)
    // 新建行进入编辑状态
    setEditableKey(addId)
  }
  const recursiveDelete = (data, key, deletedKeys = new Set()) => {
    const result = data
      .map((item) => {
        if (item.id === key) {
          deletedKeys.add(key)
          collectChildKeys(item, deletedKeys)
          return null
        }

        const newItem = JSON.parse(JSON.stringify(item))
        if (newItem.children) {
          newItem.children = recursiveDelete(newItem.children, key, deletedKeys)[0]
          if (newItem.children.length === 0) {
            delete newItem.children
          }
        }
        return newItem
      })
      .filter(Boolean)

    return [result, deletedKeys]
  }

  const findRootConfigNo = (data, targetId) => {
    const traverse = (nodes, parent) => {
      for (const node of nodes) {
        if (node.id === targetId) return parent?.configNo
        if (node.children) {
          const found = traverse(node.children, node)
          if (found) return found
        }
      }
      return null
    }
    return traverse(data, null)
  }

  // 查找目标节点的父节点（用于计算 path：一级节点 name===path；多级节点 path = parentPath.name）
  const findParentNode = (data, targetId) => {
    const traverse = (nodes, parent) => {
      for (const node of nodes) {
        if (node.id === targetId) return parent
        if (node.children) {
          const found = traverse(node.children, node)
          if (found) return found
        }
      }
      return null
    }
    return traverse(data, null)
  }

  function collectChildKeys(node, keys) {
    if (node.children) {
      node.children.forEach((child) => {
        keys.add(child.id)
        collectChildKeys(child, keys)
      })
    }
  }
  const loopDataSourceAdd = (data, record) => {
    const addId = `add_0${Date.now()}`
    const id = record?.id
    const level = record?.level

    const loopDataSource = (nodes) => {
      return nodes.map((item) => {
        // 创建新对象避免引用污染
        const newItem = { ...item }

        if (newItem.id === id) {
          return {
            ...newItem,
            children: [
              ...(newItem.children || []),
              {
                id: addId,
                level: level + 1,
              },
            ],
          }
        }
        if (newItem.children) {
          newItem.children = loopDataSource(newItem.children)

          if (newItem.children.length === 0) {
            delete newItem.children
          }
        }

        return newItem
      })
    }

    return [loopDataSource(data), addId]
  }

  // 计算节点的 path：一级节点 name===path；多级节点 path = parentPath.name
  const computePath = (parentNode, name) => {
    if (!parentNode) return name
    const parentPath = parentNode.path || parentNode.name || ''
    return parentPath ? `${parentPath}.${name}` : name
  }

  // 根据后端返回的字段数据，合并到当前行（自动填充）或标记为新增
  const applyFieldLookupResult = (recordId, inputName, remoteField) => {
    setDataSource((prevData) => {
      const updateNode = (nodes) => {
        return nodes.map((item) => {
          if (item.id === recordId) {
            const parent = findParentNode(prevData, recordId)
            const path = computePath(parent, inputName)
            if (remoteField) {
              // 后端命中已有字段：自动填充
              const merged = {
                ...item,
                name: remoteField.name ?? inputName,
                path: remoteField.path ?? path,
                type: remoteField.type ?? item.type,
                required:
                  remoteField.required ?? item.required,
                desc: remoteField.desc ?? item.desc,
                remark: remoteField.remark ?? item.remark,
                configNo: remoteField.configNo ?? item.configNo,
                validate: (() => {
                  // 优先使用后端返回的 validate
                  if (remoteField.validate !== undefined) return remoteField.validate
                  // 如果后端没返回 validate 但有 validatorConfigList，自动生成 validate 数组
                  if (remoteField.validatorConfigList?.length > 0) {
                    return remoteField.validatorConfigList.map((config) => ({
                      id: generateUUID(),
                      configNo: config.configNo,
                    }))
                  }
                  return item.validate
                })(),
                validatorConfigList:
                  remoteField.validatorConfigList !== undefined
                    ? remoteField.validatorConfigList
                    : item.validatorConfigList,
                jsonFormatted:
                  typeof remoteField.jsonFormatted === 'boolean'
                    ? remoteField.jsonFormatted
                    : item.jsonFormatted,
                priority:
                  remoteField.priority !== undefined
                    ? remoteField.priority
                    : item.priority,
                enumConfig: remoteField.enumConfig ?? item.enumConfig,
                manualInput: false,
                // 后端命中后锁定：字段名称、类型、是否必填 不再允许修改
                locked: true,
              }
              // 同步到编辑表单
              formRef.current?.setRowData?.(recordId, {
                ...merged,
                name: merged.name,
                type: merged.type,
                required: merged.required,
                desc: merged.desc,
                path: merged.path,
                remark: merged.remark,
                validate: merged.validate,
                validatorConfigList: merged.validatorConfigList,
                jsonFormatted: merged.jsonFormatted,
                priority: merged.priority,
                enumConfig: merged.enumConfig,
              })
              return merged
            }
            // 后端未命中：标记此行为新增，解除锁定允许用户继续录入
            return {
              ...item,
              name: inputName,
              path,
              manualInput: true,
              locked: false,
            }
          }
          if (item.children) {
            return { ...item, children: updateNode(item.children) }
          }
          return item
        })
      }
      const next = updateNode(prevData)
      onChange(next)
      return next
    })
  }

  // 防抖调用 queryFieldListBySameLevel 获取下拉选项；每一行独立防抖实例
  const debouncedLookupMapRef = useRef(new Map())
  const getDebouncedLookup = (recordId) => {
    if (!debouncedLookupMapRef.current.has(recordId)) {
      const fn = debounce(async (inputName) => {
        const trimmed = (inputName || '').trim()
        if (!trimmed) {
          setFieldNameOptions((prev) => ({ ...prev, [recordId]: [] }))
          return
        }
        const rootConfigNo = findRootConfigNo(dataSource, recordId)
        const parent = findParentNode(dataSource, recordId)
        const targetPath = computePath(parent, trimmed)
        try {
          const res = await queryFieldListBySameLevel({
            epNo: epNoRef.current,
            name: trimmed,
            isOnline: true,
            validateType,
            path: targetPath,
            rootConfigNo,
          })
          if (res?.code === '0') {
            const list = res.body || []
            // 将接口返回的字段列表转为下拉选项
            const options = list.map((field) => ({
              value: field.name,
              label: `${field.name}${field.desc ? ' - ' + field.desc : ''}${field.type ? ' (' + field.type + ')' : ''}`,
              fieldData: field,
            }))
            setFieldNameOptions((prev) => ({ ...prev, [recordId]: options }))
          } else {
            setFieldNameOptions((prev) => ({ ...prev, [recordId]: [] }))
          }
        } catch (e) {
          setFieldNameOptions((prev) => ({ ...prev, [recordId]: [] }))
        }
      }, 500)
      debouncedLookupMapRef.current.set(recordId, fn)
    }
    return debouncedLookupMapRef.current.get(recordId)
  }

  // 用户从下拉框选择了一个字段：自动填充
  const handleFieldNameSelect = (recordId, value, option) => {
    const fieldData = option?.fieldData
    if (fieldData) {
      applyFieldLookupResult(recordId, fieldData.name, fieldData)
    }
    // 选择后清空下拉选项
    setFieldNameOptions((prev) => ({ ...prev, [recordId]: [] }))
  }

  // 组件卸载时取消所有防抖
  useEffect(() => {
    return () => {
      debouncedLookupMapRef.current.forEach((fn) => fn.cancel?.())
      debouncedLookupMapRef.current.clear()
    }
  }, [])

  // 自动展开逻辑 - 仅在初始化时触发，避免编辑时频繁展开
  useEffect(() => {
    // 如果用户已经手动操作过展开/折叠，就不再自动展开
    if (hasUserInteracted) return

    const shouldAutoExpand = () => {
      // 1. 检查是否只有一个节点
      if (dataSource.length !== 1) return false

      // 2. 检查该节点是否是eventBody
      const eventBodyNode = dataSource[0]
      if (eventBodyNode.name !== 'eventBody') return false

      // 3. 检查是否有子节点 - 通过children数组判断
      const hasChildren = eventBodyNode.children && eventBodyNode.children.length > 0
      if (!hasChildren) return false

      // 4. 检查是否未展开 - 使用 expandedRowKeys 判断
      return !expandedRowKeys.includes(eventBodyNode.id)
    }

    // 只在初始化时自动展开
    if (shouldAutoExpand()) {
      setExpandedRowKeys([dataSource[0].id])
    }
  }, [dataSource, hasUserInteracted, expandedRowKeys])

  const handlePendingOfflineChange = async (record, checked) => {
    const currentRow = {
      ...record,
      ...formRef.current?.getRowData?.(record.id),
    }
    const res = await pendingOfflineMark({
      configNo,
      paths: [currentRow?.path],
      pendingOffline: checked,
    })

    if (res?.code !== '0') {
      message.error(res?.message || (checked ? '设置待下线失败' : '取消待下线失败'))
      return
    }

    const updateDataSource = (data) =>
      data.map((item) => {
        if (item.id === record.id) {
          return {
            ...item,
            pendingOffline: checked,
            priority: checked ? 'P3' : item.priority,
          }
        }
        if (item.children) {
          return {
            ...item,
            children: updateDataSource(item.children),
          }
        }
        return item
      })

    const newDataSource = updateDataSource(dataSource)
    setDataSource(newDataSource)
    onChange(newDataSource)
    formRef.current?.setRowData?.(record.id, {
      pendingOffline: checked,
      priority: checked ? 'P3' : currentRow.priority,
    })
    if (checked && currentRow?.path) {
      const priorityRes = await markFieldsPriority({
        configNo,
        priorityMap: {
          [currentRow.path]: 'P3',
        },
      })
      if (priorityRes?.code !== '0') {
        message.warning(priorityRes?.message || '待下线成功，但优先级同步失败')
      }
    }
    message.success(res?.message || (checked ? '设置待下线成功' : '取消待下线成功'))
  }

  const updateNodeInTree = (nodes, targetId, patch) =>
    nodes.map((item) => {
      if (item.id === targetId) {
        return { ...item, ...patch }
      }
      if (item.children) {
        return { ...item, children: updateNodeInTree(item.children, targetId, patch) }
      }
      return item
    })

  /** 枚举值维护：更新行上的 enumConfig 并回传父组件 */
  const handleEnumChange = (recordId, enumConfig) => {
    const nextDataSource = updateNodeInTree(dataSourceRef.current, recordId, { enumConfig })
    setDataSource(nextDataSource)
    onChange?.(nextDataSource)
  }

  /** 校验规则：更新行上的 validateBranches 并回传父组件 */
  const handleValidateBranchesChange = (recordId, validateBranches) => {
    const nextDataSource = updateNodeInTree(dataSourceRef.current, recordId, { validateBranches })
    setDataSource(nextDataSource)
    onChange?.(nextDataSource)
  }


  const handlePriorityChange = async (record, value) => {
    const currentRow = {
      ...record,
      ...formRef.current?.getRowData?.(record.id),
    }
    const path = currentRow?.path
    if (!path) {
      message.warning('请先填写并保存字段路径后再设置优先级')
      return
    }
    const res = await markFieldsPriority({
      configNo,
      priorityMap: {
        [path]: value || '',
      },
    })
    if (res?.code !== '0') {
      message.error(res?.message || '设置字段优先级失败')
      return
    }
    const newDataSource = updateNodeInTree(dataSource, record.id, { priority: value })
    setDataSource(newDataSource)
    onChange(newDataSource)
    formRef.current?.setRowData?.(record.id, { priority: value })
    message.success(res?.message || '设置字段优先级成功')
  }

  const columns = [
    ...(type !== 'view'
      ? [
          {
            title: '',
            dataIndex: '__drag__',
            width: 44,
            align: 'center',
            fixed: 'left',
            editable: false,
            className: 'drag-handle-cell',
            render: () => (
              <span
                className="drag-handle-wrap"
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}>
                <DragHandle />
              </span>
            ),
          },
        ]
      : []),
    {
      title: <span className="item-required">字段名称</span>,
      dataIndex: 'name',
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      renderFormItem: (_, options) => {
        const record = options.record || {}
        const isLocked = record?.disabled || record?.locked
        return (
          <AutoComplete
            placeholder="请输入字段名称"
            defaultValue={record.name || ''}
            disabled={isLocked ? true : false}
            options={fieldNameOptions[record.id] || []}
            onSearch={(inputVal) => {
              // 将用户输入同步到表单
              formRef.current?.setRowData?.(record.id, { name: inputVal })
              // 防抖调用接口获取下拉选项
              getDebouncedLookup(record.id)(inputVal)
            }}
            onSelect={(value, option) => {
              handleFieldNameSelect(record.id, value, option)
            }}
            onChange={(inputVal) => {
              // 同步输入值到表单（包括手动输入和选择）
              formRef.current?.setRowData?.(record.id, { name: inputVal })
            }}
            onBlur={(e) => {
              // 失焦时，如果用户没有选择下拉项，标记为手动输入
              const inputVal = e.target?.value || ''
              if (inputVal && !record.locked) {
                const parent = findParentNode(dataSource, record.id)
                const path = computePath(parent, inputVal)
                setDataSource((prev) => {
                  const updateNode = (nodes) =>
                    nodes.map((item) => {
                      if (item.id === record.id && !item.locked) {
                        return { ...item, name: inputVal, path, manualInput: true }
                      }
                      if (item.children) {
                        return { ...item, children: updateNode(item.children) }
                      }
                      return item
                    })
                  const next = updateNode(prev)
                  onChange(next)
                  return next
                })
              }
            }}
          />
        )
      },
      render: (text, record) => {
        if (!text) return null
        return (
          <span className="tree-field-name" style={getTreeFieldNameStyle(record)}>
            <Tooltip
              title={text}
              overlayClassName="tree-field-name-tooltip"
              overlayStyle={{ maxWidth: 600 }}
              mouseEnterDelay={0.3}>
              <span className="tree-field-name-text">{text}</span>
            </Tooltip>
            {record?.manualInput && (
              <Tag color="orange" className="tree-field-name-tag">
                新增
              </Tag>
            )}
          </span>
        )
      },
      // editable: () => {
      //   return urlType!='edit';
      // },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 120,
      ellipsis: true,
      // valueEnum: contractType,
      valueType: 'select',
      // editable: () => {
      //   return urlType!='edit';
      // },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { entity }) => {
        const realData = formRef.current?.getRowData?.(entity.id)
        const mergeData = {
          ...entity,
          ...realData,
        }
        const isLocked = mergeData?.disabled || mergeData?.locked
        return {
          showSearch: true,
          allowClear: false,
          disabled: isLocked ? true : false,
          options: fieldTypeEnum.map((item) => ({ label: item.value, value: item.value })),
          onChange: () => {
            formRef.current?.setRowData?.(entity.id, { jsonFormatted: false })
          },
        }
      },
    },
    {
      title: '是否必填',
      dataIndex: 'required',
      width: 120,
      valueType: 'select',

      fieldProps: (form, { entity }) => {
        return {
          options: [
            {
              label: '是',
              value: true,
            },
            {
              label: '否',
              value: false,
            },
          ],
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '字段描述',
      dataIndex: 'desc',
      width: 150,
      render: (text) => {
        if (!text) return null
        return (
          <Tooltip title={text} overlayStyle={{ maxWidth: 600 }} mouseEnterDelay={0.3}>
            <div className="field-description">{text}</div>
          </Tooltip>
        )
      },
    },
    {
      title: '备注',
      dataIndex: 'remark',
      width: 150,
      render: (text) => {
        if (!text) return null
        return (
          <Tooltip title={text} overlayStyle={{ maxWidth: 600 }} mouseEnterDelay={0.3}>
            <div className="field-description">{text}</div>
          </Tooltip>
        )
      },
    },
    {
      title: '枚举值维护',
      dataIndex: 'enumConfig',
      width: 300,
      editable: false,
      render: (_, record) => (
        <EnumValueMaintain
          value={record.enumConfig}
          type={type}
          disabled={['Map','List<Boolean>','List<Integer>','List<Float>','List<String>','List<Map>'].includes(record?.type)}   //这几种类型不提供枚举值编辑
          fieldName={record?.name}
          fieldDesc={record?.desc}
          onChange={(enumConfig) => handleEnumChange(record.id, enumConfig)}
        />
      ),
    },
    ...(validateType === 'REQUEST' && showPriorityAndPendingOffline
      ? [
          {
            title: '字段优先级',
            dataIndex: 'priority',
            width: 120,
            editable: false,
            render: (_, record) => {
              const priorityValue = record.pendingOffline ? 'P3' : record.priority
              return (
                <Select
                  allowClear
                  placeholder="请选择"
                  style={{ width: '100%' }}
                  value={priorityValue || undefined}
                  disabled={!!record.pendingOffline}
                  options={FIELD_PRIORITY_OPTIONS}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(value) => handlePriorityChange(record, value)}
                />
              )
            },
          },
        ]
      : []),
      {
        title: '校验规则',
        dataIndex: 'validateBranches',
        width: 900,
        editable: false,
        render: (_, record) => {
          if (['eventBody','results'].includes(record.name)) return null
          const parentNode = findParentNode(dataSource, record.id)
          return (
            <>
            <ValidatorBranch
              label=""
              attrList={attrResult.list || []}
              attrResult={attrResult}
              level={1}
            // formRef={formRef}
              key={record.recordId || 'default'}
              // ValidatorBranch/AndOrConfig 内部只认 'edit' | 'view'，
              // 而外层 type 还有 add/copy，这里统一映射：仅 view 只读，其余均可编辑
              mode={type === 'view' ? 'view' : 'edit'}
              operResult={operResult}
              masterDecisionFlowNo={""}
              recordId={record.id}
              validateBranches={record.validateBranches || []}
              validatorList={enumVal.list?.data || []}
              epNo={epNo}
              validateType={validateType}
              parentPath={parentNode?.path}
              draftFields={dataSource}
              configNo={configNo}
              onChange={(updatedBranches) => {
                // 更新当前行的 validateBranches 字段
                handleValidateBranchesChange(record.id, updatedBranches)
              }}
            />
             {showPriorityAndPendingOffline &&
              (type !== 'view' || showBatchPendingOffline) &&
              record.required === false &&
              record.validateBranches?.length === 0 && (
              <div>
              <Checkbox
                checked={!!record.pendingOffline}
                onChange={(e) => handlePendingOfflineChange(record, e.target.checked)}
                onClick={(e) => e.stopPropagation()}>
                待下线
              </Checkbox>
              </div>
              )}

            </>
          )
        },
      },
    {
      title: '是否为json',
      dataIndex: 'jsonFormatted',
      width: 100,
      ellipsis: true,
      valueType: 'select',
      fieldProps: (form, { entity }) => {
        // 通过entity获取当前行数据
        const currentType = entity.type
        const fieldType = fieldTypeEnum.find((item) => item.value === currentType)
        const isNType = fieldType?.key === 'N'
        const realData = formRef.current?.getRowData?.(entity.id)
        const mergeData = {
          ...entity,
          ...realData,
        }
        const isLocked = mergeData?.disabled || mergeData?.locked
        return {
          allowClear: true,
          disabled: isLocked ? true : false,
          style:{
            minWidth:"50px"
          },
          options: [
            {
              label: '是',
              value: true,
              disabled: isNType, // 当类型key为N时禁用"是"选项
            },
            {
              label: '否',
              value: false,
            },
          ],
        }
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      align: 'center',
      fixed: 'right',
      render: (text, record, _, action) => {
        let arr = []
        if (type !== 'view') {
          arr = [
            <a
              key="addChildrenItem"
              disabled={record?.level > 4 || !/List<Map>|Map/.test(record?.type)} //类型是list或object的，则可以添加子节点
              onClick={(e) => {
                e.stopPropagation() // 阻止冒泡
                onAdd(action, record)
              }}>
              添加子节点
            </a>,
            <a
              key="editable"
              onClick={(e) => {
                e.stopPropagation() // 阻止冒泡
                setEditableKey(record.id)
              }}>
              编辑
            </a>,
          ]
        }
        return arr
      },
    },
  ]

  useEffect(() => {
    const initData = async () => {
      const enumValidate = await queryList({ pageNo: 1, pageSize: 1000 })
      if (enumValidate.code == '0') {
        let configMap = {}
        enumValidate.body.data.forEach((item) => {
          configMap[item.configNo] = item.configNo
        })
        setEnumVal({ map: configMap, list: enumValidate.body })
      }
    }
    initData()
  }, [])

  // 向父组件暴露的方法
  useImperativeHandle(tableRef, () => ({
    reset: async () => {
      let details = await getDetail({
        epNo,
        isDraft: true,
      })

      const param = details.body.fields?.filter((item) => {
        return item.validateType == validateType
      })
      setDataSource(param)
    },
    checkForm: async () => {
      const dataErrors = []
      const isEmptyValue = (value) =>
        value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
      const parseExpression = (raw) => {
        if (!raw) return null
        if (typeof raw === 'string') {
          try {
            return JSON.parse(raw)
          } catch (e) {
            return null
          }
        }
        return raw
      }

      const walkRequired = (nodes) => {
        ;(nodes || []).forEach((node) => {
          const label = node?.path || node?.name || '未命名字段'
          if (node?.name === undefined || node?.name === null || node?.name === '') {
            dataErrors.push(`${label}：字段名称未填`)
          }
          if (node?.type === undefined || node?.type === null || node?.type === '') {
            dataErrors.push(`${label}：类型未填`)
          }
          if (node?.required === undefined || node?.required === null) {
            dataErrors.push(`${label}：是否必填未填`)
          }

          // 校验规则：分支条件行必填校验。
          // 分支表单是 ValidatorBranch 内独立的 branchForm，这里的外层表单校验不到，
          // 因此直接基于 dataSource 中的数据校验，未填完整则阻止保存。
          const branches = Array.isArray(node?.validateBranches) ? node.validateBranches : []
          branches.forEach((branch, branchIndex) => {
            // default 分支不需要配置条件（历史数据可能没有 branchType，按位置兜底）
            const isDefaultBranch =
              branch?.branchType === 'DEFAULT' ||
              (!branch?.branchType && branchIndex === branches.length - 1)
            if (isDefaultBranch) return
            const expression = parseExpression(branch?.expressionJson)
            const groups = expression?.conditions || []
            groups.forEach((group, groupIndex) => {
              // 条件按「且」分成多组，组内各行按「或」排列，行号在每组内都从 1 重新开始。
              // 多组时必须带上组号，否则第 2 组第 1 行会被报成「第 1 行」，还会和第 1 组
              // 第 1 行的文案完全一致而被后面的去重合并掉；只有一组时省略组号避免啰嗦。
              const groupLabel = groups.length > 1 ? `第 ${groupIndex + 1} 组` : ''
              ;(group?.conditions || []).forEach((row, rowIndex) => {
                const rowLabel = `${label}：第 ${branchIndex + 1} 条规则${groupLabel}第 ${
                  rowIndex + 1
                } 行条件`
                if (isEmptyValue(row?.leftValue)) {
                  dataErrors.push(`${rowLabel}左值不能为空`)
                }
                if (isEmptyValue(row?.operator)) {
                  dataErrors.push(`${rowLabel}运算符不能为空`)
                } else if (!NO_RIGHT_VALUE_OPERATORS.includes(row.operator)) {
                  if (isEmptyValue(row?.rightValue)) {
                    dataErrors.push(`${rowLabel}右值不能为空`)
                  } else {
                    // 右值与左值数据类型不符时阻止保存。左值类型优先取当前字段树，
                    // 取不到（如 copy 模式字段树还没有该字段）回退到条件行保存的 valueDataType
                    const leftDataType =
                      attrResult?.map?.[row.leftValue]?.dataType || row?.valueDataType
                    const typeError = getRightValueTypeError({
                      dataType: leftDataType,
                      operator: row.operator,
                      rightValue: row.rightValue,
                    })
                    if (typeError) {
                      dataErrors.push(`${rowLabel}${typeError}`)
                    }
                  }
                }
              })
            })
          })

          if (node.children?.length) walkRequired(node.children)
        })
      }
      walkRequired(dataSourceRef.current)

      try {
        await tableForm?.validateFields()
      } catch (e) {
        console.error(e)
      }

      const errors = [...new Set(dataErrors)]
      return { ok: errors.length === 0, errors }
    },
    update: (data, ids, expandIds) => {
      setDataSource(data)
      setExpandedRowKeys(expandIds)
      setEditableKey(ids)
    },
  }))

  const findNodeInTree = (nodes, targetId) => {
    for (const node of nodes) {
      if (node.id === targetId) return true
      if (node.children && findNodeInTree(node.children, targetId)) return true
    }
    return false
  }

  // 获取所有有子节点的节点ID（用于一键展开）
  const getAllExpandableNodeIds = (nodes) => {
    const ids = []
    const traverse = (nodeList) => {
      nodeList.forEach((node) => {
        if (node.children && node.children.length > 0) {
          ids.push(node.id)
          traverse(node.children)
        }
      })
    }
    traverse(nodes)
    return ids
  }

  // 一键展开所有节点
  const handleExpandAll = () => {
    const allExpandableIds = getAllExpandableNodeIds(dataSource)
    setExpandedRowKeys(allExpandableIds)
    setHasUserInteracted(true) // 标记用户已交互
  }

  // 一键折叠所有节点
  const handleCollapseAll = () => {
    setExpandedRowKeys([])
    setHasUserInteracted(true) // 标记用户已交互
  }

  const canDrag = type !== 'view'
  const sortableItems = useMemo(() => flattenTreeKeys(dataSource, (n) => n.id), [dataSource])

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const { nextTree, changed } = reorderSameLevelTree(
      dataSource,
      active.id,
      over.id,
      (n) => n.id
    )
    if (changed) {
      setDataSource(nextTree)
      onChange?.(nextTree)
      setHasUserInteracted(true)
    }
  }

  return (
    <div className="edit-table-scene">
      <TreeTableDndProvider enabled={canDrag} items={sortableItems} onDragEnd={onDragEnd}>
      <EditableProTable
        scroll={{ x: 1600 }}
        tableLayout="fixed"
        expandable={{
          indentSize: TREE_INDENT_SIZE,
          // 编辑态首列为拖拽列，展开图标放在字段名称列
          expandIconColumnIndex: canDrag ? 1 : 0,
          expandedRowKeys,
          rowExpandable: (record) => Array.isArray(record?.children) && record.children.length > 0,
          expandIcon: ({ expanded, onExpand, record }) => {
            const hasChildren = Array.isArray(record?.children) && record.children.length > 0
            if (!hasChildren) {
              return null
            }
            return (
              <button
                type="button"
                className={`ant-table-row-expand-icon ${
                  expanded
                    ? 'ant-table-row-expand-icon-expanded'
                    : 'ant-table-row-expand-icon-collapsed'
                }`}
                aria-label={expanded ? '关闭行' : '展开行'}
                aria-expanded={expanded}
                onClick={(e) => {
                  e.stopPropagation()
                  onExpand(record, e)
                }}
              />
            )
          },
          onExpand: (expanded, record) => {
            if (expanded) {
              setExpandedRowKeys([...expandedRowKeys, record?.id])
            } else {
              setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.id))
            }
            setHasUserInteracted(true) // 标记用户已交互
          },
        }}
        className="edit-table-scene-tree"
        rowClassName={(record) =>
          `tree-row-level-${Number(record?.level) || 0}${
            record?.children?.length ? ' tree-row-has-children' : ''
          }`
        }
        onRow={(record) => {
          return {
            onClick: () => {
              if (type !== 'view') {
                setEditableKey(record.id)
              }
            },
            className: type !== 'view' ? 'editable-row' : 'view-row',
          }
        }}
        bordered
        actionRef={actionRef}
        editableFormRef={formRef}
        rowKey="id"
        headerTitle=""
        maxLength={5}
        recordCreatorProps={false}
        columns={columns}
        value={dataSource}
        onChange={setDataSource}
        components={
          canDrag
            ? {
                body: {
                  row: SortableBodyRow,
                },
              }
            : undefined
        }
        toolBarRender={() => [
          type === 'view' &&  showBatchPendingOffline && (<Button
            type="primary"
            size="middle"
            onClick={() => {
              Modal.confirm({
                title: '批量添加为待下线',
                content: '确认后将针对无校验器的非必填字段标记为待下线',
                okText: '确认',
                cancelText: '取消',
                onOk: async () => {
                  const res = await autoMarkFieldsPendingOffline({ configNo })
                  if (res?.code !== '0') {
                    const errorMessage = res?.message || '批量添加为待下线失败'
                    message.error(errorMessage)
                    return Promise.reject(new Error(errorMessage))
                  }
                  await onRefreshFields?.()
                  message.success(res?.message)
                },
              })
            }}>
            批量添加为待下线
          </Button>),
          <Button.Group key="expand-buttons">
            <Button
              type="default"
              onClick={handleExpandAll}
              icon={<ExpandOutlined />}
              size="middle">
              展开全部
            </Button>
            <Button
              type="default"
              onClick={handleCollapseAll}
              icon={<ShrinkOutlined />}
              size="middle">
              折叠全部
            </Button>
          </Button.Group>,
          type !== 'view' && (
            <Button
              key="add-button"
              type="primary"
              onClick={() => {
                const addId = `add_0${Date.now()}`
                const newRecord = {
                  id: addId,
                  level: 1,
                }
                const eventBodyNode = dataSource.find((item) => item.name === 'eventBody')
                let newDataSource

                if (eventBodyNode) {
                  newDataSource = dataSource.map((item) => {
                    if (item.id === eventBodyNode.id) {
                      return {
                        ...item,
                        children: [...(item.children || []), newRecord],
                      }
                    }
                    return item
                  })
                  setExpandedRowKeys((prev) => [...new Set([...prev, eventBodyNode.id])])
                } else {
                  newDataSource = [{ ...newRecord, level: 0 }, ...dataSource]
                }

                setDataSource(newDataSource)
                setEditableKey(addId)
                onChange(newDataSource)
              }}
              icon={<PlusOutlined />}>
              新增字段
            </Button>
          ),
        ]}
        editable={{
          type: 'multiple',
          editableKeys: editableKey ? [editableKey] : [],
          form: tableForm,
          onChange: (keys) => setEditableKey(keys[0] || null),
          onDelete: async (key) => {
            deletingRef.current = true
            const [newData, deletedKeys] = recursiveDelete(dataSource, key)
            setExpandedRowKeys((prev) => prev.filter((k) => !deletedKeys.has(k)))
            if (editableKey === key) {
              setEditableKey(null)
            }
            setDataSource(newData)
            onChange(newData)
            setTimeout(() => {
              deletingRef.current = false
            }, 100)
          },
          onCancel: () => {
            setEditableKey(null)
          },
          deletePopconfirmMessage: '将同时删除所有子节点，确认删除？',
          // 实时保存
          onValuesChange: (record, recordList) => {
            // 标记用户已交互，避免自动展开干扰编辑
            setHasUserInteracted(true)

            const mergeData = (data) => {
              if (!Array.isArray(data)) return data
              return data.map((item) => {
                const isCurrentRecord = item.id === editableKey



                if (isCurrentRecord) {
                  // 仅更新用户修改的字段；字段自动填充交由 queryFieldList 的防抖回调处理
                  // 保留 locked/manualInput/path 等状态，不让 record 覆盖
                  // 字段描述、枚举备注、校验规则、是否json、是否必填、数据类型：record 有值则用 record，否则保留 item
                  return {
                    ...item,
                    ...record,
                    locked: item.locked,
                    manualInput: item.manualInput,
                    type: record.type ?? item.type,
                    required: record.required ?? item.required,
                    path: item.path,
                    desc: record.desc || item.desc,
                    remark: record.remark || item.remark,
                    validate: record.validate || item.validate,
                    validatorConfigList: record.validatorConfigList || item.validatorConfigList,
                    jsonFormatted:
                      record.jsonFormatted !== undefined
                        ? record.jsonFormatted
                        : item.jsonFormatted,
                    priority: record.pendingOffline
                      ? 'P3'
                      : record.priority ?? item.priority,
                    // 枚举值由独立入口维护，避免被行编辑表单快照覆盖
                    enumConfig: item.enumConfig,
                    ...(item.children !== undefined && { children: item.children }),
                  }
                } else {
                  // 处理子节点
                  if (item.children) {
                    const newChildren = mergeData(item.children)
                    return {
                      ...item,
                      children: newChildren,
                    }
                  }
                  return item
                }
              })
            }

            // 使用 ref 获取最新的 dataSource，避免闭包捕获旧值
            const latestDataSource = dataSourceRef.current
            const newRecordList = mergeData(latestDataSource)
            // 只保持当前编辑行的状态
            let newEditableKey = null
            // 如果当前有编辑行
            if (editableKey) {
              // 查找该行在新数据中是否存在
              const currentRowExists = newRecordList.some(
                (item) =>
                  item.id === editableKey ||
                  (item.children && findNodeInTree(item.children, editableKey))
              )
              // 如果存在，保持编辑状态
              if (currentRowExists) {
                newEditableKey = editableKey
              }
            }
            // 更新状态
            setDataSource(newRecordList)
            setEditableKey(newEditableKey)
            onChange(newRecordList)
          },
          actionRender: (row, config, defaultDom) => {
            const wrapStopPropagation = (element) => {
              return React.cloneElement(element, {
                onClick: (e) => {
                  e.stopPropagation()
                  element.props.onClick?.()
                },
              })
            }
            let arr = [
              <a
                key="addChildrenItem"
                disabled={row?.level > 4 || !/List<Map>|Map/.test(row?.type)} //类型是list或object的，则可以添加子节点
                onClick={(e) => {
                  e.stopPropagation()
                  onAdd(actionRef, row)
                }}>
                添加子节点
              </a>,
              wrapStopPropagation(defaultDom.delete),
            ]
            if (row.hasChild && !row.isExpand) {
              //有父节点，且已经展开过，则不再显示展开子节点入口
              arr.push(
                <a
                  key="expandChildrenItem"
                  onClick={() => {
                    // expandRootConfig(actionRef, row)
                  }}>
                  展开
                </a>
              )
            }

            return arr
          },
        }}
      />
      </TreeTableDndProvider>
    </div>
  )
}

export default Index
