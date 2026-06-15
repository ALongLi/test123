import { Form, Input, message, Select, Space } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useDebounceFn } from 'ahooks'
// import { PlusOutlined } from '@ant-design/icons'
import { fuzzyAttributesByEpNo } from '@/services/distributionPolicy'
import { isTeant } from '@/utils'
import { EditableProTable } from '@ant-design/pro-table'
import { useRouteLoaderData } from 'react-router-dom'
// import { useSafeState } from 'ahooks'
const { Option } = Select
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
function Index(props) {
  const { value = [], onChange, tenantId, epNo, form, maxCount = DEFAULT_MAX_COUNT } = props
  const dataSource = Array.isArray(value) ? value : []
  const tenantDomain = useRouteLoaderData('root-layout') || {}

  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState(getEditableKeys(dataSource))
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      const params = {
        text: val,
        epNo,
      }
      if (isTeant) {
        params.tenantId = tenantId
      }
      let res = await fuzzyAttributesByEpNo(params)
      if (res.code === '0') {
        const { attributes = [] } = res.body
        setOptionsList([...attributes])
      } else {
        setOptionsList([])
      }
    }
  }
  const { run: debouncedSearch } = useDebounceFn(handleSearch, { wait: 300 })
  useEffect(() => {
    setEditableRowKeys(getEditableKeys(dataSource))
  }, [value])

  const handleDelete = (columnName) => {
    const nextDataSource = dataSource.filter((item) => item.columnName !== columnName)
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
      tooltip: '落地字段唯一标识，反欺诈平台将使用此名称展示，必填',
      valueType: 'text',
      renderFormItem: (_, { defaultRender, recordKey, type }) => {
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
      hideInTable: tenantDomain?.rsk_tenant_id == 'finance' || isTeant ? false : true, //金融租户或租户口平台显示这一列，其它不显示
      renderFormItem: (_, { defaultRender, recordKey, type }) => {
        if (type === 'form') {
          return <Input placeholder="eventBody.XXX" />
        }
        return defaultRender(_)
      },
    },
  ]
  const otherColumn = [
    {
      title: '属性',
      dataIndex: 'newColumnSource',
      align: 'center',
      fieldProps: () => {
        return {
          showSearch: true,
          placeholder: '属性',
        }
      },
      valueType: 'select',
      renderFormItem: (_, { defaultRender, recordKey, type }, _tableForm) => {
        if (type === 'form') {
          return (
            <Space.Compact style={{ width: '100%' }}>
              <Select
                showSearch
                style={{ flex: 1 }}
                onSearch={debouncedSearch}
                notFoundContent={null}
                disabled={!epNo}
                onClick={() => {
                    if (!epNo) {
                      form?.validateFields(['epNo'])
                    }
                  }}
              >
                {optionsList.map((item, i) => (
                  <Option key={i} value={Object.keys(item)?.[0]}>{`${Object.keys(item)?.[0]}-${Object.values(item)?.[0]
                    }`}</Option>
                ))}
              </Select>
              <a style={{ padding: '0 8px', lineHeight: '32px' }} onClick={() => handleDelete(recordKey)}>
                删除
              </a>
            </Space.Compact>
          )
        }
        return defaultRender(_)
      },
    },
  ]

  columns.push(...otherColumn)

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
            // disabled 按钮无法触发 onClick，达上限时用样式模拟禁用，点击时再弹 warning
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
          // onCancel: (rowKey) => {
          //   // 只重置当前行  reset only the current row
          //   proTableForm.resetFields([rowKey])
          // },
          onValuesChange: (record, recordList) => {
            onChange?.(recordList)
          },
          actionRender: () => {
            // 实时保存
            return []
          },
        }}
        pagination={false}
        toolBarRender={() => [
          // <Button
          //   type="dashed"
          //   key="add"
          //   onClick={() => {
          //     actionRef.current?.addEditRecord?.(
          //       {
          //         id: `0${Date.now()}`,
          //         required: 'true',
          //       },
          //       { newRecordType: 'dataSource', position: 'top' }
          //     )
          //   }}
          //   icon={<PlusOutlined />}>
          //   新增
          // </Button>,
        ]}
        toolbar={false}
      />
    </div>
  )
}
export default Index
