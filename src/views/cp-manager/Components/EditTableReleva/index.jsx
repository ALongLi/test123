import React, { useState, useRef, memo, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Col, Space, Button, Select, Modal } from 'antd'
const { warning } = Modal
import { PlusOutlined ,ExclamationCircleOutlined} from '@ant-design/icons'
import { connect } from 'react-redux'
import GraphView from '@/components/Graph2'
import { formatAndOrLeft } from '@/utils/expression'
import './index.scss'
import './index.ctc.css'
import MergeDataImport from '../MergeDataImport/importIndex'
const { Option } = Select
const EditTable = (props) => {
  const {
    title,
    dataSource,
    setDataSource,
    type,
    editableKeys,
    setEditableRowKeys,
    inputDataSource,
    relevaRef,
    sceneCodeFunc,
  } = props
  const [sceneCode, setSceneCode] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [relevaSource, setRelevaSource] = useState({})
  const [leftSource, setLeftSource] = useState({})
  const [ruleInfo, setRuleInfo] = useState({ rowIndex: 0, data: '' })
  const [importVisible, setImportVisible] = useState(false)
  const actionRef = useRef()
  const formRef = useRef()
  const myGraphRef = useRef()
  const [proTableForm] = Form.useForm()

  useImperativeHandle(relevaRef, () => ({
    //公开的函数
    checkForm: async () => {
      //返回的值
      await proTableForm.validateFields()
    },
  }))

  useEffect(() => {
    let newData = {},
      relevaData = {}
    inputDataSource?.forEach((item) => {
      newData[item.code] = `${item.code}|${item.name}`
    })
    relevaData = formatAndOrLeft(inputDataSource)
    setRelevaSource(newData)
    setLeftSource(relevaData)
  }, [inputDataSource])

  const handleOk = async () => {
    const { rowIndex, recordKey } = ruleInfo
    const result = await myGraphRef.current.getGraphData()
    if (result.code == '-1') {
      warning({
        title: `条件表达式验证错误`,
        content: <div className="wsbs">{result.message.join('\n\r')}</div>,
      })
      return
    }
    let data = dataSource.concat()
    data[rowIndex].conditionExpression = result.graphJSON
    // setDataSource 更改关联字段后会导致条件变为空，改为setFieldsValue
    // setDataSource(data)
    proTableForm.setFieldsValue({
      [recordKey || '']: {
        conditionExpression: result.graphJSON || '',
      },
    })
    setIsModalVisible(false)
  }
  const handleCancel = () => {
    setIsModalVisible(false)
  }

  const columns = [
    {
      title: '关联字段',
      dataIndex: 'relatedFields',
      valueType: 'select',
      valueEnum: relevaSource,
      render: (_, reocrd) => {
        return <span className="wsbs">{reocrd?.relatedFields?.join('\n\r')}</span>
      },
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { rowKey, rowIndex }) => {
        if (type == 'edit' && rowKey?.length >= 24) {
          return {
            disabled: true,
            showSearch: true,
            mode: 'multiple',
            placeholder: '从基础+扩展属性中检索',
          }
        }
        return {
          showSearch: true,
          mode: 'multiple',
          placeholder: '从基础+扩展属性中检索',
        }
      },
      width: 300,
    },
    {
      title: '缓存字段',
      dataIndex: 'cachedFields',
      valueEnum: relevaSource,
      render: (_, reocrd) => {
        return <span className="wsbs">{reocrd?.cachedFields?.join('\n\r')}</span>
      },
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { rowKey }) => {
        return {
          showSearch: true,
          mode: 'multiple',
          placeholder: '从基础+扩展属性中检索',
        }
      },
      width: 300,
    },
    {
      title: '前置条件',
      width: 100,
      dataIndex: 'conditionExpression',
      fieldProps: () => {
        return {
          placeholder: '请输入前置条件',
        }
      },
      render: (_, record, index) => {
        return (
          <Button
            size="small"
            type="primary"
            onClick={async () => {
              setIsModalVisible(true)
              //const data = dataSource[index]
              setRuleInfo({ rowIndex: index, data: record })
            }}>
            查看
          </Button>
        )
      },

      renderFormItem: (item, { defaultRender, recordKey, type }) => {
        if (type === 'form') {
          return (
            <Button
              size="small"
              type="primary"
              onClick={async () => {
                setIsModalVisible(true)
                const data = dataSource[item.index]
                setRuleInfo({ rowIndex: item.index, data, recordKey })
              }}>
              编辑条件
            </Button>
          )
        }
        return defaultRender(item)
      },
      // valueEnum: attributeDataTypeSelectMap,
      // width: 110,
    },
    {
      title: '有效期(天)',
      dataIndex: 'validTime',
      valueType: 'digit',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { rowKey }) => {
        return {
          //max: 365,
          min: 1,
          style: { width: '95%' },
        }
      },
      width: 150,
    },
  ]
  if (type !== 'view') {
    columns.push({
      title: '操作',
      valueType: 'option',
      width: 100,
      render: (text, record, _, action) => {
        if (type === 'view') {
          return null
        }
        let btn = [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
        ]
        if (record.canDel) {
          btn.push(
            <a
              key="delete"
              onClick={() => {
                Modal.confirm({
                  title: '确认删除吗？',
                  icon: <ExclamationCircleOutlined />,
                  content: '',
                  okText: '确认',
                  cancelText: '取消',
                  onOk: async (close) => {
                    setDataSource(dataSource.filter((item) => item.id !== record.id))
                  },
                  // centered: true,
                })
               
              }}>
              删除
            </a>
          )
        }
        return btn
      },
    })
  }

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
          editable={{
            type: 'multiple',
            editableKeys,
            form: proTableForm,
            onChange: setEditableRowKeys,
            onValuesChange: (record, recordList) => {
              setDataSource(recordList)
            },
            // onSave: async (rowKey, data, row) => {
            //   await waitTime(300)
            //   setIsAdd(true)
            // },
            // onCancel: (rowKey, row, originRow) => {
            //   if (originRow.relatedFields && originRow.cachedFields &&originRow.validTime ) {
            //     proTableForm.resetFields([rowKey])
            //   } else {
            //     const newdata = dataSource.filter((item) => {
            //       return item.id!=originRow.id
            //     })
            //     setDataSource(newdata)
            //     //setDataSource(loopDataSourceFilter(dataSource, originRow.id))

            //   }
            // },
            actionRender: (row, config, defaultDom) => {
              if (type == 'edit') {
                if (row.canDel == false) {
                  return []
                } else {
                  return [defaultDom.delete]
                }
              } else {
                //新建时都可删
                return [defaultDom.delete]
              }
            },
          }}
          // controlled={true}
          tableClassName={'myEditTable'}
          toolBarRender={() => [
            type !== 'view' && (
              <Button
                type="dashed"
                onClick={() => {
                  const id = (Math.random() * 1000000).toFixed(0)
                  actionRef.current?.addEditRecord?.(
                    {
                      id,
                      conditionExpression: '',
                    },
                    { newRecordType: 'dataSource', position: 'top' }
                  )
                }}
                icon={<PlusOutlined />}>
                新增
              </Button>
            ),
            type == 'edit' && (
              <Button
                key="importMergeData"
                type="primary"
                onClick={() => {
                  let scene = sceneCodeFunc()
                  setSceneCode(scene)
                  setImportVisible(true)
                }}>
                导入
              </Button>
            ),
          ]}
        />
      </Card>

      {/* 导入 */}
      <MergeDataImport
        importVisible={importVisible}
        sceneCode={sceneCode}
        setImportVisible={setImportVisible}
      />

      <Modal
        wrapClassName={'myRelevaModal'}
        destroyOnClose={true}
        width={'75%'}
        title="编辑条件"
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}>
        <GraphView
          graphRef={myGraphRef}
          id="graph-strategy-event"
          graphData={ruleInfo.data.conditionExpression || ''}
          attrFeature={leftSource}
          highlightID={[]}
          className="mih500 graphBorder w100b"
        />
      </Modal>
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect },
  } = state.common
  return { attributeDataTypeSelect }
}
function isEqual(prevProps, nextProps) {
  //数据相同就不更新了
  const key1 = Object.keys(prevProps.inputDataSource)
  const key2 = Object.keys(nextProps.inputDataSource)
  if (key1.length != key2.length) {
    return false
  }
  for (let i = 0; i < key1.length; i++) {
    const arr = key2.filter((item) => {
      return key1[i] == item
    })
    if (arr.length == 0) {
      return false
    }
  }
  return true
}
//export default connect(mapStateToProps)(memo(EditTable,isEqual))
export default connect(mapStateToProps)(EditTable)
