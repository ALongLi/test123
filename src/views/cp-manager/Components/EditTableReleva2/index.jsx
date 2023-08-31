/*
 * @Author: zhenwangYang
 * @Date: 2023-1-10
 * @LastEditTime: 2023-1-29
 * @LastEditors: zhenwangYang
 * @Description: 数据合并-拆分单独入口
 */
import React, { useState, useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Card, Button, Modal } from 'antd'
import { connect } from 'react-redux'
import GraphView from '@/components/Graph2'
import { formatAndOrLeft } from '@/utils/expression'
import { batchAddCachedFields } from '@/services/cp-manager/data-merge'
import { relatedActionList } from '../FormReleva'
import './index.scss'
import ModalBathAdd from '../ModalBathAdd'
import { useSetState } from 'ahooks'
import { getEnumMap } from '@/utils'
const { warning } = Modal
const relatedActionEnum = getEnumMap(relatedActionList, 'label', 'value')
const EditTable = (props) => {
  const {
    title,
    dataSource,
    setDataSource,
    type = 'add',
    inputDataSource,
    relevaRef,
    mergeDataNo,
    tableForm,
    goto,
  } = props
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editableKeys, setEditableRowKeys] = useSetState(() => {
    const ids = dataSource.map((item) => item.id) || []
    return {
      dataMergeKey: type === 'view' ? [] : ids,
    }
  })
  // 批量添加缓存字段
  const [addModalVisible, setAddModalVisible] = useState(false)
  const [relevaSource, setRelevaSource] = useState({})
  const [leftSource, setLeftSource] = useState({})
  const [ruleInfo, setRuleInfo] = useState({ rowIndex: 0, data: '' })
  const actionRef = useRef()
  const myGraphRef = useRef()
  useImperativeHandle(relevaRef, () => ({
    checkForm: async () => {
      await tableForm?.validateFields()
    },
  }))

  useEffect(() => {
    let newData = {},
      relevaData = {}
    inputDataSource?.fields?.forEach((item) => {
      newData[item.value] = `${item.label}`
    })
    const data = inputDataSource?.fields?.map((item) => {
      return { code: item.value, name: item.label }
    })
    relevaData = formatAndOrLeft(data)
    setRelevaSource(newData)
    setLeftSource(relevaData)
  }, [inputDataSource])

  const handleOk = async () => {
    const { rowIndex, recordKey } = ruleInfo
    const result = await myGraphRef.current.getGraphData()
    if (result.code === '-1') {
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
    tableForm.setFieldsValue({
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
      title: <span className="item-required">场景英文名</span>,
      dataIndex: 'sceneCodes',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: () => {
        return {
          showSearch: true,
          placeholder: '本CP点下所有场景,支持多选',
          mode: 'multiple',
          options: inputDataSource?.scenes,
        }
      },
      // width: 200,
    },
    {
      title: <span className="item-required">关联字段</span>,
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
      fieldProps: (form, { rowKey }) => {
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
          placeholder: '属性中检索',
        }
      },
      // width: 300,
    },
    {
      // title: <span className="item-required">关联行为</span>,
      title: '关联行为',
      dataIndex: 'relatedAction',
      valueEnum: relatedActionEnum,
      width: 100,
    },
    {
      title: <span className="item-required">缓存字段</span>,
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
      fieldProps: () => {
        return {
          showSearch: true,
          mode: 'multiple',
          placeholder: '从属性中检索',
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
          placeholder: '请输入',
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
    },
    {
      title: <span className="item-required">有效期(天)</span>,
      dataIndex: 'validTime',
      valueType: 'digit',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: () => {
        return {
          //max: 365,
          min: 1,
          style: { width: '95%' },
        }
      },
      width: 150,
    },
  ]
  const addDom = (
    <a
      key="add"
      onClick={() => {
        setAddModalVisible(true)
      }}>
      批量添加
    </a>
  )
  if (type === 'edit') {
    columns.push({
      title: '操作',
      valueType: 'option',
      width: 100,
      render: (text, record, _, action) => {
        let btn = [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
        ]
        return btn
      },
    })
  }
  /**
   * 批量添加缓存字段
   * @param {*} vals
   */
  const handleBathAdd = async (vals) => {
    let res = await batchAddCachedFields({
      ...vals,
      mergeDataNo: mergeDataNo,
    })
    if (res.code === '0') {
      let { failList, successList, latestVersion } = res?.body || {}
      const searchParams = new URL(location.href).searchParams
      const ruleVersion = searchParams.get('ruleVersion') || ''
      const errInfo = failList?.join(',')
      Modal.info({
        title: '批量添加结果明细',
        content: (
          <div>
            <p>添加成功{successList.length}个</p>
            <p>
              添加失败{failList.length}个,{errInfo}
            </p>
          </div>
        ),
        zIndex: 1002,
        onOk: () => {
          if (successList?.length > 0) {
            if (String(ruleVersion) === String(latestVersion)) {
              location.reload()
            } else {
              goto(
                `/cp-manager/data-merge/details?ruleNo=${mergeDataNo}&ruleVersion=${latestVersion}&type=edit`
              )
            }
          }
        },
      })
    }
  }
  return (
    <div>
      <Card title={title}>
        <EditableProTable
          actionRef={actionRef}
          bordered
          rowKey="id"
          headerTitle=""
          maxLength={1}
          recordCreatorProps={false}
          columns={columns}
          value={dataSource}
          onChange={setDataSource}
          editable={{
            type: 'single',
            editableKeys: editableKeys?.dataMergeKey,
            onChange: (val) => {
              setEditableRowKeys({
                dataMergeKey: val,
              })
            },
            form: tableForm,
            onValuesChange: (record, recordList) => {
              setDataSource(recordList)
            },
            actionRender: () => {
              return type === 'edit' ? [addDom] : []
            },
          }}
          tableClassName={'myEditTable'}
          toolBarRender={() => []}
        />
      </Card>
      <Modal
        wrapClassName={'myRelevaModal'}
        destroyOnClose={true}
        width={'75%'}
        title="编辑条件"
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}>
        <GraphView
          ref={myGraphRef}
          graphRef={myGraphRef}
          id="graph-strategy-event"
          graphData={ruleInfo?.data?.conditionExpression || ''}
          attrFeature={leftSource}
          highlightID={[]}
          className={'graphBorder'}
        />
      </Modal>
      {/* 批量添加缓存字段 */}
      <ModalBathAdd
        addModalVisible={addModalVisible}
        setAddModalVisible={setAddModalVisible}
        onSubmit={handleBathAdd}
      />
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect },
  } = state.common
  return { attributeDataTypeSelect }
}
export default connect(mapStateToProps)(EditTable)
