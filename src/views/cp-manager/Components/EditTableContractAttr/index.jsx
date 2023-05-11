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

const EditTable = (props) => {
  const {
    title,
    attributeDataTypeSelect,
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
  const attributeDataTypeSelectMap = getEnumMap(attributeDataTypeSelect)
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()

  const columns = [
    {
      title: '契约属性',
      children: [
        {
          title: <span className="item-required">属性英文名</span>,
          dataIndex: 'attributeCode',
          // width: 200,
          ellipsis: true,
          fixed: 'left',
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
                {row?.attributeCode}
              </Button>
            )
          },
        },
        {
          title: <span className="item-required">属性中文名</span>,
          dataIndex: 'attributeName',
          ellipsis: true,
          fixed: 'left',
          // width: 200,
          readonly: true,
          editable: false,
        },
        {
          title: <span className="item-required">数据类型</span>,
          dataIndex: 'attributeDataType',
          valueEnum: attributeDataTypeSelectMap,
          width: 120,
          readonly: true,
          editable: false,
        },
      ],
    },
    {
      title: '异步补齐',
      align: 'left',
      children: [],
    },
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
        return <Switch disabled={true} checked={row?.[dataIndex]}></Switch>
      },
      valueType: 'switch',
      width: 100,
      align: 'center',
    }
  })
  columns[1].children = scenesChildrenColumns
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
  useEffect(() => {
    dataSourceCopy.current = dataSource
    !isView && setEditableRowKeys(dataSource?.map((item) => item.id) || [])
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
  return (
    <div className="editTableInput">
      <Card title={title}>
        <EditableProTable
          expandable={{
            defaultExpandAllRows: true,
            indentSize: 10,
          }}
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
          maxLength={5}
          recordCreatorProps={false}
          columns={columns}
          toolBarRender={() => []}
          editable={
            isView
              ? false
              : {
                  type: 'multiple',
                  editableKeys,
                  form: tableForm,
                  onChange: setEditableRowKeys,
                  // 实时保存
                  onValuesChange: (record, recordList) => {
                    setDataSource(recordList)
                  },
                  actionRender: () => {
                    return []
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
          // pagination={{
          //   pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
          // }}
          pagination={false}
          toolbar={false}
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
