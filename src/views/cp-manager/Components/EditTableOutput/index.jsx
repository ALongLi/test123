/*
 * @Author: zhenwangYang
 * @Date: 2023-1-10
 * @LastEditTime: 2023-1-10
 * @LastEditors: zhenwangYang
 * @Description: 契约-出参信息
 */
import React, { useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Button } from 'antd'
// import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { PlusOutlined } from '@ant-design/icons'
import { getEnumMap, deepClone } from '@/utils'
import { connect } from 'react-redux'
import { checkQualified } from '@/utils/common'
// import { useSetState } from 'ahooks'

// 字段英文名/中文名固定枚举选择
const finalResultList = [
  {
    value: 'finalResult.riskLevel',
    label: 'finalResult.riskLevel',
    sysFieldName: '风险分',
    dataType: 'LONG',
  },
  {
    value: 'finalResult.riskMessage',
    label: 'finalResult.riskMessage',
    sysFieldName: '风险提示信息',
    dataType: 'STRING',
  },
  {
    value: 'finalResult.ByScene',
    label: 'finalResult.ByScene',
    sysFieldName: '风险场景结果',
    dataType: 'MAP',
  },
]
const EditTable = (props) => {
  const {
    title,
    dataTypeSelect,
    contractDataType,
    dataSource,
    setDataSource,
    type,
    editableKeys,
    setEditableRowKeys,
    tableRef,
  } = props
  const dataSourceCopy = useRef([])
  const dataTypeSelectMap = getEnumMap(dataTypeSelect, 'label')
  const contractDataTypeMap = getEnumMap(contractDataType)
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const columns = [
    {
      title: '在线契约',
      children: [
        {
          title: <span className="item-required">字段英文名</span>,
          dataIndex: 'filedCode',
          formItemProps: () => {
            return {
              rules: [{ required: 'true', message: '此项为必填项' }, { validator: checkQualified }],
            }
          },
          fieldProps: () => {
            return {
              placeholder: '支持大小写英文、数字、下划线，本契约内不可重复。',
            }
          },
          ellipsis: true,
        },
        {
          title: <span className="item-required">字段中文名</span>,
          dataIndex: 'filedName',
          formItemProps: () => {
            return {
              rules: [{ required: 'true', message: '此项为必填项' }],
            }
          },
          ellipsis: true,
        },
        {
          title: <span className="item-required">数据类型</span>,
          dataIndex: 'fieldDataType',
          valueEnum: contractDataTypeMap,
          filters: type === 'view' ? true : false,
          onFilter: type === 'view' ? true : false,
          formItemProps: () => {
            return {
              rules: [{ required: 'true', message: '此项为必填项' }],
            }
          },
          ellipsis: true,
        },
        // {
        //   title: <span className="item-required">是否必传</span>,
        //   dataIndex: 'required',
        //   // valueEnum: {
        //   //   false: {
        //   //     text: '否',
        //   //     status: 'Error',
        //   //   },
        //   //   true: {
        //   //     text: '是',
        //   //     status: 'Success',
        //   //   },
        //   // },
        //   valueType: 'switch',
        //   formItemProps: () => {
        //     return {
        //       rules: [{ required: true, message: '此项为必填项' }],
        //     }
        //   },
        //   fieldProps: () => {
        //     return {
        //       checkedChildren: '是',
        //       unCheckedChildren: '否',
        //       defaultChecked: true,
        //     }
        //   },
        //   // filters: type === 'view' ? true : false,
        //   // onFilter: type === 'view' ? true : false,
        //   width: 120,
        // },
        {
          title: '备注',
          dataIndex: 'remark',
          ellipsis: true,
          hideInTable: type === 'view' ? true : false,
        },
      ],
    },
    {
      title: '系统出参',
      children: [
        {
          title: <span className="item-required">系统字段英文</span>,
          dataIndex: 'sysFieldCode',
          valueType: 'select',
          formItemProps: () => {
            return {
              rules: [{ required: 'true', message: '此项为必填项' }],
            }
          },
          fieldProps: (_, { rowKey }) => {
            return {
              showSearch: true,
              options: finalResultList,
              onSelect: (val) => {
                handleSelect(val, rowKey)
              },
            }
          },
          ellipsis: true,
        },
        {
          title: <span className="item-required">系统字段中文</span>,
          dataIndex: 'sysFieldName',
          formItemProps: () => {
            return {
              rules: [{ required: 'true', message: '此项为必填项' }],
            }
          },
          fieldProps: () => {
            return {
              // disabled: true,
              placeholder: '选择英文默认带出',
            }
          },
          ellipsis: true,
        },
        {
          title: <span className="item-required">数据类型</span>,
          dataIndex: 'sysFieldDataType',
          formItemProps: () => {
            return {
              rules: [{ required: 'true', message: '此项为必填项' }],
            }
          },
          fieldProps: () => {
            return {
              // disabled: true,
              placeholder: '选择英文默认带出',
            }
          },
          valueEnum: dataTypeSelectMap,
          filters: type === 'view' ? true : false,
          onFilter: type === 'view' ? true : false,
          ellipsis: true,
        },
      ],
    },
  ]
  if (type !== 'view') {
    columns.push({
      title: '操作',
      valueType: 'option',
      width: 150,
      align: 'center',
      fixed: 'right',
      render: (text, record, _, action) => {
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
  useEffect(() => {
    dataSourceCopy.current = dataSource
  }, [])
  useImperativeHandle(tableRef, () => ({
    checkForm: async () => {
      await tableForm?.validateFields()
    },
    // 实时保存的编辑表格 setFieldsValue 不会触发onValuesChange antd该设计是为了防止在 change 事件中调用 setFieldsValue 导致的循环问题
    getRowsData: () => {
      const rowData = tableForm?.getFieldsValue()
      // if (Array.isArray(rowData)) return rowData
      // return Object.keys(rowData).map((key) => {
      //   return rowData[key]
      // })
      return rowData
    },
  }))
  const handleSelect = async (val, rowKey) => {
    let selectObj = finalResultList.filter((v) => v.value === val)
    // let index = dataSource.findIndex((val) => (val.id = rowKey))
    if (selectObj?.length > 0) {
      tableForm?.setFieldsValue({
        [rowKey || '']: {
          sysFieldName: selectObj[0]?.sysFieldName || '',
          sysFieldDataType: selectObj[0]?.dataType || '',
          // id: rowKey,
        },
      })
      // setDataSource((preState) => {
      //   let newState = preState?.map((item) => {
      //     return item?.id === rowKey
      //       ? {
      //           ...item,
      //           sysFieldName: selectObj[0]?.sysFieldName || '',
      //           sysFieldDataType: selectObj[0]?.dataType || '',
      //         }
      //       : item
      //   })
      //   return newState
      // })
    }
  }
  return (
    <Card title={title}>
      <EditableProTable
        scroll={{
          x: type === 'view' ? 1200 : 1800,
        }}
        bordered
        actionRef={actionRef}
        editableFormRef={formRef}
        rowKey="id"
        headerTitle=""
        recordCreatorProps={false}
        columns={columns}
        value={dataSource}
        onChange={setDataSource}
        // controlled={true}
        editable={{
          type: 'multiple',
          editableKeys,
          form: tableForm,
          onChange: setEditableRowKeys,
          onValuesChange: (record, recordList) => {
            setDataSource(recordList)
          },
          actionRender: (row, config, defaultDom) => {
            // 实时保存
            return [defaultDom.delete]
          },
        }}
        // pagination={{
        //   pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        // }}
        pagination={false}
        toolBarRender={() => [
          type !== 'view' && (
            <Button
              // style={{
              //   marginBottom: '10px',
              // }}
              type="dashed"
              onClick={() => {
                actionRef.current?.addEditRecord?.(
                  {
                    id: `0${Date.now()}`,
                    // required: 'true',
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
                          item?.sysFieldCode?.match(reg) ||
                          item?.sysFieldName?.match(reg) ||
                          item?.filedCode?.match(reg) ||
                          item?.filedName?.match(reg)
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
    </Card>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { dataTypeSelect, contractDataType },
  } = state.common
  return { dataTypeSelect, contractDataType }
}
export default connect(mapStateToProps)(EditTable)
