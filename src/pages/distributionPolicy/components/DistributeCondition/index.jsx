import { Form, Input, message, Select } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useDebounceFn } from 'ahooks'
import { fuzzyAttributesByEpNo } from '@/services/distributionPolicy'
import { isTeant } from '@/utils'
import { EditableProTable } from '@ant-design/pro-table'
import { useRouteLoaderData } from 'react-router-dom'
import './index.scss'

/**
 * ========== REVIEW：本次改动（数据库字段映射表）==========
 * 文件：数据分发策略详情 -> 「数据库字段映射」EditableProTable
 *
 * 1. 属性列 Select 失焦丢值
 *    - 原因：Select 被 Space.Compact 包裹，Form.Item 无法把 value/onChange 注入 Select
 *    - 处理：Select 作为 renderFormItem 直接子节点；「删除」移到独立操作列
 *
 * 2. 属性搜索下拉不准确
 *    - 原因：全表共用 optionsList；聚焦用完整路径预搜；快速输入请求乱序
 *    - 处理：optionsMapRef 按行缓存；仅 onSearch 用用户输入关键字；searchSeqRef 防竞态；
 *            切换 epNo 清空缓存；filterOption=false
 *
 * 3. 点删除一行却删掉全部
 *    - 原因：详情回填无 columnName，rowKey 全是 undefined，filter 误删全部
 *    - 处理：normalizeDatabaseColumns 补 columnName；删除时同步 proTableForm；无 rowKey 时按 index 兜底
 *
 * 4. 属性列用法（产品逻辑，未改代码规则）
 *    - 须先选接入点；属性为搜索下拉，须输入关键字后点选选项，不能当文本框手填
 *    - 展示名称 / 反欺诈 PATH 为文本框，与属性下拉无联动
 * =====================================================
 */

const DEFAULT_MAX_COUNT = 30
const formatColumnName = (index) => (index < 10 ? `column0${index}` : `column${index}`)
const getEditableKeys = (value) => value?.map((item) => item?.columnName)
const getNextColumnIndex = (value = [], maxCount = DEFAULT_MAX_COUNT) => {
  const usedIndexes = new Set(
    value
      ?.map((item) => /^column(\d+)$/.exec(item?.columnName)?.[1])
      ?.filter(Boolean)
      ?.map((index) => Number(index))
  )
  for (let index = 1; index <= maxCount; index++) {
    if (!usedIndexes.has(index)) {
      return index
    }
  }
  return null
}
const createDatabaseColumn = (index) => ({
  columnName: formatColumnName(index),
  id: `0${index}`,
  display: false,
  index: false,
  sensitive: false,
  newColumnSource: '',
})

/**
 * 详情接口不回 columnName，但 EditableProTable 以 columnName 为 rowKey。
 * 缺省时删除 filter(item.columnName !== undefined) 会清空全部行。
 */
const normalizeDatabaseColumns = (columns = []) =>
  columns.map((item, index) => ({
    display: false,
    index: false,
    sensitive: false,
    newColumnSource: '',
    antiFraudColumnSource: '',
    displayName: '',
    ...item,
    columnName: item.columnName || formatColumnName(index + 1),
    id: item.id || `0${index + 1}`,
  }))

const formatAttributeOption = (item) => {
  const key = Object.keys(item)?.[0]
  if (!key) return null
  const label = Object.values(item)?.[0]
  return {
    value: key,
    label: `${key}-${label ?? ''}`,
  }
}

function Index(props) {
  const { value = [], onChange, tenantId, epNo, form, maxCount = DEFAULT_MAX_COUNT } = props
  const dataSource = Array.isArray(value) ? value : []
  const tenantDomain = useRouteLoaderData('root-layout') || {}

  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState(getEditableKeys(dataSource))
  // 属性下拉：按行缓存搜索结果，避免多行共用 optionsList 导致选项串行
  const optionsMapRef = useRef({})
  // 防抖搜索竞态：只采纳同 rowKey 最后一次请求的返回
  const searchSeqRef = useRef({})
  // 触发重渲染以读取 optionsMapRef 最新值（ref 变更本身不 re-render）
  const [optionsVersion, setOptionsVersion] = useState(0)

  const handleSearch = async (val, rowKey) => {
    const searchText = val?.trim()
    if (!searchText || !epNo || !rowKey) {
      return
    }
    const seq = (searchSeqRef.current[rowKey] || 0) + 1
    searchSeqRef.current[rowKey] = seq
    const params = {
      text: searchText,
      epNo,
    }
    if (isTeant) {
      params.tenantId = tenantId
    }
    const res = await fuzzyAttributesByEpNo(params)
    if (searchSeqRef.current[rowKey] !== seq) {
      return
    }
    if (res.code === '0') {
      const { attributes = [] } = res.body
      optionsMapRef.current[rowKey] = [...attributes]
    } else {
      optionsMapRef.current[rowKey] = []
    }
    setOptionsVersion((v) => v + 1)
  }
  const { run: debouncedSearch } = useDebounceFn(
    (val, rowKey) => {
      handleSearch(val, rowKey)
    },
    { wait: 300 }
  )

  const getAttributeSelectOptions = (rowKey, currentValue) => {
    void optionsVersion
    const options = (optionsMapRef.current[rowKey] || []).map(formatAttributeOption).filter(Boolean)
    // 已保存的属性可能不在当前搜索结果中，补一项避免 Select 失焦清空
    if (currentValue && !options.some((opt) => opt.value === currentValue)) {
      return [{ value: currentValue, label: currentValue }, ...options]
    }
    return options
  }

  useEffect(() => {
    if (!dataSource.length) {
      return
    }
    // 父组件传入数据若缺 columnName（如未走详情页 normalize），在此兜底
    if (dataSource.some((item) => !item.columnName)) {
      onChange?.(normalizeDatabaseColumns(dataSource))
    }
  }, [value])

  useEffect(() => {
    setEditableRowKeys(getEditableKeys(dataSource))
  }, [value])

  useEffect(() => {
    // 切换接入点后清空属性搜索缓存，避免展示上一 CP 的选项
    optionsMapRef.current = {}
    searchSeqRef.current = {}
    setOptionsVersion((v) => v + 1)
  }, [epNo])

  const handleDelete = (record, index) => {
    const rowKey = record?.columnName
    if (rowKey) {
      delete optionsMapRef.current[rowKey]
      delete searchSeqRef.current[rowKey]
      // 同步清理 EditableProTable 内部表单，防止 onValuesChange 把已删行写回
      const formValues = proTableForm.getFieldsValue()
      delete formValues[rowKey]
      proTableForm.setFieldsValue(formValues)
    }
    const nextDataSource = dataSource.filter((item, i) => {
      if (rowKey) {
        return item.columnName !== rowKey
      }
      // columnName 仍缺失时按行下标删除（兜底）
      return i !== index
    })
    setEditableRowKeys(getEditableKeys(nextDataSource))
    onChange?.(nextDataSource)
  }

  const columns = [
    {
      title: '展示名称',
      dataIndex: 'displayName',
      align: 'center',
      readonly: true,
      width: '15%',
      hideInTable: tenantDomain?.rsk_tenant_id == 'finance' || isTeant ? false : true,
      tooltip: '落地字段唯一标识，反欺诈平台将使用此名称展示，必填，必须以字母开头且只能由数字、字母、下划线组成',
      valueType: 'text',
      renderFormItem: (_, { defaultRender, type }) => {
        if (type === 'form') {
          return <Input placeholder="此项必填，否则不生效" />
        }
        return defaultRender(_)
      },
    },
    {
      title: '反欺诈PATH',
      dataIndex: 'antiFraudColumnSource',
      readonly: true,
      align: 'center',
      width: '15%',
      tooltip: '兼容反欺诈，如：eventBody.uid',
      valueType: 'text',
      hideInTable: tenantDomain?.rsk_tenant_id == 'finance' || isTeant ? false : true,
      renderFormItem: (_, { defaultRender, type }) => {
        if (type === 'form') {
          return <Input placeholder="eventBody.XXX" />
        }
        return defaultRender(_)
      },
    },
    {
      title: '属性',
      dataIndex: 'newColumnSource',
      align: 'center',
      valueType: 'select',
      renderFormItem: (_, { defaultRender, type, record }) => {
        const rowKey = record?.columnName
        if (type === 'form') {
          // Select 须为 Form.Item 直接子节点才能绑定 value/onChange；
          // 勿用 Space.Compact 包裹，否则选中后失焦会丢值。删除已移至操作列。
          return (
            <Select
              showSearch
              allowClear
              placeholder="请输入关键字搜索属性"
              filterOption={false}
              autoClearSearchValue
              style={{ width: '100%' }}
              options={getAttributeSelectOptions(rowKey, record?.newColumnSource)}
              onSearch={(val) => debouncedSearch(val, rowKey)}
              notFoundContent={null}
              disabled={!epNo}
              onClick={() => {
                if (!epNo) {
                  form?.validateFields(['epNo'])
                }
              }}
            />
          )
        }
        return defaultRender(_)
      },
    },
    {
      // 自 renderFormItem 内拆出，避免与 Select 同包在 Space.Compact 中破坏表单绑定
      title: '操作',
      valueType: 'option',
      width: 72,
      align: 'center',
      editable: false,
      render: (_, record, index) => (
        <a
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            handleDelete(record, index)
          }}>
          删除
        </a>
      ),
    },
  ]

  const isMaxReached = dataSource.length >= maxCount
  const maxCountTip = `数据库字段映射最多可配置${maxCount}条`

  return (
    <div>
      <EditableProTable
        actionRef={actionRef}
        formRef={formRef}
        rowKey="columnName"
        headerTitle=""
        recordCreatorProps={{
          position: 'bottom',
          newRecordType: 'dataSource',
          creatorButtonText: isMaxReached
            ? `已达上限（最多${maxCount}条）`
            : `新增字段映射（最多${maxCount}条）`,
          creatorButtonProps: {
            className: 'db-mapping-add-btn',
            style: isMaxReached
              ? { color: 'rgba(0, 0, 0, 0.25)', borderColor: '#d9d9d9', cursor: 'not-allowed' }
              : undefined,
            title: isMaxReached ? maxCountTip : undefined,
            onClick: (e) => {
              if (isMaxReached) {
                e.preventDefault()
                e.stopPropagation()
                message.warning(maxCountTip)
              }
            },
          },
          record: () => {
            if (isMaxReached) {
              return false
            }
            const nextIndex = getNextColumnIndex(dataSource, maxCount)
            if (nextIndex == null) {
              return false
            }
            return createDatabaseColumn(nextIndex)
          },
        }}
        columns={columns}
        value={dataSource}
        onChange={onChange}
        editable={{
          type: 'multiple',
          editableKeys,
          form: proTableForm,
          onChange: setEditableRowKeys,
          onValuesChange: (record, recordList) => {
            onChange?.(recordList)
          },
          actionRender: () => [],
        }}
        pagination={false}
        toolBarRender={() => []}
        toolbar={false}
      />
    </div>
  )
}
export default Index
