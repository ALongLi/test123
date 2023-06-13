import { getAllBwListNos, getDimensionsByNo } from '@/services/common'
import { EditableProTable } from '@ant-design/pro-table'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { Tag,Popover,Space } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { useRef } from 'react'
import DimensionInput from './DimensionInput'
import TimeInput from './TimeInput'
import './index.scss'

const Index = (props) => {
  const {
    dataSource,
    setDataSource,
    editableKeys,
    setEditableRowKeys,
    actionsType,
    formQmq,
    formEmail,
    formEngine,
  } = props
  const editorFormRefQmq = useRef()
  const editorFormRefEmail = useRef()
  const editorFormRefCounter = useRef()
  const {dataSourceEngine } = dataSource
  const  [state,setState] = useSetState({
    bwList:[]
  })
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
      fieldProps:{
        placeholder:'请输入域账号，如：chenql,xinlin'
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
  const columnsEngine = [
    {
      title: '名单库编号',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      width: 140,
      // valueEnum: state.bwList,
      valueType: 'select',
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: state.bwList,
          onChange: async (value) => {
            // const vals =  from.getFieldsValue()
            const { body,code } = await getDimensionsByNo( value)
            if (code == '-1') {
              setState({
                [value]:[]
              })
            } else {
              setState({
                [value]:body ||[]
              })
            }
            const { dataSourceEngine } = dataSource
            dataSourceEngine[rowIndex].dataMap=[{  key:undefined,value:undefined}]
            dataSourceEngine[rowIndex].listNo=value

             from.setFieldsValue({
              [rowKey]:{
                dataMap:[{
                  key:undefined,value:undefined
                }],

              },
             })


            setDataSource({
              dataSourceEngine:dataSourceEngine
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
      width: 600,
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.prop)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },

      renderFormItem: (_,{record}) => {
        const { dataSourceEngine } = dataSource
        return <DimensionInput formEngine={formEngine} setDataSource={setDataSource} dataSourceEngine={dataSourceEngine} key={record?.id} name={record?.id} dimensions={state[record?.listNo]} />
      },
      render(_,{dataMap}) {
        console.log("record",dataMap)
        return dataMap.map(({key,value})=>{
          return <>
           <Tag>{key?.replace('dataMap.','')} : {value?.replace('$','')}  </Tag> <br />
          </>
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
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      width:140,
      formItemProps: () => {
        return {
          rules: [  { validator: async (
            _,
            val,
            callback,
            msg = '此项为必填项'
          ) => {
            if (val?.slice(0,-1)) {
              return Promise.resolve()
            } else {
              return Promise.reject(new Error(msg))
            }
          } },],
        }
      },
      renderFormItem: () => {
        return <TimeInput  />
      },
      render(_,record) {
        return <TimeInput disabled={true}  value={record.ttl} />
      },
      valueType: 'digit',
      ellipsis: true,
    },
    {
      title: '操作',
      valueType: 'option',
      width:80,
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
    const { dataSourceQmq, dataSourceEmail, dataSourceEngine } = dataSource
    setEditableRowKeys({
      editableKeysQmq: dataSourceQmq.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysEmail: dataSourceEmail.map((item) => item.id),
    })
    setEditableRowKeys({
      editableKeysCounter: dataSourceEngine?.map((item) => item.id),
    })
  }, [actionsType])


  useAsyncEffect(async () => {
    const { body } = await getAllBwListNos()
    setState({
      bwList:body.map((value)=>({
        label:value,
        value,
      }))
    })
    await dataSourceEngine.myForEach(async ({listNo}) => {
      const { body,code } = await getDimensionsByNo( listNo)
      if (code == '-1') {
        setState({
          [listNo]:[]
        })
      } else {
        setState({
          [listNo]:body ||[]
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
            // onValuesChange: (record, recordList) => {
            //   setDataSource({
            //     dataSourceQmq: recordList,
            //   })
            // },
            // onCancel: (rowKey) => {
            //   // 只重置当前行  reset only the current row
            //   formQmq.resetFields([rowKey])
            // },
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
                      决策操作设置名单永久有效期(代表截止时间为2099-12-31
                      23:59:59)，
                      <br /> 若对应为counter名单库，在counter名单库下线之前，同步到counter名单库时永久对应有效期为50年(适配现counter名单库支持的最大时间)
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
    </div>
  )
}
export default Index
