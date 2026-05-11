import { Form, Input, Select } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useDebounceFn } from 'ahooks'
// import { PlusOutlined } from '@ant-design/icons'
import { fuzzyAttributesByEpNo } from '@/services/distributionPolicy'
import { isTeant } from '@/utils'
import { EditableProTable } from '@ant-design/pro-table'
import { useRouteLoaderData } from 'react-router-dom'
// import { useSafeState } from 'ahooks'
const { Option } = Select
const getEditableKeys = (value) => value?.map((item) => item?.columnName)
function Index(props) {
  const { value, onChange, tenantId, epNo, form } = props
  const tenantDomain = useRouteLoaderData('root-layout') || {}

  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState(getEditableKeys(value))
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
    setEditableRowKeys(getEditableKeys(value))
  }, [value])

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
              <Select
                showSearch
                onSearch={debouncedSearch}
                notFoundContent={null}
                allowClear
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
          )
        }
        return defaultRender(_)
      },
    },
    {
      title: '列名',
      dataIndex: 'columnName',
      align: 'center',
      readonly: true,
      width: '10%',
      hideInTable: isTeant == true ? false : true,
    },
    {
      title: '敏感字段',
      dataIndex: 'sensitive',
      align: 'center',
      valueType: 'switch',
      width: '10%',
      hideInTable: isTeant == true ? false : true,
    },
    {
      title: '索引',
      dataIndex: 'index',
      align: 'center',
      valueType: 'switch',
      width: '10%',
    },
    {
      title: '列表',
      dataIndex: 'display',
      align: 'center',
      valueType: 'switch',
      width: '10%',
    },
  ]

  columns.push(...otherColumn)

  return (
    <div>
      <EditableProTable
        actionRef={actionRef}
        formRef={formRef}
        rowKey="columnName"
        headerTitle=""
        recordCreatorProps={false}
        columns={columns}
        value={value}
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
          actionRender: (row, config, defaultDom) => {
            // 实时保存
            // return [defaultDom.delete]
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
