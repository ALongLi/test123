import React, { useRef, useState } from 'react'
import { Form, Button } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
// import { useSafeState } from 'ahooks'
function Index(props) {
  const { value, onChange } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState([])
  const columns = [{}]
  return (
    <div>
      <EditableProTable
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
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
          onCancel: (rowKey) => {
            // 只重置当前行  reset only the current row
            proTableForm.resetFields([rowKey])
          },
          onValuesChange: (record, recordList) => {
            onChange?.(recordList)
          },
          actionRender: (row, config, defaultDom) => {
            // 实时保存
            return [defaultDom.delete]
          },
        }}
        // controlled={true}
        pagination={true}
        toolBarRender={() => [
          <Button
            type="dashed"
            key="add"
            onClick={() => {
              actionRef.current?.addEditRecord?.(
                {
                  id: `0${Date.now()}`,
                  required: 'true',
                },
                { newRecordType: 'dataSource', position: 'top' }
              )
            }}
            icon={<PlusOutlined />}>
            新增
          </Button>,
        ]}
        toolbar={false}
      />
    </div>
  )
}
export default Index
