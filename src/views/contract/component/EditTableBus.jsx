import React, { useState, useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Button, Select, message, Modal, Input, Tooltip } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import {  save, getFieldTypeEnum, queryFieldListAgg } from '@/services/business-contract'
import './EditTableBus.scss'

const FIELD_NAME_COL_WIDTH = 200
const FIELD_NAME_CELL_PADDING_X = 32
const TREE_INDENT_SIZE = 20
const TREE_INDENT_MARGIN = 10
const TREE_EXPAND_ICON_WIDTH = 24

const getTreeFieldNameStyle = (record) => {
  const level = Number(record?.level) || 0
  const hasChildren = Array.isArray(record?.children) && record.children.length > 0
  const treeOffset = level * TREE_INDENT_SIZE + TREE_INDENT_MARGIN
  const expandOffset = hasChildren ? TREE_EXPAND_ICON_WIDTH : 0

  return {
    '--field-name-col-width': `${FIELD_NAME_COL_WIDTH}px`,
    '--field-name-cell-padding': `${FIELD_NAME_CELL_PADDING_X}px`,
    '--field-name-tree-offset': `${treeOffset}px`,
    '--field-name-expand-offset': `${expandOffset}px`,
  }
}

function Index(props) {
  const {
    query: { epNo, type },
    fieldsData,
    tableRef,
    validateType, //两个值REQUEST、RESPONSE
  } = props

  const recursion = (dataSource) => {
  const ids = []
  const format = (list, level = 0) => {
    return list?.map((item) => {
      const node = {
        ...item,
        level: item.level ?? level,
        required: item.required ? 'Y' : 'N',
      }
      if (item?.children?.length > 0) {
        ids.push(item?.configNo)
        return {
          ...node,
          children: format(item.children, level + 1),
        }
      }
      const { children, ...rest } = node
      return rest
    })
  }
  const data = format(dataSource)
  return [ data, ids ]
}
const [newfieldsData,ids] = recursion(fieldsData)

  console.log('🚀 ~ Index ~ newfieldsData:', newfieldsData)

  const [dataSource, setDataSource] = useState(newfieldsData)
  console.log('🚀 ~ Index ~ dataSource:', dataSource)
  const [editableKeys, setEditableRowKeys] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [expandedRowKeys, setExpandedRowKeys] = useState(ids)
  const [fieldTypeEnum, setFieldTypeEnum] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const paramRef = useRef({})
  useEffect(() => {
    const fetchFieldTypeEnum = async () => {
      const res = await getFieldTypeEnum()
      if (res.code == '0') {
        const { body } = res
        setFieldTypeEnum(body)
      }
    }
    fetchFieldTypeEnum()
  }, [])
  const onAdd = async (action, record) => {
    const isAdd = Number(record?.level) < 5
    if (isAdd) {
      setExpandedRowKeys([...expandedRowKeys, record?.id])
      await handleAdd(action, record)
    } else {
      message.warning('默认支持最多6层嵌套')
    }
  }
  const handleAdd = async (action, record) => {
    const [list, addId] = loopDataSourceAdd(dataSource, record)
    setDataSource(list)
    setEditableRowKeys([...editableKeys, addId])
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
      let item = data[i]
      const path = item.level == 0 ? item.name : `${parent.path}.${item.name}`
      item['path'] = path
      map[item.id] = {
        desc: item.desc,
        id: item.id,
        level: item.level,
        name: item.name,
        remark: item.remark,
        required: item.required,
        type: item.type,
        parent: parent,
        path: path,
        configNo: item.configNo,
        jsonFormatted: item.jsonFormatted,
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
    // const childNode = await queryFieldList({
    //   epNo,
    //   rootConfigNo: record.configNo,
    //   isDraft: true,
    //   isEdit: type == 'view' ? false : true,
    // })
    // if (childNode.body?.length == 0) {
    //   return
    // }
    // const newChildrenData = recursion(childNode.body)
    // const mergeData = (data) => {
    //   return data.map((item) => {
    //     if (item.id === record.id) {
    //       return {
    //         ...item,
    //         isExpand: true, //这个参数用来标识以经展开过了，展开时要做数据合并，为避免重复操作，通过该标识控制
    //         children:
    //           item?.children?.length > 0
    //             ? [...item.children, ...newChildrenData]
    //             : [...newChildrenData],
    //       }
    //     } else {
    //       if (item.children) {
    //         const newChildren = mergeData(item.children)
    //         return {
    //           ...item,
    //           children: newChildren,
    //         }
    //       }
    //       return item
    //     }
    //   })
    // }
    // const newDataSource = mergeData(dataSource)
    // setDataSource(newDataSource)
    // setExpandedRowKeys([...expandedRowKeys, record?.id])
  }
  const columns = [
    {
      title: <span className="item-required">字段名称</span>,
      dataIndex: 'name',
      width: FIELD_NAME_COL_WIDTH,
      ellipsis: true,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      render: (text, record) => {
        if (!text) return null
        return (
          <span className="tree-field-name" style={getTreeFieldNameStyle(record)}>
            <Tooltip
              title={text}
              overlayClassName="tree-field-name-tooltip"
              overlayStyle={{ maxWidth: 600 }}
              mouseEnterDelay={0.3}>
              <span className="tree-field-name-text">{text}</span>
            </Tooltip>
          </span>
        )
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      // valueEnum: contractType,
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { entity }) => ({
        options: fieldTypeEnum.map((item) => ({ label: item.value, value: item.value })),
        onChange: () => {
          formRef.current?.setRowData?.(entity.id, { jsonFormatted: false })
        },
      }),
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
    },
    {
      title: '字段描述',
      dataIndex: 'desc',
      width: 300,
      render: (text) => {
        if (!text) return null
        return (
          <Tooltip
            title={text}
            overlayStyle={{ maxWidth: 600 }}
            mouseEnterDelay={0.3}
            style={{ width: '300px' }}>
            <div
              style={{
                width: '300px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
              {text}
            </div>
          </Tooltip>
        )
      },
    },
    {
      title: '枚举备注',
      dataIndex: 'remark',
      width: 300,
      formItemProps: () => {
        return {
          rules: [{ required: false, message: '此项为必填项' }],
        }
      },
      render: (text) => {
        if (!text) return null
        return (
          <Tooltip
            title={text}
            overlayStyle={{ maxWidth: 600 }}
            mouseEnterDelay={0.3}
            style={{ width: '300px' }}>
            <div
              style={{
                width: '300px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
              {text}
            </div>
          </Tooltip>
        )
      },
    },
    {
      title: '是否为json格式',
      dataIndex: 'jsonFormatted',
      valueType: 'select',
      fieldProps: (form, { entity }) => {
        // 通过entity获取当前行数据
        const currentType = entity.type
        const isDefault = entity.isDefault
        const fieldType = fieldTypeEnum.find((item) => item.value === currentType)
        const isNType = fieldType?.key === 'N'
        return {
          allowClear: true,
          options: [
            {
              label: '是',
              value: true,
              disabled: isNType, // 当类型key为N时禁用"是"选项
            },
            {
              label: '否',
              value: false,
            },
          ],
          disabled: isDefault,
        }
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 100,
      align: 'center',
      fixed: 'right',
      render: (text, record, _, action) => {
        let arr = []
        if (type !== 'view') {
          arr = [
            <a
              key="addChildrenItem"
              disabled={record?.level > 4 || !/List<Map>|Map/.test(record?.type)} //类型是list或object的，则可以添加子节点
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
        if (type !== 'view' && (record.isDefault == false || record.isDefault == undefined)) {
          //非默认字段可删除
          arr.push(
            <a
              key="delChildrenItem"
              onClick={() => {
                delRow([record.id])
              }}>
              删除
            </a>
          )
        }

        return arr
      },
    },
  ]

  // const delRow = async (ids) => {
  //   let delPostIdList = []
  //   ids.forEach((id) => {
  //     if (id.indexOf('add') > -1) {
  //     } else {
  //       //需要提交给服务端删除的
  //       delPostIdList.push(id)
  //     }
  //   })
  //   if (delPostIdList.length > 0) {
  //     const mapdata = loopConvertDataToMap(dataSource)
  //     let rowData = []
  //     delPostIdList.forEach((id) => {
  //       const row = mapdata[id]
  //       const tmp = {
  //         desc: row.desc,
  //         name: row.name,
  //         path: row.level > 0 ? `${row.parent.name}.${row.name}` : row.name,
  //         required: row.required == 'Y' ? true : false,
  //         type: row.type,
  //         validateType: validateType,
  //         configNo: row.configNo,
  //       }
  //       rowData.push(tmp)
  //     })
  //     const param = {
  //       delete: rowData,
  //       epNo,
  //     }
  //     const result = await save(param)
  //     if (result.code == '0') {
  //       Modal.info({
  //         title: '删除结果',
  //         content: '删除成功',
  //       })
  //     }
  //   }
  //   //页面上还要再更新下
  //   const filterTreeArray = (data, bList) => {
  //     return data
  //       .filter((item) => {
  //         return !bList.includes(item.id)
  //       })
  //       .map((item) => {
  //         if (item.children) {
  //           const newchild = filterTreeArray(item.children, bList)
  //           item.children = newchild.length > 0 ? newchild : null
  //         }
  //         return item
  //       })
  //   }
  //   const newdata = filterTreeArray(dataSource, ids)
  //   console.log(newdata)
  //   setDataSource(newdata)
  //   setSelectedRowKeys([])
  // }
  const delRow = async (ids) => {
    Modal.confirm({
      title: '是否删除',
      content: '确认要删除该字段吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        let delPostIdList = []
        ids.forEach((id) => {
          if (id.indexOf('add') > -1) {
          } else {
            //需要提交给服务端删除的
            delPostIdList.push(id)
          }
        })
        if (delPostIdList.length > 0) {
          const mapdata = loopConvertDataToMap(dataSource)
          let rowData = []
          delPostIdList.forEach((id) => {
            const row = mapdata[id]
            const tmp = {
              desc: row.desc,
              name: row.name,
              path: row.level > 0 ? `${row.parent.name}.${row.name}` : row.name,
              required: row.required == 'Y' ? true : false,
              type: row.type,
              validateType: validateType,
              configNo: row.configNo,
            }
            rowData.push(tmp)
          })
          const param = {
            delete: rowData,
            epNo,
          }
          const result = await save(param)
          if (result.code == '0') {
            Modal.info({
              title: '删除结果',
              content: '删除成功',
            })
          }
        }
        //页面上还要再更新下
        const filterTreeArray = (data, bList) => {
          return data
            .filter((item) => {
              return !bList.includes(item.id)
            })
            .map((item) => {
              if (item.children) {
                const newchild = filterTreeArray(item.children, bList)
                item.children = newchild.length > 0 ? newchild : null
              }
              return item
            })
        }
        const newdata = filterTreeArray(dataSource, ids)
        console.log(newdata)
        setDataSource(newdata)
        setSelectedRowKeys([])
      },
      onCancel: () => {
        console.log('用户取消删除')
      },
    })
  }

  useEffect(() => {
    // 检查是否只有eventbody节点且需要展开
    const shouldAutoExpand = () => {
      // 检查是否只有一个节点
      if (dataSource.length !== 1) return false
      // 检查该节点是否是eventbody
      const eventBodyNode = dataSource[0]
      if (eventBodyNode.name !== 'eventBody') return false
      // 检查是否有子节点
      if (!eventBodyNode.hasChild) return false
      // 检查是否未展开
      return !expandedRowKeys.includes(eventBodyNode.id)
    }
    // 如果满足条件，执行展开操作
    if (shouldAutoExpand()) {
      expandRootConfig(actionRef, dataSource[0])
    }
  }, [dataSource])

  // 向父组件暴露的方法
  useImperativeHandle(tableRef, () => ({
    checkForm: async () => {
      await tableForm?.validateFields()
      if (selectedRowKeys.length == 0) {
        return { code: '-1' }
      }
      return { code: '0' }
    },

    // getVal 就是暴露给父组件的方法
    //type:两个值add, del， add是点了保存，del是点了删除
    getTableData: () => {
      const mapdata = loopConvertDataToMap(dataSource)
      let rowData = []
      if (selectedRowKeys.length > 0) {
        //勾了复框框，则用选中的
        selectedRowKeys.forEach((id) => {
          const row = mapdata[id]
          const tmp = {
            desc: row.desc,
            name: row.name,
            path: row.path,
            required: row.required == 'Y' ? true : false,
            type: row.type,
            validateType: validateType,
            configNo: row.configNo,
            remark: row.remark,
            jsonFormatted: row.jsonFormatted,
          }
          if (row.id.indexOf('add_') == '-1') {
            //id前面带add，是表格新增行临时生成的，不用传给后端，已存在的要伟给后端
            tmp['id'] = row.id
          }
          rowData.push(tmp)
        })
      } else {
        //没勾选，则提交全部
        for (let key in mapdata) {
          const item = mapdata[key]
          const tmp = {
            ...item,
            validateType: validateType,
            required: item.required == 'Y' ? true : false,
          }
          if (item.id.indexOf('add_') == '-1') {
            //id前面带add，是表格新增行临时生成的，不用传给后端，已存在的要伟给后端
            tmp['id'] = item.id
          }
          rowData.push(tmp)
        }
      }

      return rowData
    },
 
    update: (data, ids, expandIds) => {
      setDataSource(data)
      setExpandedRowKeys(expandIds)
      setEditableRowKeys(ids)
      setSelectedRowKeys([])
    },
  }))

  const queryField = async () => {
    const { name, desc, required } = paramRef.current
    let param = { epNo, name, desc, validateType, isDraft: true }
    if (required) {
      param.required = required == 'Y' ? true : false
    }
    param['isEdit'] = type == 'view' ? false : true
    const res = await queryFieldListAgg(param)

    const [newdata,ids] = recursion(res.body)
    setDataSource(newdata)
    setExpandedRowKeys(ids)
  }

  return (
    <div className="edit-table-bus">
      <div className="flex items-center ml20 mb20">
        {type === 'view' && (
          <>
            <div className="flex items-center mr20">
              <div className="w90">字段名称:</div>
              <Input
                onChange={(e) => {
                  paramRef.current.name = e.target.value
                }}
              />
            </div>
            <div className="flex items-center mr20">
              <div className="w90">字段描述:</div>
              <Input
                onChange={(e) => {
                  paramRef.current.desc = e.target.value
                }}
              />
            </div>
            <div className="flex items-center mr20">
              <div className="w70">是否必填:</div>
              <Select
                style={{ width: '200px' }}
                options={[
                  { label: '是', value: 'Y' },
                  { label: '否', value: 'N' },
                ]}
                allowClear
                onChange={(value) => {
                  paramRef.current.required = value
                }}
              />
            </div>
            <Button type="primary" className="mr20" onClick={queryField}>
              查询
            </Button>
          </>
        )}
        {type != 'view' && (
          <>
            <Button
              type="primary"
              className="mr20"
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
              新增一行
            </Button>
            <Button
              type="primary"
              onClick={() => {
                delRow(selectedRowKeys)
              }}
              icon={<PlusOutlined />}>
              批量删除
            </Button>
          </>
        )}
      </div>
      <EditableProTable
        className="edit-table-bus-tree"
        rowClassName={(record) =>
          `tree-row-level-${Number(record?.level) || 0}${
            record?.children?.length ? ' tree-row-has-children' : ''
          }`
        }
        expandable={{
          defaultExpandAllRows: true,
          indentSize: TREE_INDENT_SIZE,
          expandIconColumnIndex: 0,
          expandedRowKeys,
          rowExpandable: (record) => Array.isArray(record?.children) && record.children.length > 0,
          expandIcon: ({ expanded, onExpand, record }) => {
            const hasChildren = Array.isArray(record?.children) && record.children.length > 0
            if (!hasChildren) {
              return null
            }
            return (
              <button
                type="button"
                className={`ant-table-row-expand-icon ${
                  expanded
                    ? 'ant-table-row-expand-icon-expanded'
                    : 'ant-table-row-expand-icon-collapsed'
                }`}
                aria-label={expanded ? '关闭行' : '展开行'}
                aria-expanded={expanded}
                onClick={(e) => {
                  e.stopPropagation()
                  onExpand(record, e)
                }}
              />
            )
          },
          onExpand: (expanded, record) => {
            if (expanded) {
              setExpandedRowKeys([...expandedRowKeys, record?.configNo])
            } else {
              setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.configNo))
            }
          },
        }}
        bordered
        actionRef={actionRef}
        editableFormRef={formRef}
        rowKey="configNo"
        headerTitle=""
        maxLength={5}
        recordCreatorProps={false}
        columns={columns}
        value={dataSource}
        onChange={setDataSource}
        // toolBarRender={() => {
        //   let arr = []
        //   if (type != 'view') {
        //     arr.push(
        //       <Button
        //         type="dashed"
        //         onClick={() => {
        //           const id = `add_0${Date.now()}`
        //           actionRef.current?.addEditRecord?.(
        //             {
        //               id,
        //               level: 0,
        //             },
        //             { newRecordType: 'dataSource', position: 'top' }
        //           )
        //         }}
        //         icon={<PlusOutlined />}>
        //         新增
        //       </Button>
        //     )
        //     return arr
        //   }
        //   return null
        // }}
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
            let arr = [
              <a
                key="addChildrenItem"
                disabled={row?.level > 4 || !/List<Map>|Map/.test(row?.type)}
                onClick={() => {
                  onAdd(actionRef, row)
                }}>
                添加子节点
              </a>,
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
            if (row.isDefault == false || row.isDefault == undefined) {
              //非默认字段可删除
              arr.push(
                <a
                  key="delChildrenItem"
                  onClick={() => {
                    delRow([row.id])
                  }}>
                  删除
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
