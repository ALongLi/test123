/*
 * @Author: zhenwangYang
 * @Date: 2023-1-11
 * @LastEditTime: 2023-4-17
 * @LastEditors: zhenwangYang
 * @Description: 契约-入参信息
 */
import React, { useState, useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Button, Select, Popover, message, Popconfirm, Modal } from 'antd'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { PlusOutlined } from '@ant-design/icons'
import { getEnumMap } from '@/utils'
import { connect } from 'react-redux'
import { CodeEditor } from '@/components/CodeEditor'
// import { checkQualified } from '@/utils/common'
import { useSetState } from 'ahooks'
import './index.scss'
const { Option } = Select
const loopDataSourceFilter = (data, id) => {
  return data
    .map((item) => {
      if (item.id !== id) {
        if (item.children) {
          const newChildren = loopDataSourceFilter(item.children, id)
          return {
            ...item,
            children: newChildren.length > 0 ? newChildren : undefined,
          }
        }
        return item
      }
      return null
    })
    .filter(Boolean)
}
const loopDataSourceAdd = (data, record) => {
  // const addId = (Math.random() * 1000000).toFixed(0).toString()
  const addId = `0${Date.now()}`
  const id = record?.id
  const level = record?.level
  const loopDataSource = (data, id, level) => {
    return data.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          children:
            item?.children?.length > 0
              ? [
                  ...item.children,
                  {
                    id: addId,
                    level: level + 1,
                  },
                ]
              : [
                  {
                    id: addId,
                    level: level + 1,
                  },
                ],
        }
      } else {
        if (item.children) {
          const newChildren = loopDataSource(item.children, id, level)
          return {
            ...item,
            children: newChildren.length > 0 ? newChildren : undefined,
          }
        }
        return item
      }
    })
  }
  return [loopDataSource(data, id, level), addId]
}
/**
 *
 * @param {*} arr 被过滤数据
 * @param {*} isMatch 过滤条件
 * @returns 数据过滤
 */
const filterTree = (arr, isMatch) => {
  let emptyArr = []
  let newArr = JSON.parse(JSON.stringify(arr))
  for (let item of newArr) {
    if (isMatch(item)) {
      // if (item?.children?.length > 0) {
      //   item.children = filterTree(item.children, isMatch)
      // }
      emptyArr.push(item)
    } else if (item?.children?.length > 0) {
      item.children = filterTree(item.children, isMatch)
      if (item?.children?.length) {
        emptyArr.push(item)
      }
    }
  }
  return emptyArr
}
const EditTable = (props) => {
  const {
    title,
    attributeDataTypeSelect,
    contractDataType: dataTypeSelect,
    dataSource,
    setDataSource,
    type,
    editableKeys,
    setEditableRowKeys,
    tableRef,
    standardAttributes,
  } = props
  const dataSourceCopy = useRef([])
  const attributeDataTypeSelectMap = getEnumMap(attributeDataTypeSelect)
  const dataTypeSelectMap = getEnumMap(dataTypeSelect)
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const [expandedRowKeys, setExpandedRowKeys] = useState(() => {
    let ids = []
    const recursion = (dataSource) => {
      dataSource?.forEach((item) => {
        if (item?.children?.length > 0) {
          ids.push(item?.id)
          recursion(item?.children)
        }
      })
    }
    recursion(dataSource)
    return ids
  })
  // 取值脚本
  const [scriptVisible, setScriptVisible] = useState(false)
  const [valueScript, setValueScript] = useSetState({
    value: '',
    rowKey: '',
    valueType: null,
  })
  // 模糊查询 非拼接属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        queryCategory: false,
        attributeType: 'Single',
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }
  // 解决翻页保存以及暂存未更新上一页数据的bug
  // const addattributeCode = (dataSource, rowKey, selectObj) => {
  //   dataSource.forEach((item) => {
  //     if (item.id === rowKey) {
  //       item.attributeName = selectObj?.name || ''
  //       item.attributeDataType = selectObj?.dataType || ''
  //       item.valueScript = standardAttributes?.[val]?.valueScript || ''
  //     } else {
  //       if (item?.children?.length > 0) {
  //         addattributeCode(item.children)
  //       }
  //     }
  //   })
  // }
  const handleSelect = async (val, rowKey) => {
    let selectObj = optionsList.filter((v) => v.code === val)
    if (Array.isArray(selectObj) && selectObj?.length > 0) {
      tableForm.setFieldsValue({
        [rowKey || '']: {
          attributeName: selectObj[0].name || '',
          attributeDataType: selectObj[0].dataType || '',
          valueScript: standardAttributes?.[val]?.valueScript || '',
        },
      })
    }
  }
  // 模糊查询属性字典 --end
  /**
   * 添加子节点
   * @param {*} action
   * @param {*} record
   */
  const onAdd = async (action, record) => {
    const isAdd = Number(record?.level) < 3
    if (isAdd) {
      setExpandedRowKeys([...expandedRowKeys, record?.id])
      await handleAdd(action, record)
    } else {
      message.warning('默认支持最多3层嵌套')
    }
  }
  const handleAdd = async (action, record) => {
    const [list, addId] = loopDataSourceAdd(dataSource, record)
    setDataSource(list)
    setEditableRowKeys([...editableKeys, addId])
  }

  const columns = [
    {
      title: '在线契约',
      children: [
        {
          title: <span className="item-required">字段英文名</span>,
          dataIndex: 'fieldCode',
          formItemProps: () => {
            return {
              rules: [
                { required: true, message: '此项为必填项' },
                // {
                //   validator: (_, value) => {
                //     return value ? checkQualified(_, value) : Promise.resolve('')
                //   },
                // },
              ],
            }
          },
          fieldProps: () => {
            return {
              placeholder: '请输入',
            }
          },
          ellipsis: true,
          // fixed: type === 'view' ? 'left' : false,
        },
        {
          title: <span className="item-required">字段中文名</span>,
          dataIndex: 'filedName',
          formItemProps: () => {
            return {
              rules: [{ required: true, message: '此项为必填项' }],
            }
          },
          ellipsis: true,
          // fixed: type === 'view' ? 'left' : false,
        },
        {
          title: <span className="item-required">数据类型</span>,
          dataIndex: 'fieldDataType',
          valueEnum: dataTypeSelectMap,
          // filters: type === 'view' ? true : false,
          // onFilter: type === 'view' ? true : false,
          formItemProps: () => {
            return {
              rules: [{ required: true, message: '此项为必填项' }],
            }
          },
          width: 120,
        },
      ],
    },
    {
      title: '契约属性',
      children: [
        {
          // title: <span className="item-required">属性英文名</span>,
          title: '属性英文名',
          dataIndex: 'attributeCode',
          valueType: 'select',
          formItemProps: () => {
            return {
              rules: [{ required: false, message: '此项为必填项' }],
            }
          },
          fieldProps: () => {
            return {
              showSearch: true,
              placeholder: '从属性字典里面检索出来',
            }
          },
          renderFormItem: (_, { defaultRender, recordKey, type }) => {
            if (type === 'form') {
              return (
                <Select
                  showSearch
                  onSearch={handleSearch}
                  onSelect={(val) => {
                    handleSelect(val, recordKey)
                  }}
                  notFoundContent={null}
                  filterOption={false}
                  allowClear>
                  {optionsList.map((item) => (
                    <Option
                      key={item.code}
                      className={
                        item.nodeType === 'CATEGORY' ? 'item_class' : ''
                      }>{`${item.code} | ${item?.name}`}</Option>
                  ))}
                </Select>
              )
            }
            return defaultRender(_)
          },
          width: 200,
          ellipsis: true,
          // fixed: type === 'view' ? 'left' : false,
        },
        {
          // title: <span className="item-required">属性中文名</span>,
          title: '属性中文名',
          dataIndex: 'attributeName',
          formItemProps: () => {
            return {
              rules: [{ required: false, message: '此项为必填项' }],
            }
          },
          fieldProps: () => {
            return {
              disabled: true,
              placeholder: '从属性字典里面带出来',
            }
          },
          ellipsis: true,
          // fixed: type === 'view' ? 'left' : false,
        },
        {
          // title: <span className="item-required">数据类型</span>,
          title: '数据类型',
          dataIndex: 'attributeDataType',
          fieldProps: () => {
            return { disabled: true, placeholder: '从属性字典里面带出来' }
          },
          formItemProps: () => {
            return {
              rules: [{ required: false, message: '此项为必填项' }],
            }
          },
          valueEnum: attributeDataTypeSelectMap,
          // filters: type === 'view' ? true : false,
          // onFilter: type === 'view' ? true : false,
          width: 120,
        },
        {
          // title: <span className="item-required">取值脚本</span>,
          title: '取值脚本',
          dataIndex: 'valueScript',
          width: 100,
          render: (_, record) => {
            const text = record?.valueScript
            return text ? (
              <Popover
                content={
                  <CodeEditor
                    side={false}
                    showFooter={false}
                    showHead={false}
                    value={text}
                    style={{
                      width: 550,
                    }}
                  />
                }>
                <pre style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {text}
                </pre>
              </Popover>
            ) : (
              '-'
            )
          },
          renderFormItem: (item, { defaultRender, recordKey, type }) => {
            if (type === 'form') {
              return (
                <Button
                  size="small"
                  type="primary"
                  onClick={async () => {
                    let vals = await tableForm.getFieldValue([recordKey])
                    setValueScript({
                      value: vals?.valueScript || '',
                      rowKey: recordKey,
                      valueType: vals?.attributeDataType || null,
                    })
                    setScriptVisible(true)
                  }}>
                  查看脚本
                </Button>
              )
            }
            return defaultRender(item)
          },
        },
      ],
    },
  ]
  if (type !== 'view') {
    columns.push({
      title: '操作',
      valueType: 'option',
      width: 180,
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
            key="addChildrenItem"
            disabled={record?.level > 2 || record?.fieldDataType !== 'MAP'}
            onClick={() => {
              onAdd(action, record)
            }}>
            添加子节点
          </a>,
          <Popconfirm
            key="delete"
            title={`确认删除吗?`}
            okText="确定"
            cancelText="取消"
            onConfirm={() => {
              setDataSource(loopDataSourceFilter(dataSource, record.id))
            }}>
            <a key="delete">删除</a>
          </Popconfirm>,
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
    // 你最好用form 重新取一下，才能保证数据是最新的
    getRowsData: () => {
      const rowData = tableForm?.getFieldsValue()
      // if (Array.isArray(rowData)) return rowData
      // return Object.keys(rowData).map((key) => {
      //   return rowData[key]
      // })
      return rowData
    },
  }))
  return (
    <div className="editTableInput">
      <Card title={title}>
        <EditableProTable
          expandable={{
            defaultExpandAllRows: true,
            indentSize: 10,
            expandedRowKeys,
            onExpand: (expanded, record) => {
              if (expanded) {
                setExpandedRowKeys([...expandedRowKeys, record?.id])
              } else {
                setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.id))
              }
            },
          }}
          // scroll={{
          //   x: 1400,
          // }}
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
          toolBarRender={() => [
            type !== 'view' && (
              <Button
                type="dashed"
                onClick={() => {
                  const id = `0${Date.now()}`
                  actionRef.current?.addEditRecord?.(
                    {
                      id,
                      level: 1,
                    },
                    { newRecordType: 'dataSource', position: 'top' }
                  )
                }}
                icon={<PlusOutlined />}>
                新增
              </Button>
            ),
          ]}
          editable={{
            type: 'multiple',
            editableKeys,
            form: tableForm,
            onChange: setEditableRowKeys,
            // 实时保存
            onValuesChange: (record, recordList) => {
              setDataSource(recordList)
            },
            actionRender: (row, config, defaultDom) => {
              return [
                <a
                  key="addChildrenItem"
                  disabled={row?.level > 3 || row?.fieldDataType !== 'MAP'}
                  onClick={() => {
                    onAdd(actionRef, row)
                  }}>
                  添加子节点
                </a>,
                defaultDom.delete,
              ]
            },
          }}
          rowClassName={(record) => {
            if (record.nodeType === 'CATEGORY') {
              return 'gategory-row'
            } else {
              return ''
            }
          }}
          toolbar={
            type === 'view'
              ? {
                  search: {
                    placeholder: '请搜索',
                    onSearch: (value) => {
                      if (value) {
                        let reg = new RegExp(value)
                        const isMatch = (item) => {
                          return (
                            item?.attributeCode?.match(reg) ||
                            item?.attributeName?.match(reg) ||
                            item?.valueScript?.match(reg) ||
                            item?.fieldCode?.match(reg) ||
                            item?.filedName?.match(reg)
                          )
                        }
                        let newAll = filterTree(dataSourceCopy?.current, isMatch)
                        setDataSource(newAll)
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
          // pagination={{
          //   pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
          // }}
          // toolbar={false}
          pagination={false}
        />
      </Card>
      {scriptVisible && (
        <Modal
          width={1000}
          title="取值脚本"
          visible={scriptVisible}
          footer={null}
          maskClosable={false}
          onOk={() => {
            setScriptVisible(false)
          }}
          onCancel={() => {
            setScriptVisible(false)
          }}
          zIndex={1001}>
          <CodeEditor side={false} value={valueScript?.value} showFooter={false} showHead={false} />
        </Modal>
      )}
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, contractDataType },
  } = state.common
  return { attributeDataTypeSelect, contractDataType }
}
export default connect(mapStateToProps)(EditTable)
