import React, { useState, useRef } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Select, Table, Popconfirm, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { connect } from 'react-redux'
// import { useBoolean } from 'ahooks'
import './index.scss'
const { Option } = Select
const waitTime = (time) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, time)
  })
}
export const getEnumMap = (enumMap = [], text = 'label') => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.value) {
      newEnumMap[item?.value] = {
        text: item?.[text],
      }
    }
  })
  return newEnumMap
}
/**
 *统计精度和统计窗口的匹配关系
 * @param {*} val1 统计精度
 * @param {*} val2 统计窗口-时间单位
 * @param {*} val 统计窗口
 */
const validatorTime = (val1, val2, val) => {
  if (val1 && val2 && val) {
    let num1, num2
    switch (val1) {
      case 'SECOND':
        num1 = 60
        break
      case 'MINUTE':
        num1 = 60 * 60
        break
      case 'HOUR':
        num1 = 60 * 60 * 60 * 24
        break
      case 'DAY':
        num1 = 60 * 60 * 60 * 24 * 30
        break

      case 'MONTH':
        num1 = 60 * 60 * 60 * 24 * 30 * 6
        break

      default:
        break
    }
    switch (val2) {
      case 'SECONDS':
        num2 = val
        break
      case 'MINUTES':
        num2 = 60 * val
        break
      case 'HOURS':
        num2 = val * 60 * 60 * 24
        break
      case 'DAYS':
        num2 = val * 60 * 60 * 24 * 30
        break
      case 'MONTHS':
        num2 = val * 60 * 60 * 24 * 30 * 6
        break

      default:
        break
    }
    return num2 > num1 ? false : true
  } else {
    return true
  }
}
const contentDom = () => {
  const columns = [
    {
      title: '统计精度',
      dataIndex: 'accuracy',
    },
    {
      title: '支持最大统计窗口',
      dataIndex: 'timeWindow',
    },
  ]
  const dataSource = [
    {
      accuracy: '月',
      timeWindow: '12个月',
    },
    {
      accuracy: '天',
      timeWindow: '90天',
    },
    {
      accuracy: '小时',
      timeWindow: '168小时',
    },
    {
      accuracy: '分钟',
      timeWindow: '180分钟',
    },
    {
      accuracy: '秒',
      timeWindow: '180秒',
    },
  ]
  return (
    <div>
      <Table dataSource={dataSource} columns={columns} rowKey="accuracy" pagination={false}></Table>
    </div>
  )
}
const EditTable = (props) => {
  const {
    dataSource,
    setDataSource,
    editableKeys,
    setEditableRowKeys,
    proTableForm,
    splitStrategy,
    counterTimeEnum,
    counterTypeEnum,
    counterTimeEnum2,
    type,
  } = props
  const counterTimeEnumMap = getEnumMap(counterTimeEnum)
  const counterTimeEnumMap2 = getEnumMap(counterTimeEnum2)
  const counterTypeEnumMap = getEnumMap(counterTypeEnum)
  const actionRef = useRef()
  const editorFormRef = useRef()

  // const [isBacktracking, { setTrue }] = useBoolean(false)
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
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
          // fieldName: selectObj[0].code || '',
          dataType: selectObj[0].dataType || '',
        },
      })
    }
  }
  // 模糊查询属性字典 --end
  const columns = [
    {
      title: <span className="item-required">统计客体</span>,
      dataIndex: 'fieldName',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: (_, { entry }) => {
        const val = type === 'edit' && entry?.isOnline === true
        return {
          disabled: val === true ? true : false,
          placeholder: '请选择',
        }
      },
      renderFormItem: (dom, { defaultRender, type: formType, recordKey }) => {
        const val = type === 'edit' && dom?.entry?.isOnline === true
        if (formType === 'form') {
          return (
            <Select
              showSearch
              onSearch={handleSearch}
              onSelect={(val) => {
                handleSelect(val, recordKey)
              }}
              notFoundContent={null}
              filterOption={false}
              disabled={val === true}
              allowClear>
              {optionsList.map((item) => (
                <Option key={item.code}>
                  {`${item.code} | ${item?.name}`}
                  {item.originConfigNo ? (
                    <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
                      替代待下线属性:{item.originConfigNo}
                    </span>
                  ) : null}
                </Option>
              ))}
            </Select>
          )
        }
        return defaultRender(dom)
      },
    },
    {
      title: <span className="item-required">统计精度</span>,
      dataIndex: 'accuracy',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      fieldProps: (_, { entry }) => {
        const val = type === 'edit' && entry?.isOnline === true
        return {
          disabled: val === true ? true : false,
          placeholder: '请选择',
        }
      },
      valueEnum: counterTimeEnumMap,
      width: 120,
    },
    // {
    //   title: '统计窗口',
    //   dataIndex: 'timeWindow',
    //   renderFormItem: (_, { defaultRender, isEditable, recordKey, type }, form) => {
    //     if (type === 'form') {
    //       return (
    //         <Input.Group compact>
    //           <Form.Item
    //             name={['timeWindow', 'count']}
    //             noStyle
    //             rules={[{ required: true, message: '请输入' }]}>
    //             <InputNumber min={0} style={{ width: '50%' }} />
    //           </Form.Item>
    //           <Form.Item
    //             name={['timeWindow', 'timeUtil']}
    //             noStyle
    //             rules={[{ required: true, message: '请选择' }]}>
    //             <Select placeholder="请选择" options={counterTimeEnum}></Select>
    //           </Form.Item>
    //         </Input.Group>
    //       )
    //     }
    //     return defaultRender(_)
    //   },
    //   formItemProps: () => {
    //     return {
    //       rules: [{ required: 'true', message: '此项为必填项' }],
    //     }
    //   },
    //   render: (_, record) => {
    //     return `${record?.timeWindow?.count || ''}-${record?.timeUtil?.timeUtil || ''}`
    //   },
    // },
    {
      title: (
        <>
          <span className="item-required">统计窗口</span>
          <Tooltip placement="top" title={contentDom}>
            <QuestionCircleOutlined style={{ marginLeft: 4 }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'timeWindow',
      formItemProps: () => {
        return {
          rules: [
            { required: 'true', message: '此项为必填项' },
            // ({ getFieldValue }) => ({
            //   validator(_, value) {
            //     const accuracyVal = getFieldValue([recordKey || '', 'accuracy'])
            //     const timeUtilVal = getFieldValue([recordKey || '', 'timeUtil'])
            //     if (
            //       !value ||
            //       !accuracyVal ||
            //       !timeUtilVal ||
            //       validatorTime(accuracyVal, timeUtilVal, value)
            //     ) {
            //       return Promise.resolve()
            //     }
            //     return Promise.reject(new Error('不支持最大统计窗口'))
            //   },
            // }),
          ],
        }
      },
      width: 140,
      valueType: 'digit',
      fieldProps: () => {
        return {
          width: '100%',
          min: 1,
        }
      },
    },
    {
      title: <span className="item-required">统计窗口-时间单位</span>,
      dataIndex: 'timeUtil',
      formItemProps: () => {
        return {
          rules: [{ required: 'true', message: '此项为必填项' }],
        }
      },
      valueEnum: counterTimeEnumMap2,
      // width: 120,
    },
    {
      title: <span className="item-required">统计方式</span>,
      dataIndex: 'statisticType',
      valueEnum: counterTypeEnumMap,
      formItemProps: (_, { rowKey, entity }) => {
        return {
          rules: [
            { required: 'true', message: '此项为必填项' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                const recordKey = editableKeys?.[0]
                let dataTypeVal = getFieldValue([recordKey || '', 'dataType'])
                if (!dataTypeVal) {
                  dataTypeVal = entity.fieldDataType
                }
                const values = ['MAX', 'MIN', 'SUM']
                const splitStrategys = ['ACTION_FIELD', 'BOTH_WITH_INDEX', 'BOTH_CROSS_JOIN']
                if (splitStrategys.includes(splitStrategy)) {
                  return Promise.resolve()
                }
                if (dataTypeVal === 'STRING' && values.includes(value)) {
                  return Promise.reject(
                    new Error('最大值、最小值、求和统计方式下，统计客体只能是数值格式')
                  )
                }
                return Promise.resolve()
              },
            }),
          ],
        }
      },
      fieldProps: (_, { entry }) => {
        const val = type === 'edit' && entry?.isOnline === true
        return {
          disabled: val === true ? true : false,
          placeholder: '请选择',
        }
      },
      width: 120,
    },
    {
      title: '去重标识',
      dataIndex: 'removeDuplicateFieldName',
      // valueType: 'select',
      renderFormItem: (dom, { defaultRender, type: formType, recordKey }) => {
        const statisticTypeVal = proTableForm.getFieldValue([recordKey || '', 'statisticType'])
        const val = type === 'edit' && dom?.entry?.isOnline === true
        if (formType === 'form') {
          return (
            <Select
              showSearch
              onSearch={handleSearch}
              notFoundContent={null}
              allowClear
              filterOption={false}
              disabled={
                !(statisticTypeVal === 'LIST' || statisticTypeVal === 'SUM') || val === true
              }>
              {optionsList.map((item) => (
                <Option key={item.code}>
                  {`${item.code} | ${item?.name}`}
                  {item.originConfigNo ? (
                    <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
                      替代待下线属性:{item.originConfigNo}
                    </span>
                  ) : null}
                </Option>
              ))}
            </Select>
          )
        }
        return defaultRender(dom)
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      fixed: 'right',
      render: (text, record, _, action) => {
        let optionDom = getOptionDom(action, record?.actionKey)
        return optionDom
      },
    },
  ]
  const getOptionDom = (action, id) => {
    return [
      <a
        key="editable"
        onClick={() => {
          action?.startEditable?.(id)
        }}>
        编辑
      </a>,
      <Popconfirm
        key="delete"
        title={`确认删除吗?`}
        okText="确定"
        cancelText="取消"
        onConfirm={() => {
          setDataSource(dataSource.filter((item) => item.actionKey !== id))
        }}>
        <a key="delete">删除</a>
      </Popconfirm>,
    ]
  }
  return (
    <>
      <EditableProTable
        actionRef={actionRef}
        editorFormRef={editorFormRef}
        rowKey="actionKey"
        headerTitle=""
        recordCreatorProps={{
          record: () => {
            return {
              actionKey: `0${Date.now()}`,
              key: '自动生成',
            }
          },
          newRecordType: 'dataSource',
          position: 'end',
          creatorButtonText: '新增统计项',
        }}
        columns={columns}
        value={dataSource}
        onChange={setDataSource}
        editable={{
          type: 'single',
          editableKeys,
          form: proTableForm,
          onChange: setEditableRowKeys,
          onSave: async (rowKey, data, row) => {
            console.log(rowKey, data, row)
            await waitTime(100)
          },
          onCancel: (rowKey) => {
            proTableForm.resetFields([rowKey])
          },
          actionRender: (row, config, defaultDom) => {
            // 实时保存
            return [defaultDom.save, defaultDom.delete || defaultDom.cancel]
          },
        }}
        // controlled={true}
        style={{
          marginTop: 20,
        }}
        tableClassName={'myEditTable'}
        scroll={{
          x: 1500,
        }}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    counter: { counterTimeEnum, counterTimeEnum2, counterTypeEnum },
  } = state.common
  return { counterTypeEnum, counterTimeEnum, counterTimeEnum2 }
}
export default connect(mapStateToProps)(EditTable)
