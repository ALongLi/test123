import React, { useRef, useState, useEffect } from 'react'
import { Form, Select } from 'antd'
// import { PlusOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
import { fuzzyProperties } from '@/services/distributionPolicy'
// import { useSafeState } from 'ahooks'
const { Option } = Select
const getEditableKeys = (value) => value?.map((item) => item?.columnName)
function Index(props) {
  const { value, onChange } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState(getEditableKeys(value))
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyProperties({
        text: val,
      })
      if (res.code === '0') {
        const { attributes = [], features = [] } = res.body
        setOptionsList([...attributes, ...features])
      } else {
        setOptionsList([])
      }
    }
  }
  useEffect(() => {
    setEditableRowKeys(getEditableKeys(value))
  }, [value])

  const columns = [
    {
      title: 'fact字段(新)',
      dataIndex: 'newColumnSource',
      width: '40%',
      fieldProps: () => {
        return {
          showSearch: true,
          placeholder: '属性和特征',
        }
      },
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      renderFormItem: (_, { defaultRender, recordKey, type }, form) => {
        if (type === 'form') {
          return (
            <Select showSearch onSearch={handleSearch} notFoundContent={null} allowClear>
              {optionsList.map((item, i) => (
                <Option key={i} value={Object.keys(item)?.[0]}>{`${Object.keys(item)?.[0]}-${
                  Object.values(item)?.[0]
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
      readonly: true,
      width: '30%',
    },
    {
      title: '是否敏感字段',
      dataIndex: 'sensitive',
      valueType: 'switch',
    },
    {
      title: '索引',
      dataIndex: 'index',
      valueType: 'switch',
    },
    {
      title: '列表',
      dataIndex: 'display',
      valueType: 'switch',
    },
  ]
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
