import React, { useState, useRef, useEffect } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Space, Button, Select, Tooltip } from 'antd'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { PlusOutlined } from '@ant-design/icons'
import { getEnumMap } from '@/utils'
import { connect } from 'react-redux'
// import ModalCodeEditor from '../ModalCodeEditor'
import { ModalCodeEditor } from '@/components/CodeEditor'
import { useSetState } from 'ahooks'
const { Option } = Select
const waitTime = (time) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, time)
  })
}
const EditTable = (props) => {
  const {
    title,
    attributeDataTypeSelect,
    dataSource,
    setDataSource,
    type,
    editableKeys,
    setEditableRowKeys,
  } = props
  // const dataSourceCopy = JSON.parse(JSON.stringify(dataSource))
  const dataSourceCopy = useRef([])
  const attributeDataTypeSelectMap = getEnumMap(attributeDataTypeSelect)
  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  // 取值脚本
  const [scriptVisible, setScriptVisible] = useState(false)
  const [valueScript, setValueScript] = useSetState({
    value: '',
    rowKey: '',
    valueType: '',
  })
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        // type: 'EXTEND',
        queryCategory: false,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }
  const handleSelect = async (val, rowKey) => {
    let selectObj = optionsList.filter((v) => v.code === val)
    if (Array.isArray(selectObj) && selectObj?.length > 0) {
      proTableForm.setFieldsValue({
        [rowKey || '']: {
          name: selectObj[0].name || '',
          categoryCode: selectObj[0].categoryCode || '',
          categoryName: selectObj[0].categoryName || '',
          nodeType: selectObj[0].nodeType || '',
          dataType: selectObj[0].dataType || '',
          remark: selectObj[0].remark || '',
          valueScript: selectObj[0].valueScript || '',
          defaultValue: selectObj[0].defaultValue || '',
          // valueMethod: selectObj[0].valueMethod,
          // valueSource: selectObj[0].valueSource,
        },
      })
    }
  }
  // 取值脚本
  const handleOk = (val) => {
    const { rowKey } = valueScript
    proTableForm.setFieldsValue({
      [rowKey || '']: {
        valueScript: val || '',
      },
    })
    setScriptVisible(false)
  }
  // 模糊查询属性字典 --end
  const columns = [
    {
      title: '属性英文名',
      dataIndex: 'code',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { rowKey }) => {
        return {
          showSearch: true,
          placeholder: '从属性字典里面检索出来',
        }
      },
      // request: handleSearch,
      renderFormItem: (_, { defaultRender, isEditable, recordKey, type }, form) => {
        if (type === 'form') {
          return (
            <Select
              showSearch
              onSearch={handleSearch}
              onSelect={(val) => {
                handleSelect(val, recordKey)
              }}
              notFoundContent={null}
              allowClear>
              {optionsList.map((item) => (
                <Option key={item.code}>{item.code}</Option>
              ))}
            </Select>
          )
        }
        return defaultRender(_)
      },
      width: 200,
    },
    {
      title: '属性分类',
      dataIndex: 'categoryCode',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: () => {
        return {
          disabled: true,
          placeholder: '从属性字典里面带出来',
        }
      },
    },
    {
      title: '属性名称',
      dataIndex: 'name',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      // editable: () => {
      //   return false
      // },
      fieldProps: () => {
        return {
          disabled: true,
          placeholder: '从属性字典里面带出来',
        }
      },
    },
    {
      title: '属性类型',
      dataIndex: 'dataType',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: () => {
        return {
          disabled: true,
          placeholder: '从属性字典里面带出来',
        }
      },
      valueEnum: attributeDataTypeSelectMap,
      filters: type === 'view' ? true : false,
      onFilter: type === 'view' ? true : false,
      // width: 110,
    },
    {
      title: '属性备注',
      dataIndex: 'remark',
      fieldProps: () => {
        return {
          disabled: true,
          placeholder: '从属性字典里面带出来',
        }
      },
    },
    {
      title: '缺省默认',
      dataIndex: 'defaultValue',
      // width: 110,
    },
    {
      title: '取值脚本',
      dataIndex: 'valueScript',
      // ellipsis: true,
      width: 100,
      renderFormItem: (item, { defaultRender, recordKey, type }) => {
        if (type === 'form') {
          return (
            <Button
              size="small"
              type="primary"
              onClick={async () => {
                let vals = await proTableForm.getFieldValue([recordKey])
                setValueScript({
                  value: vals?.valueScript || '',
                  rowKey: recordKey,
                  valueType: vals?.dataType || null,
                })
                setScriptVisible(true)
              }}>
              编辑脚本
            </Button>
          )
        }
        return defaultRender(item)
      },
      render: (text) => {
        return (
          <Tooltip
            title={<pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{text}</pre>}>
            <pre style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {text}
            </pre>
          </Tooltip>
        )
      },
      // valueType: 'code',
    },
    {
      title: '是否必传',
      dataIndex: 'required',
      valueEnum: {
        false: {
          text: '否',
          status: 'Error',
        },
        true: {
          text: '是',
          status: 'Success',
        },
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      filters: type === 'view' ? true : false,
      onFilter: type === 'view' ? true : false,
      width: 100,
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
            class="editable"
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
          <a
            class="delete"
            key="delete"
            onClick={() => {
              // setDataSource(loopDataSourceFilter(dataSource, record.id))
              setDataSource(dataSource.filter((item) => item.id !== record.id))
            }}>
            删除
          </a>,
        ]
      },
    })
  }
  useEffect(() => {
    dataSourceCopy.current = dataSource
  }, [])

  return (
    <Card title={title}>
      <EditableProTable
        expandable={{
          defaultExpandAllRows: true,
        }}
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
          // onSave: async (rowKey, data, row) => {
          //   await waitTime(300)
          // },
          onCancel: (rowKey, row, originRow) => {
            // 只重置当前行  reset only the current row
            proTableForm.resetFields([rowKey])
          },
          // onValuesChange: (record, recordList) => {
          //   setDataSource(recordList)
          // },
          actionRender: (row, config, defaultDom) => {
            // 实时保存
            // return [defaultDom.delete]
            return [defaultDom.save, defaultDom.delete || defaultDom.cancel]
          },
        }}
        // controlled={true}
        pagination={true}
        toolBarRender={() => [
          type !== 'view' && (
            <Button
              id="addExtendParam"
              type="dashed"
              onClick={() => {
                actionRef.current?.addEditRecord?.(
                  {
                    // id: (Math.random() * 1000000).toFixed(0),
                    id: `0${Date.now()}`,
                    required: 'true',
                  },
                  { newRecordType: 'dataSource', position: 'top' }
                )
              }}
              icon={<PlusOutlined />}>
              新增
            </Button>
          ),
        ]}
        toolbar={
          type === 'view'
            ? {
                search: {
                  placeholder: '请搜索',
                  onSearch: (value) => {
                    if (value) {
                      let reg = new RegExp(value)
                      let newAll = dataSourceCopy.current?.filter((item) => {
                        return (
                          item?.code?.match(reg) ||
                          item?.name?.match(reg) ||
                          item?.categoryCode?.match(reg) ||
                          item?.valueScript?.match(reg)
                        )
                      })
                      setDataSource(newAll || [])
                    } else {
                      setDataSource(dataSourceCopy?.current || [])
                    }
                  },
                  style: {
                    width: '380px',
                  },
                },
              }
            : false
        }
      />

      {scriptVisible && (
        <ModalCodeEditor
          scriptVisible={scriptVisible}
          setScriptVisible={setScriptVisible}
          handleOk={handleOk}
          valueScript={valueScript.value}
          valueType={valueScript.valueType}
          width={1000}
        />
      )}
    </Card>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect },
  } = state.common
  return { attributeDataTypeSelect }
}
export default connect(mapStateToProps)(EditTable)
