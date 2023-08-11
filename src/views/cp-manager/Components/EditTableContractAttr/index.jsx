/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约-入参信息
 */
import React, { useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Switch, Checkbox, Button } from 'antd'
import { getEnumMap } from '@/utils'
import { connect } from 'react-redux'
// import { useSetState } from 'ahooks'
import './index.scss'
import './index.ctc.css'

const EditTable = (props) => {
  const {
    title,
    dataSource = [],
    setDataSource,
    type,
    editableKeys = [],
    setEditableRowKeys,
    scenesList: { scenesListEnum = {} },
    tableRef,
  } = props
  const isView = type === 'view'
  const dataSourceCopy = useRef([])
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()

  const columns2 = [
    {
      title:'属性英文名',
      dataIndex: 'attributeCode',
      width: 200,
      fixed: 'left',
      ellipsis: true,
      readonly: true,
      editable: false,
      render: (_, row) => {
        const val = row?.attributeConfigNo
        const urlPrefix =
          row?.attributeType === 'Single'
            ? '/cp-manager/attrbute-script/detailsView'
            : '/cp-manager/attrbute-complex/detailsView'
        return (
          <Button type="link" href={`${urlPrefix}?ruleNo=${val}`} target="_blank">
            {`${row?.attributeCode}(${row?.attributeName})(${row?.attributeDataTypeDesc})`}
          </Button>
        )
      },
    },
    // {
    //   title: '属性中文名',
    //   dataIndex: 'attributeName',
    //   ellipsis: true,
    //    width: 100,
    //   readonly: true,
    //   editable: false,
    // },
    // {
    //   title: '数据类型',
    //   dataIndex: 'attributeDataTypeDesc',
    //   width:50,
    //   readonly: true,
    //   editable: false,
    // },
  ]
  const scenesListEnumList = Object.keys(scenesListEnum)
  const scenesChildrenColumns = scenesListEnumList?.map((item) => {
    const dataIndex = `asyncSupplyScenes-${item}`
    const title = isView ? (
      item
    ) : (
      <div className="asyncSupplyScenes-title">
        <p>{item}</p>
        <Checkbox
          disabled={dataSource.length === 0}
          onChange={(e) => {
            checkAll(e, dataIndex)
          }}>
          全选
        </Checkbox>
      </div>
    )
    return {
      title: title,
      dataIndex: dataIndex,
      render: (_, row) => {
        return row[dataIndex] == true ? <span className='fwb'>true</span> : <span>false</span>
      },
      // render: (_, row) => {
      //   return <Switch disabled={true} checked={row?.[dataIndex]} key={dataIndex}></Switch>
      // },
      valueType: 'switch',
      width: 100,
      align: 'center',
    }
  })
  columns2.push(...scenesChildrenColumns)
  if (type != 'view') {
    columns2.push({
      title: '操作',
      width: 150,
      valueType: 'option',
      render: (text, record, _, action) => {
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
        ]
      }
    })
  }
  //全选
  const checkAll = (e, dataIndex) => {
    const newdataSource = dataSource.map((item) => {
      const rowKey = item?.id || ''
      tableForm.setFieldsValue({
        [rowKey]: {
          [dataIndex]: e.target.checked,
        },
      })
      return {
        ...item,
        [dataIndex]: e.target.checked,
      }
    })

    setDataSource(newdataSource)
  }
  // useEffect(() => {
  //   dataSourceCopy.current = dataSource
  //   !isView && setEditableRowKeys(dataSource?.map((item) => item.id) || [])
  // }, [])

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
  return (
    <div className="editTableInput">
      <Card title={title}>
        <EditableProTable
          scroll={{
            x: 1200 + Object.keys(scenesListEnum)?.length * 100,
          }}
          bordered
          actionRef={actionRef}
          editableFormRef={formRef}
          value={dataSource}
          onChange={setDataSource}
          rowKey="id"
          headerTitle=""
          recordCreatorProps={false}
          columns={columns2}
          toolBarRender={() => []}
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
              return [defaultDom.cancel]
            },
          } 
          }
          rowClassName={(record) => {
            if (record.nodeType === 'CATEGORY') {
              return 'gategory-row'
            } else {
              return ''
            }
          }}
          pagination={false}
          
        />
      </Card>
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
