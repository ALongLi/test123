import React, { useState, useRef, useEffect } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Space, Button, Select, message, Tooltip } from 'antd'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { PlusOutlined } from '@ant-design/icons'
import { getEnv, getEnumMap } from '@/utils'
import { getNSEFetchUrl } from '@/config'
import { connect } from 'react-redux'
// import ModalCodeEditor from '../ModalCodeEditor'
import { ModalCodeEditor } from '@/components/CodeEditor'
import { useSetState } from 'ahooks'
import './index.scss'
import SceneAttributeImport from '../SceneAttributeImport/importIndex'
const { Option } = Select
const waitTime = (time) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, time)
  })
}

const getExportUrl = (u) => {
  let env = getEnv({})
  return getNSEFetchUrl(env, u)
}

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
  const addId = (Math.random() * 1000000).toFixed(0).toString()
  const loopDataSource = (data, record) => {
    return data.map((item) => {
      if (item.id === record.id) {
        return {
          ...item,
          children:
            item?.children?.length > 0
              ? [
                  ...item.children,
                  {
                    id: addId,
                    valuePath: record.valuePath,
                    required: 'true',
                  },
                ]
              : [
                  {
                    id: addId,
                    valuePath: record.valuePath,
                    required: 'true',
                  },
                ],
        }
      } else {
        if (item.children) {
          const newChildren = loopDataSource(item.children, record)
          return {
            ...item,
            children: newChildren.length > 0 ? newChildren : undefined,
          }
        }
        return item
      }
    })
  }
  return [loopDataSource(data, record), addId]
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
    sceneCodeFunc,
    sceneVersionFunc,
    sceneVersion,
  } = props
  const dataSourceCopy = useRef([])
  const [sceneCode, setSceneCode] = useState('')
  const [importVisible, setImportVisible] = useState(false)
  const attributeDataTypeSelectMap = getEnumMap(attributeDataTypeSelect)
  // const [editableKeys, setEditableRowKeys] = useState([])
  const [valuePath, setValuePath] = useState('')
  const [isAdd, setIsAdd] = useState(true)
  const actionRef = useRef()
  const formRef = useRef()
  const [proTableForm] = Form.useForm()
  // 取值脚本
  const [scriptVisible, setScriptVisible] = useState(false)
  const [valueScript, setValueScript] = useSetState({
    value: '',
    rowKey: '',
    valueType: null,
  })
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        // type: 'BASIC',
        queryCategory: true,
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
          dataType: selectObj[0].dataType || '',
          nodeType: selectObj[0].nodeType || '',
          defaultValue: selectObj[0].defaultValue || '',
          categoryCode: selectObj[0].categoryCode || '',
          valuePath: `${valuePath}${selectObj[0].code}`,
          valueScript: selectObj[0].valueScript || '',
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
  const handleAdd = async (action, record) => {
    // await action?.addEditRecord(
    //   {
    //     id: (Math.random() * 1000000).toFixed(0).toString(),
    //     valuePath: record.valuePath,
    //   },
    //   {
    //     newRecordType: 'dataSource',
    //     position: 'bottom',
    //     parentKey: record.id,
    //   }
    // )
    if (isAdd) {
      const [list, addId] = loopDataSourceAdd(dataSource, record)
      setValuePath(`${record.valuePath}.`)
      setDataSource(list)
      action?.startEditable?.(addId)
    } else {
      message.warning('只能同时新增一行')
    }
  }
  const columns = [
    {
      title: '属性英文名',
      dataIndex: 'code',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { rowKey }) => {
        return {
          showSearch: true,
          // options: optionsList.map((item) => ({
          //   value: item.code,
          //   lable: item.code,
          // })),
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
              // {...formItemProps}
              // {...fieldProps}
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
    },
    {
      title: '属性中文名',
      dataIndex: 'name',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      // editable: () => {
      //   return false
      // },
      fieldProps: (form, { rowKey }) => {
        // const val = form.getFieldValue([rowKey || '', 'code'])
        // let selectObj = optionsList.filter((v) => v.code === val)
        // if (Array.isArray(selectObj) && selectObj?.length > 0) {
        //   form.setFieldsValue({
        //     [rowKey || '']: {
        //       name: selectObj[0].name,
        //     },
        //   })
        // }
        return {
          disabled: true,
          placeholder: '从属性字典里面带出来',
        }
      },
      // width: 150,
    },
    {
      title: '检验类型',
      dataIndex: 'dataType',
      // formItemProps: () => {
      //   return {
      //     rules: [{ required: 'true', message: '此项为必填项' }],
      //   }
      // },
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
      title: '缺省默认',
      dataIndex: 'defaultValue',
      // width: 110,
    },
    {
      title: '属性分类',
      dataIndex: 'categoryCode',
      hideInTable: true,
    },
    {
      title: '取值路径',
      dataIndex: 'valuePath',
      fieldProps: () => {
        return {
          disabled: false,
        }
      },
      ellipsis: true,
      // onFilter: type === 'view' ? true : false,
      sorter: type === 'view' ? (a, b) => a?.valuePath?.length - b?.valuePath?.length : false,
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
          rules: [{ required: 'true', message: '此项为必填项' }],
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
      width: 150,
      render: (text, record, _, action) => {
        if (type === 'view') {
          return null
        }
        if (record.nodeType === 'CATEGORY') {
          return [
            <a
              class="editable"
              key="editable"
              onClick={() => {
                let valuePath = ''
                const index = record?.valuePath.lastIndexOf('.')
                if (index > -1) {
                  valuePath = record?.valuePath.slice(0, index)
                } else {
                  valuePath = record?.valuePath
                }
                setValuePath(() => {
                  return `${valuePath}.`
                })
                action?.startEditable?.(record.id)
              }}>
              编辑
            </a>,
            <a
              class="addChildrenItem"
              key="addChildrenItem"
              onClick={async () => {
                await handleAdd(action, record)
                setIsAdd(false)
              }}>
              添加子节点
            </a>,
            <a
              class="delete"
              key="delete"
              onClick={() => {
                setDataSource(loopDataSourceFilter(dataSource, record.id))
              }}>
              删除
            </a>,
          ]
        }
        return [
          <a
            class="editable"
            key="editable"
            onClick={() => {
              // setValuePath(`${record.valuePath}.`)
              let valuePath = ''
              const index = record?.valuePath.lastIndexOf('.')
              if (index > -1) {
                valuePath = record?.valuePath.slice(0, index)
              } else {
                valuePath = record?.valuePath
              }
              setValuePath(() => {
                return `${valuePath}.`
              })
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
          <a
            class="delete"
            key="delete"
            onClick={() => {
              setDataSource(loopDataSourceFilter(dataSource, record.id))
            }}>
            删除
          </a>,
        ]
      },
    })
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
  useEffect(() => {
    dataSourceCopy.current = dataSource
  }, [])

  return (
    <>
      <Card title={title}>
        <EditableProTable
          expandable={{
            defaultExpandAllRows: true,
          }}
          actionRef={actionRef}
          formRef={formRef}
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
                className="add"
                type="dashed"
                onClick={() => {
                  if (isAdd) {
                    // const id = (Math.random() * 1000000).toFixed(0)
                    const id = `0${Date.now()}`
                    if (title === '出参-基础信息') {
                      setValuePath('')
                    } else {
                      setValuePath('eventBody.')
                    }
                    actionRef.current?.addEditRecord?.(
                      {
                        id,
                        valuePath: 'eventBody',
                        required: 'true',
                      },
                      { newRecordType: 'dataSource', position: 'top' }
                    )
                    // setDataSource(() => [
                    //   ...dataSource,
                    //   {
                    //     id: id,
                    //     valuePath: 'eventBody',
                    //     required: 'true',
                    //   },
                    // ])
                    // actionRef.current?.startEditable?.(id)
                  } else {
                    message.warning('只能同时新增一行')
                  }
                  setIsAdd(false)
                }}
                icon={<PlusOutlined />}>
                新增
              </Button>
            ),
            type == 'edit' && title == '入参-基础信息' && (
              <Button
                class="importSceneAttribute"
                key="importSceneAttribute"
                type="primary"
                onClick={() => {
                  let scene = sceneCodeFunc()
                  setSceneCode(scene)
                  setImportVisible(true)
                }}>
                导入
              </Button>
            ),
            type == 'edit' && title == '入参-基础信息' && (
              <Button type="primary">
                <a
                  id="exportAttribute"
                  href={getExportUrl(
                    'sceneContract/batchExportAttribute?sceneCode=' +
                      sceneCodeFunc() +
                      '&&version=' +
                      sceneVersionFunc()
                  )}
                  download="导出属性">
                  导出
                </a>
              </Button>
            ),
          ]}
          editable={{
            type: 'multiple',
            editableKeys,
            form: proTableForm,
            onChange: setEditableRowKeys,
            onSave: async (rowKey, data, row) => {
              await waitTime(300)
              setIsAdd(true)
            },
            onCancel: (rowKey, row, originRow) => {
              if (originRow.code && originRow.name) {
                proTableForm.resetFields([rowKey])
              } else {
                setDataSource(loopDataSourceFilter(dataSource, originRow.id))
              }
              setIsAdd(true)
            },
            // 实时保存
            // onValuesChange: (record, recordList) => {
            //   console.log(record, recordList)
            //   setDataSource(recordList)
            // },
            actionRender: (row, config, defaultDom) => {
              // 实时保存
              // return  [defaultDom.save, defaultDom.delete || defaultDom.cancel]
              return [defaultDom.save, defaultDom.cancel]
            },
          }}
          // controlled={true}
          tableClassName={'myEditTable'}
          rowClassName={(record) => {
            if (record.nodeType === 'CATEGORY') {
              return 'gategory-row'
            } else {
              return ''
            }
          }}
          pagination={true}
          toolbar={
            type === 'view'
              ? {
                  search: {
                    placeholder: '请搜索',
                    onSearch: (value) => {
                      if (value) {
                        let reg = new RegExp(value)
                        let newAll = dataSourceCopy?.current?.filter((item) => {
                          return (
                            item?.code?.match(reg) ||
                            item?.name?.match(reg) ||
                            item?.categoryCode?.match(reg) ||
                            item?.valueScript?.match(reg)
                          )
                        })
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
        />
      </Card>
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

      {/* 导入 */}
      <SceneAttributeImport
        importVisible={importVisible}
        sceneVersion={sceneVersion}
        sceneCode={sceneCode}
        setImportVisible={setImportVisible}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect },
  } = state.common
  return { attributeDataTypeSelect }
}
export default connect(mapStateToProps)(EditTable)
