import React, { useState, useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Button, Select, Popover, message, Popconfirm, Modal,TreeSelect } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { getDetail, validateEnum } from '@/services/business-contract/bizScene'
import {queryFieldList} from '@/services/business-contract'
import { contractType, getField } from './config'
import { cloneDeep } from 'lodash-es'
function Index(props) {
  const {
    query: { type },
    tableRef,
    validateType, //两个值REQUEST、RESPONSE
    value,
    onChange,      
    epNo
  } = props
  const [dataSource, setDataSource] = useState(value)
  const [enumVal, setEnumVal] = useState({ map: {}, list: {} })
  const [editableKeys, setEditableRowKeys] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [treeData, setTreeData] = useState([])
  const [treeVal,setTreeVal]=useState('')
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
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const onAdd = async (action, record) => {
    const isAdd = Number(record?.level) < 3
    if (isAdd) {
      setExpandedRowKeys([...expandedRowKeys, record?.id])
      await handleAdd(action, record)
    } else {
      message.warning('默认支持最多4层嵌套')
    }
  }
  const handleAdd = async (action, record) => {
    const [list, addId] = loopDataSourceAdd(dataSource, record)
    setDataSource(list)
    setEditableRowKeys([...editableKeys, addId])
    onChange(list)
  }
  const loopDataSourceAdd = (data, record) => {
    // const addId = (Math.random() * 1000000).toFixed(0).toString()
    const addId = `add_0${Date.now()}`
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

  /* 
    将多层嵌套的数组转换成平铺的map结像
  */
  const loopConvertDataToMap = (data, parent = {}, map = {}) => {
    for (let i = 0; i < data.length; i++) {
      const item = data[i]
      map[item.id] = {
        desc: item.desc,
        id: item.id,
        level: item.level,
        name: item.name,
        remark: item.remark,
        required: item.required,
        type: item.type,
        parent: parent,
      }
      if (item.children) {
        //第一个参数要遍历的子集数据，第二个参数父级数据(把children去掉此时不需要了),第三个参数当前map对像
        loopConvertDataToMap(item.children, { ...item, children: null }, map)
      }
    }
    return map
  }
  //根据父节点编辑查下一层级子节点
  const expandRootConfig = async (action, record) => {
    debugger
    const childNode = await getDetail({
      epNo,
      rootConfigNo: record.path,
      validateType,
      isDraft: true,
    })
    if (childNode.body?.fields?.length == 0) {
      return
    }
    const mergeData = (data) => {
      return data.map((item) => {
        if (item.id === record.id) {
          return {
            ...item,
            isExpand: true, //这个参数用来标识以经展开过了，展开时要做数据合并，为避免重复操作，通过该标识控制
            children:
              item?.children?.length > 0
                ? [...item.children, ...childNode.body.fields]
                : [...childNode.body.fields],
          }
        } else {
          if (item.children) {
            const newChildren = mergeData(item.children)
            return {
              ...item,
              children: newChildren,
            }
          }
          return item
        }
      })
    }
    const newDataSource = mergeData(dataSource)
    setDataSource(newDataSource)
    setExpandedRowKeys([...expandedRowKeys, record?.id])
  }
  const columns = [
    {
      title: <span className="item-required">字段名称</span>,
      dataIndex: 'name',
      // formItemProps: () => {
      //   return {
      //     rules: [{ required: true, message: '此项为必填项' }],
      //   }
      // },
      renderFormItem: (_, options) => {
        return (
          <TreeSelect
            showSearch
            style={{
              width: '100%',
            }}
            value={"xxx"}
            dropdownStyle={{
              maxHeight: 400,
              overflow: 'auto',
            }}
            placeholder="Please select"
            allowClear
            treeDefaultExpandAll
            onSearch={async(value)=>{
              const namelist =await queryFieldList({epNo,name:value})
              //setTreeDatat(nameList)

            }

            }
            onChange={(value,label,extra)=>{
              debugger
              // options.record['editColumn']='name'
              // console.log('options',options)
              // const lowestLevel=extra.triggerNode.props.path
              // let aaa=[]

             // nameList.

             // const dd=
              
            }}
            treeData={treeData}
          />
        )
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      valueEnum: contractType,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '是否必填',
      dataIndex: 'required',
      valueEnum: {
        Y: '是',
        N: '否',
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      render: (val, record) => {
        return <span>{val == true ? '是' : '否'}</span>
      },
    },
    {
      title: '字段描述',
      dataIndex: 'desc',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '枚举备注',
      dataIndex: 'remark',
      formItemProps: () => {
        return {
          rules: [{ required: false, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '校验条件',
      dataIndex: 'validate',
      formItemProps: () => {
        return {
          rules: [{ required: false, message: '此项为必填项' }],
        }
      },
      valueEnum: enumVal.map,
    },
    {
      title: '校验内容',
      dataIndex: 'content',
      formItemProps: () => {
        return {
          rules: [{ required: false, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 180,
      align: 'center',
      fixed: 'right',
      render: (text, record, _, action) => {
        let arr = []
        if (type !== 'view') {
          arr = [
            <a
              key="addChildrenItem"
              disabled={record?.level > 3 || !/List|Map/.test(record?.type)} //类型是list或object的，则可以添加子节点
              onClick={() => {
                onAdd(action, record)
              }}>
              添加子节点
            </a>,
            <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.id)
              }}>
              编辑
            </a>,
          ]
        }

        if (record.hasChild && !record.isExpand) {
          //有父节点，且已经展开过，则不再显示展开子节点入口
          arr.push(
            <a
              key="expandChildrenItem"
              onClick={() => {
                expandRootConfig(action, record)
              }}>
              展开
            </a>
          )
        }

        return arr
      },
    },
  ]

  useEffect(() => {
    const initData = async () => {
      const enumValidate = await validateEnum()
      if (enumValidate.code == '0') {
        let map = {}
        enumValidate.body.forEach((item) => {
          map[item.value] = item.label
        })
        setEnumVal({ map, list: enumValidate.body })
      }
    }
    initData()
  }, [])

  // 向父组件暴露的方法
  useImperativeHandle(tableRef, () => ({
    reset: async () => {
      let details = await getDetail({
        epNo,
        isDraft: true,
      })

      const param = details.body.fields?.filter((item) => {
        return item.validateType == validateType
      })
      setDataSource(param)
      setSelectedRowKeys([])
    },
  }))

  return (
    <div>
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
                const id = `add_0${Date.now()}`
                actionRef.current?.addEditRecord?.(
                  {
                    id,
                    level: 0,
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
            onChange(recordList)
          },
          actionRender: (row, config, defaultDom) => {
            let arr = [
              <a
                key="addChildrenItem"
                disabled={row?.level > 3 || !/List|Map/.test(row?.type)}
                onClick={() => {
                  onAdd(actionRef, row)
                }}>
                添加子节点
              </a>,
              defaultDom.delete,
            ]
            if (row.hasChild && !row.isExpand) {
              //有父节点，且已经展开过，则不再显示展开子节点入口
              arr.push(
                <a
                  key="expandChildrenItem"
                  onClick={() => {
                    expandRootConfig(actionRef, row)
                  }}>
                  展开
                </a>
              )
            }
            return arr
          },
        }}
      />
    </div>
  )
}

export default Index
