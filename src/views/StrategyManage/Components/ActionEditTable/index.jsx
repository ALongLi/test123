/**
 * 决策操作下拉选择项 下 table表单
 * 
 */
import { getAllBwListNos, getDimensionsByNo,getExtDimensions } from '@/services/common'
import { getAllVariable, getMerchantAction } from '@/services/strategy-manage/action'
import { getAttrFeature } from '@/services/graph'
import { EditableProTable } from '@ant-design/pro-table'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { Tag, Popover, Space,Checkbox,Input ,Form } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { useRef } from 'react'
import TimeInput from './TimeInput'
import VarInput from './VarInput'
import MerchatInput from './MerchatInput'
import DimensionInput from './DimensionInput'
import MutiInput from './MutiInput'
import {WorksheetTypeEnum} from '@/config/strategyManager'
import './index.scss'

const Index = (props) => {
  const {
    dataSource,
    setDataSource,
    editableKeys,
    setEditableRowKeys,
    actionsType,
    formTP,
    formQmq,
    formEmail,
    formEngine,
    formPushVar,
    formMerchat,
    formWorkOrder
  } = props
  const [extForm] = Form.useForm();
  const editorFormRefTP = useRef()
  const editorFormRefQmq = useRef()
  const editorFormRefEmail = useRef()
  const editorFormRefCounter = useRef()
  const { dataSourceEngine,dataSourceVARIABLE,dataSourceMerchant,dataSourceWorkOrder } = dataSource
  const [state, setState] = useSetState({
    bwList: [],
    varList: [],
    merchantList: [],
    dimensionList:[], // 扩展维度的枚举
  })

  //新建商户时初始的输入项
  const createMarchatColumns = () => {
    let columns = []
    state.merchantList.forEach((item) => {
      columns.push({columnName:item.value,columnValue:'',columnValueType:''})
    })
    return columns
  }
   //新增
   const paramLayout = {
    labelCol: {
      span: 6,
    },
    wrapperCol: {
      span: 14,
    },
  }
  // 扩展维度
  const handleValuesChange = (changedValues, allValues) => {
    // 在这里获取输入框的值并作为表单项提交
    console.log('Input values changed:', changedValues);
    console.log('All values:', allValues);
    const { dataSourceEngine } = dataSource
    console.log("dataSourceEngine输入框输入---", dataSourceEngine)
    // dataSourceEngine[rowIndex].dataMap = [{ key: undefined, value: undefined }]
    // dataSourceEngine[rowIndex].listNo = value

    // from.setFieldsValue({
    //   [rowKey]: {
    //     dataMap: [
    //       {
    //         key: undefined,
    //         value: undefined,
    //       },
    //     ],
    //   },
    // })

    // setDataSource({
    //   dataSourceEngine: dataSourceEngine,
    // })
    // 提交数据的逻辑可以在这里执行
  };
  const onInputFinish  = (values) => {
    // 获取整个表单的值
    const formValues = extForm.getFieldsValue();
    console.log('整个表单的值:', formValues);

    // 获取 Form.List 表单的值
    const customFormValues = formValues.customForm;
    console.log('Form.List 表单的值:', customFormValues);

    // 根据需要进一步处理 customFormValues
  };
  const handInputChange = (val, index, type) => {
    console.log("val输入框输入的值变化---",val, index, type)
    const dimensionVal = val?.target?.value;
    // console.log("val输入框输入的值变化2222---",dimensionVal,inputValue)
    //    inputValue.push({
    //     [type]: dimensionVal,
    //   })
    //   console.log("33333333---",inputValue)
    // if (inputValue[index]) {
    // //  inputValue[index][type] = dimensionVal
    // } else {
    //   inputValue.push({
    //     [type]: dimensionVal,
    //   })
   // }

}
  const columnsWorkOrder  = [
    {
      title: '工单类型',
      dataIndex: 'worksheetType',
      ellipsis: true,
      valueType: 'select',
      valueEnum: WorksheetTypeEnum
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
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
            const { dataSourceWorkOrder } = dataSource
            setDataSource({
              dataSourceWorkOrder: dataSourceWorkOrder.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  const columnsMerchat = [
    {
      title: '服务名称',
      dataIndex: 'title',
      ellipsis: true,
      readonly: true,
      editable: (text, record, index) => {
        return false;
      },
      render: () => {
        return <span>商户综合处理服务</span>
      }
    },
    {
      title: '列数据',
      dataIndex: 'columns',
      width:600,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
         console.log("state.attrFeature---",state.attrFeature,recordKey,state.merchantList)
        return (
         <MerchatInput attrFeature={state.attrFeature} recordKey={recordKey} param={state.merchantList} />
        )
      },
      ellipsis: true,
      render(_, { columns,action }){
        return columns?.map(({ columnName, columnValue }) => {
          return (
            <>
              <Tag  style={{marginBottom:"5px"}}>
                <span>列名：{columnName}</span>
                <span>值：{ columnValue}</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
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
            const { dataSourceMerchant } = dataSource
            setDataSource({
              dataSourceMerchant: dataSourceMerchant.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
// 推送实时变量
  const columnsVariable = [
    {
      title: '变量表名',
      dataIndex: 'tableName',
      valueType: 'select',
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.varList,
          onChange: async (value) => {
            const beginTime=new Date().getTime()
            const table= state.varList.filter((item) => {
              return item.value==value
            })[0]

            let tmpCol=[]
            table?.columns?.forEach((item, index) => {
              tmpCol.push({columnName:item.name,columnValue:'',columnValueType:''})
            })
            dataSourceVARIABLE[rowIndex].columns = tmpCol
            dataSourceVARIABLE[rowIndex].tableName=value

            console.log("formPushVar",formPushVar.getFieldsValue())
            console.log("rowKey,rowIndex",rowKey, rowIndex )
            setDataSource({
              dataSourceVARIABLE: [...dataSourceVARIABLE],
            })
            const endTime = new Date().getTime()
            setTimeout(() => {
              setDataSource({
                dataSourceVARIABLE: [...dataSourceVARIABLE],
              })
            }, 100)
           
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '列数据',
      dataIndex: 'columns',
      width:600,
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        let table={}
        if (record?.tableName) {
          table= state.varList.filter((item) => {
            return item.value==record.tableName
          })[0]
        }
        return (
         <VarInput attrFeature={state.attrFeature} recordKey={recordKey} tableObj={table|| {}} />
        )
      },
      ellipsis: true,
      render(_, { columns,action }){
        return columns?.map(({ columnName, columnValue,splitKey }) => {
          return (
            <>
              <Tag  style={{marginBottom:"5px"}}>
                <span>列名：{columnName}</span>
                <span>值：{ columnValue}</span>
                <Checkbox checked={splitKey} style={{marginLeft:'5px',marginRight:'5px'}}/>
                <span>拆</span>
              </Tag>
              <br />
            </>
          )
        })
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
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
            const { dataSourceVARIABLE } = dataSource
            setDataSource({
              dataSourceVARIABLE: dataSourceVARIABLE.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
const columnsTP = [
    {
      title: 'TP账号',
      dataIndex: 'receivers',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项;多个英文逗号隔开，传群ID或者工号' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '通知内容',
      dataIndex: 'content',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.body)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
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
            const { dataSourceTP } = dataSource
            setDataSource({
              dataSourceTP: dataSourceTP.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  const columnsQmq = [
    {
      title: 'QMQ主题',
      dataIndex: 'topic',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '消息内容',
      dataIndex: 'body',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.body)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: 'payloadKey',
      dataIndex: 'payloadKey',
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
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
            const { dataSourceQmq } = dataSource
            setDataSource({
              dataSourceQmq: dataSourceQmq.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  const columnsEmail = [
    {
      title: '收件人',
      dataIndex: 'receivers',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: {
        placeholder: '请输入域账号，如：chenql,xinlin',
      },
      ellipsis: true,
    },
    {
      title: '邮件主题',
      dataIndex: 'subject',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      ellipsis: true,
    },
    {
      title: '邮件内容',
      dataIndex: 'content',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.content)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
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
            const { dataSourceEmail } = dataSource
            setDataSource({
              dataSourceEmail: dataSourceEmail.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  // 推送引擎名单库
  const columnsEngine = [
    {
      title: '名单库编号',
      // 配置表单项（FormItem）的属性 包含了表单项的验证规则和其他属性
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      width: 140,
      // valueEnum: state.bwList,
      valueType: 'select',
      // 配置表格列中编辑字段（field）的属性 于设置输入框的特定属性、事件处理程序等
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.bwList,
          onChange: async (value) => {
            // const vals =  from.getFieldsValue()
            const { body, code } = await getDimensionsByNo(value)
            if (code == '-1') {
              setState({
                [value]: [],
              })
            } else {
              setState({
                [value]: body || [],
              })
            }
            const { dataSourceEngine } = dataSource
            dataSourceEngine[rowIndex].dataMap = [{ key: undefined, value: undefined }]
            dataSourceEngine[rowIndex].listNo = value

            from.setFieldsValue({
              [rowKey]: {
                dataMap: [
                  {
                    key: undefined,
                    value: undefined,
                  },
                ],
              },
            })

            setDataSource({
              dataSourceEngine: dataSourceEngine,
            })
            // console.log(value)
          },
        }
      },

      dataIndex: 'listNo',
      ellipsis: true,
    },
    {
      title: '维度',
      dataIndex: 'dataMap',
      width: 350,
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      // 渲染表单项的回调 会在用户点击编辑按钮进入编辑模式时触发
      renderFormItem: (_, { record }) => {
        const { dataSourceEngine } = dataSource
        return (
          <DimensionInput
            formEngine={formEngine}
            setDataSource={setDataSource}
            dataSourceEngine={dataSourceEngine}
            key={record?.id}
            name={record?.id}
            dimensions={state[record?.listNo]}
          />
        )
      },
      render(_, { dataMap }) {
        console.log('record', dataMap)
        return dataMap.map(({ key, value }) => {
          return (
            <>
              <Tag>
                {key?.replace('dataMap.', '')} : {value?.replace('$', '')}{' '}
              </Tag>{' '}
              <br />
            </>
          )
        })
      },
      ellipsis: true,
    },
    {
      title: '录入描述',
      dataIndex: 'listHitDetail',
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      // ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      width: 140,
      formItemProps: () => {
        return {
          rules: [
            {
              validator: async (_, val, callback, msg = '此项为必填项') => {
                if (val?.slice(0, -1)) {
                  return Promise.resolve()
                } else {
                  return Promise.reject(new Error(msg))
                }
              },
            },
          ],
        }
      },
      renderFormItem: () => {
        return <TimeInput columns />
      },
      render(_, record) {
        return <TimeInput disabled={true} value={record.ttl} />
      },
      valueType: 'digit',
      ellipsis: true,
    },
{
      title: '关联名单id',
      dataIndex: 'relationId',
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    //  ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '扩展维度',
      width: 260,
      dataIndex: 'extDataMap',
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      renderFormItem: (_, { record, recordKey, ...rest }) => {
        const { dataSourceEngine } = dataSource
          //console.log("record引擎---",value,state.dimensionList)
          console.log("dataSourceEngine引擎---", dataSourceEngine)
          const enumData  = state.dimensionList
        return (
          <MutiInput enumData={enumData} recordKey={recordKey} />
        )
      },
     
    //   renderFormItem: (_, { value, onChange }) => {
    //     const { dataSourceEngine } = dataSource
    //     console.log("record引擎---",value,state.dimensionList)
    //     console.log("dataSourceEngine引擎---", dataSourceEngine)
    //     const enumData  = state.dimensionList
    //     const handleInputChange = (e) => {
    //       const newValue = e.target.value;
    //       onChange(newValue);
    //     };
    //     return (
    //       <>
          
    //        <Form.List
    //           initialValue={Array.from({ length: 5 }, () => ({ value: '' }))}
    //           name="extDataMap"
    //         >
    //           {(fields, { add }) => (
    //             <>
    //               {fields.map(({ key, name, fieldKey }) => (
    //                 <div key={key}>
    //                   <Form.Item
    //                     {...name}
    //                     fieldKey={fieldKey}
    //                     label={enumData[key]?.label}
    //                   >
    //                     <Input
    //                       placeholder={`请输入${enumData[key]?.desc}`}
    //                       onChange={handleInputChange}
    //                       // onChange={(e) => {
    //                       //   // 在输入框值发生变化时更新表单数据
    //                       //   const newValue = { ...value };
    //                       //   newValue[key] = e.target.value;
    //                       //   onChange(newValue);
    //                       // }}
    //                     />
    //                   </Form.Item>
    //                 </div>
    //               ))}
    //             </>
    //           )}
    //         </Form.List>
    //       </>
    //     )
    // },
    },

    {
      title: '操作',
      valueType: 'option',
      width: 80,
      render: (text, record, _, action) => [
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
            const { dataSourceEngine } = dataSource
            setDataSource({
              dataSourceEngine: dataSourceEngine.filter((item) => item.id !== record.id),
            })
          }}>
          删除
        </a>,
      ],
    },
  ]
  useUpdateEffect(() => {
    const {dataSourceTP, dataSourceQmq, dataSourceEmail, dataSourceEngine, } = dataSource
    setEditableRowKeys({
      editableKeysTP: dataSourceTP.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysQmq: dataSourceQmq.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysEmail: dataSourceEmail.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysCounter: dataSourceEngine?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysVARIABLE: dataSourceVARIABLE?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysMerchant: dataSourceMerchant?.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysWorkOrder: dataSourceWorkOrder?.map((item) => item.id),
    })
  }, [actionsType])

  useAsyncEffect(async () => {
    //所有名单库
    const { body } = await getAllBwListNos()
    const bwList = body.map((value) => ({
      label: value,
      value,
    }))

    //所有变量
    const { body: allVar } = await getAllVariable()
    const varList = allVar.map((item) => ({
      label: item.name,
      value: item.name,
      columns: item.columns,
    }))

    //所有商户类型
    const { body: merchant } = await getMerchantAction()
    const merchantList = merchant.map((item) => ({
      label: `${item.value}(${item.label})`,
      value: item.value,
    }))

    //变量表用到的指标特征数据
    const attrFeature = await getAttrFeature({ masterDecisionFlowNo: '' })

    // 推送引擎名单 扩展维度枚举值
    const { body:allExtDimensions } = await getExtDimensions()
    console.log("data扩展维度----", body )
    const dimensionList = allExtDimensions
    setState({
      bwList,
      varList,
      merchantList,
      attrFeature,
      dimensionList
    })
    await dataSourceEngine.myForEach(async ({ listNo }) => {
      const { body, code } = await getDimensionsByNo(listNo)
      if (code == '-1') {
        setState({
          [listNo]: [],
        })
      } else {
        setState({
          [listNo]: body || [],
        })
      }
    })

    // const res = await queryAttributeDictPageList({
    //   pageNo:1,
    //   pageSize:1000
    // })
  }, [])
  return (
    <div className="action-table mt10">
      {actionsType.includes('SEND_TRIPPAL') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefTP}
          value={dataSource?.dataSourceTP}
          onChange={(val) => {
            setDataSource({
              dataSourceTP: val,
            })
          }}
          headerTitle="发送TP通知"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'SEND_TRIPPAL' }),
            creatorButtonText: '新增发送TP通知',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => [
         
          ]}
          columns={columnsTP}
          editable={{
            type: 'multiple',
            form: formTP,
            editableKeys: editableKeys?.editableKeysTP,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysTP: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {actionsType.includes('SEND_QMQ') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefQmq}
          value={dataSource?.dataSourceQmq}
          onChange={(val) => {
            setDataSource({
              dataSourceQmq: val,
            })
          }}
          headerTitle="发送QMQ消息"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'SEND_QMQ' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '新增发送QMQ消息',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => [
            // <Button
            //   type="text"
            //   key="rows"
            //   onClick={() => {
            //     const rows = editorFormRef.current?.getRowsData?.()
            //     console.log(rows)
            //   }}>
            //   获取 table 的数据
            // </Button>,
          ]}
          columns={columnsQmq}
          editable={{
            type: 'multiple',
            form: formQmq,
            editableKeys: editableKeys?.editableKeysQmq,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysQmq: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
      {actionsType.includes('SEND_EMAIL') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefEmail}
          value={dataSource?.dataSourceEmail}
          onChange={(val) => {
            setDataSource({
              dataSourceEmail: val,
            })
          }}
          headerTitle="发送邮件"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'SEND_EMAIL' }),
            creatorButtonText: '新增发送邮件',
            newRecordType: 'dataSource',
          }}
          columns={columnsEmail}
          editable={{
            type: 'multiple',
            form: formEmail,
            editableKeys: editableKeys?.editableKeysEmail,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysEmail: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
            // onValuesChange: (record, recordList) => {
            //   setDataSource({
            //     dataSourceEmail: recordList,
            //   })
            // },
          }}
          bordered
          controlled={true}
        />
      )}
      {/* 推送引擎名单库 */}
      {actionsType.includes('PUSH_ENGINE_LIST') && (
        <EditableProTable
          rowKey="id"
          editableFormRef={editorFormRefCounter}
          value={dataSource?.dataSourceEngine}
          onChange={(val) => {
            setDataSource({
              dataSourceEngine: val,
            })
          }}
          headerTitle={
            <Space>
              推送引擎名单库
              <Popover
                content={
                  <>
                    <div>
                      决策操作设置名单永久有效期(代表截止时间为2099-12-31 23:59:59)，
                      <br />{' '}
                      若对应为counter名单库，在counter名单库下线之前，同步到counter名单库时永久对应有效期为50年(适配现counter名单库支持的最大时间)
                    </div>
                  </>
                }
                title="说明">
                <ExclamationCircleOutlined />
              </Popover>
            </Space>
          }
          recordCreatorProps={{
            position: 'end',
            record: () => ({
              id: `0${Date.now()}`,
              action: 'PUSH_ENGINE_LIST',
              listNo: undefined,
              dataMap: [{ key: undefined, value: undefined }],
            }),
            creatorButtonText: '新增推送引擎名单库',
            newRecordType: 'dataSource',
          }}
          columns={columnsEngine}
          editable={{
            type: 'multiple',
            form: formEngine,
            editableKeys: editableKeys?.editableKeysCounter,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysCounter: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
            // onValuesChange: (record, recordList) => {
            //   debugger
            //   setDataSource({
            //     dataSourceEngine: recordList,
            //   })
            // },
          }}
          bordered
          controlled={true}
        />
      )}

      {/* 推送实时变量 */}
      {actionsType.includes('PUSH_VARIABLE') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceVARIABLE}
          onChange={(val) => {
            setDataSource({
              dataSourceVARIABLE: val,
            })
          }}
          headerTitle="推送实时变量"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'PUSH_VARIABLE' }),
            // newRecordType: 'dataSource',
            creatorButtonText: '推送实时变量',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsVariable}
          editable={{
            type: 'multiple',
           form: formPushVar,
            editableKeys: editableKeys?.editableKeysVARIABLE,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysVARIABLE: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}

        {/* 商户综合处理服务 */}
        {actionsType.includes('MERCHANT_DISPOSAL') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceMerchant}
          onChange={(val) => {
            setDataSource({
              dataSourceMerchant: val,
            })
          }}
          headerTitle="商户综合处理服务"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`,title:'商户综合处理服务', action: 'MERCHANT_DISPOSAL',columns:createMarchatColumns() }),
            // newRecordType: 'dataSource',
            creatorButtonText: '商户综合处理服务',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsMerchat}
          editable={{
            type: 'multiple',
           form: formMerchat,
            editableKeys: editableKeys?.editableKeysMerchant,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysMerchant: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}


        {/* 推送工单 */}
        {actionsType.includes('CREATE_WORKSHEET') && (
        <EditableProTable
          rowKey="id"
          //  editableFormRef={editorFormRefQmq}
          value={dataSourceWorkOrder}
          onChange={(val) => {
            setDataSource({
              dataSourceWorkOrder: val,
            })
          }}
          headerTitle="创建工单"
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({ id: `0${Date.now()}`, action: 'CREATE_WORKSHEET'}),
            // newRecordType: 'dataSource',
            creatorButtonText: '推送工单',
            newRecordType: 'dataSource',
          }}
          toolBarRender={() => []}
          columns={columnsWorkOrder}
          editable={{
            type: 'multiple',
           form: formWorkOrder,
            editableKeys: editableKeys?.editableKeysWorkOrder,
            onChange: (val) => {
              setEditableRowKeys({
                editableKeysWorkOrder: val,
              })
            },
            actionRender: (row, config, defaultDom) => {
              return [defaultDom.delete || defaultDom.cancel]
            },
          }}
          controlled={true}
          bordered
        />
      )}
    </div>
  )
}
export default Index
