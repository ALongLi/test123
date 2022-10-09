import React, { useState, useRef,useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Button } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
// import  ModalCodeEditor  from '../ModalCodeEditor'
import { ModalCodeEditor } from '@/components/CodeEditor'

import { useSetState } from 'ahooks'

export default (props) => {
  const {
    dataSource,
    setDataSource,
    type,
    optionsList,
    className=""
  } = props
  const [editableKeys, setEditableRowKeys] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  // 取值脚本
  const [scriptVisible, setScriptVisible] = useState(false)
  const [scriptBody, setValueScript] = useSetState({
    value: '',
    rowKey: '',
  })

  useImperativeHandle(props.onRef, () => {
    // 需要将暴露的接口返回出去
    return {
      isEdit: ()=>editableKeys.length>0,
    }
  })


  // 取值脚本
  const handleOk = (val) => {
    const { rowKey } = scriptBody
    proTableForm.setFieldsValue({
      [rowKey || '']: {
        scriptBody: val || '',
      },
    })
    setScriptVisible(false)
  }
  // 模糊查询属性字典 --end
  const columns = [
    {
      title: '场景编号',
      dataIndex: 'scenesCode',
      valueType: 'select',
      valueEnum: optionsList,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { rowKey }) => {
        return {
          showSearch: true,
          placeholder: '请选择场景编号',
        }
      },
    },

    {
      title: '取值脚本',
      dataIndex: 'scriptBody',
      // valueType: 'jsonCode',
      // valueType: 'textarea',
      ellipsis: true,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      // width: 150,
      renderFormItem: (item, { defaultRender, recordKey, type }) => {
        if (type === 'form') {
          return (
            <Button
              size="small"
              type="primary"
              onClick={() => {
                setValueScript({
                  value: item?.entry?.scriptBody,
                  rowKey: recordKey,
                })
                setScriptVisible(true)
              }}>
              编辑脚本
            </Button>
          )
        }
        return defaultRender(item)
      },
    },
  ]

  if (type !== 'view') {
    columns.push({
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => {
        if (type === 'view') {
          return null
        }
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
          <a
            key="delete"
            onClick={() => {
              setDataSource(dataSource.filter((item) => item.id !== record.id))
            }}>
            删除
          </a>,
        ]
      },
    })
  }
  return (
    <>
      <EditableProTable
        expandable={{
          defaultExpandAllRows: true,
        }}
        className={className}
        actionRef={actionRef}
        formRef={formRef}
        rowKey="id"
        headerTitle=""
        recordCreatorProps={false}
        columns={columns}
        value={dataSource}
        onChange={setDataSource}
        editable={{
          type: 'multiple',
          editableKeys,
          form: proTableForm,
          onChange: setEditableRowKeys,

          onCancel: (rowKey, row, originRow) => {
            // 只重置当前行  reset only the current row
            proTableForm.resetFields([rowKey])
          },

          actionRender: (row, config, defaultDom) => {
            // 实时保存
            // return [defaultDom.delete]
            return [defaultDom.save, defaultDom.delete || defaultDom.cancel]
          },
        }}
      />
      {type !== 'view' && (
        <Button
          style={{
            width: '100%',
          }}
          type="dashed"
          onClick={() => {
            actionRef.current?.addEditRecord?.(
              {
                id: (Math.random() * 1000000).toFixed(0),
                required: 'true',
              },
              { newRecordType: 'dataSource', position: 'end' }
            )
          }}
          icon={<PlusOutlined />}>
          新增
        </Button>
      )}
      <ModalCodeEditor
        scriptVisible={scriptVisible}
        setScriptVisible={setScriptVisible}
        handleOk={handleOk}
        showTags={[false, true, true, true]}
        scriptBody={scriptBody.value}
        valueScript={scriptBody.value}
        sceneType="CUSTOM_DECISION"
        width={1100}
      />
    </>
  )
}


