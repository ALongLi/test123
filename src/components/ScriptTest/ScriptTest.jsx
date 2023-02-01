import React, { useRef, useState, useImperativeHandle, useReducer, useEffect } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
// import ProCard from '@ant-design/pro-card'
import { Button, Col, Modal } from 'antd'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { CodeEditor } from '@/components/CodeEditor'

/**
 * This is just a simple version of deep copy
 * Has a lot of edge cases bug
 * If you want to use a perfect deep copy, use lodash's _.cloneDeep
 * @param {Object} source
 * @returns {Object}
 */
export function cloneDeep(source) {
  if (!source && typeof source !== 'object') {
    throw new Error('error arguments', 'deepClone')
  }
  const targetObj = source.constructor === Array ? [] : {}
  Object.keys(source).forEach((keys) => {
    if (source[keys] && typeof source[keys] === 'object') {
      targetObj[keys] = cloneDeep(source[keys])
    } else {
      targetObj[keys] = source[keys]
    }
  })
  return targetObj
}
// import { cloneDeep } from 'lodash'
import ParamList from './ParamList'
import { test, testWithLog } from '@/services/script'
const defaultData = [
  {
    id: Date.now().toString(),
    expectResult: ``,
    result: '',
    isExpect: false,
    paramDtoList: [],
  },
]
{
  /**
   *
   * 详细说明可以查看 http://nseconfig.backend.fat254.qa.nt.ctripcorp.com/swagger-ui/#/%E8%84%9A%E6%9C%AC%E7%9B%B8%E5%85%B3%E6%8E%A5%E5%8F%A3/parseUsingPOST
   * visible 控制模态框显示隐藏变量
   * setVisible  控制模态框显示隐藏方法,取消时,内部会调用 setVisible(false),关闭
   * scriptInfo 脚本信息
   * {
   *  "sceneType": "Attribute",
   * "scriptBody": "string",
   * "scriptNo": "string",
   * "scriptType": "JAVA"
   * }
   *
   * inputParams 入参信息
   *
   * [
   *  {
   *   "dataType": "BOOLEAN",
   *   "paramName": "string",
   *   "value": "string"
   *  }
   *  ]
   */
}
export default function ModalTest(props) {
  const { inputParams, scriptInfo = {}, width = '1200px' } = props
  const { visible, setVisible } = props
  defaultData[0].paramDtoList = cloneDeep(inputParams)
  const data = cloneDeep(defaultData)
  const actionRef = useRef()
  const [editableKeys, setEditableRowKeys] = useState(() => data.map((item) => item.id))
  const [dataSource, setDataSource] = useState(data)
  const [, forceUpdate] = useReducer((x) => x + 1, 0)

  const [resBodyVisible, setResBodyVisible] = useState(false)
  const [resBody, setResBody] = useState({})

  useImperativeHandle(props.onRef, () => {
    // 需要将暴露的接口返回出去
    return {
      handleTest: handleTest,
      setDataSource: setDataSource,
    }
  })

  // useEffect(() => {
  //   console.log('inputParams useEffect', inputParams)
  //   if (dataSource[0].paramDtoList.length === 0) {
  //     const id = Date.now().toString()
  //     setDataSource([
  //       {
  //         id,
  //         expectResult: ``,
  //         result: '',
  //         isExpect: false,
  //         paramDtoList: cloneDeep(inputParams),
  //       },
  //     ])
  //     setEditableRowKeys([id])
  //   }
  //   forceUpdate()

  //   console.log('inputParams useEffect', dataSource)
  // }, [JSON.stringify(inputParams)])

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      width: '100px',
      editable: false,

      render: (_, row, index) => index + 1,
    },
    {
      title: scriptInfo.dvType === 'MODEL' ? '模型名' : '入参',
      dataIndex: 'paramDtoList',
      width: '240px',
      renderFormItem: () => {
        return <ParamList inputParams={cloneDeep(inputParams)} />
      },
      render: (_) => {
        return (
          <>
            {Array.isArray(_)
              ? (_ || []).map((item) => (
                  <>
                    <Col span={8} key={item.paramName} style={{ marginBottom: '10px' }}>
                      <span style={{ width: '100%' }}>{item.paramName}:</span>
                      <span style={{ width: '100%' }}>{item.value}</span>
                    </Col>
                  </>
                ))
              : _}
          </>
        )
      },
    },

    {
      title: scriptInfo.dvType === 'MODEL' ? '模型输入参数' : '上下文参数',
      dataIndex: 'contextParams',
      initialValue:
      scriptInfo.dvType === 'MODEL'
          ? `{
      "inputName":"inputValue"
      }`
          : `{
        "eventId": "testEventId",
        "eventPoint": "testEp",
        "scene": "testScene"
      }`,
      valueType: 'code',
      width: '250px',
    },
    {
      title: '预期结果',
      dataIndex: 'expectedResult',
      valueType: 'code',
      width: '200px',
    },

    {
      title: '输出结果',
      dataIndex: 'result',
      // 不允许编辑
      editable: false,
      render: (_, row) => {
        return row?.result
      },
    },
    {
      title: '符合预期',
      dataIndex: 'isExpect',
      editable: false,
      width: '100px',
      render: (_, row) => {
        // console.log('row', row)
        if (!row.expectResult && row?.result) {
          return <>符合</>
        }
        if (!row?.result) return _

        // 比对预期结果于结果的值
        return (
          <>
            {row?.result && row.expectResult && row.expectResult == row?.result ? '符合' : '不符合'}
          </>
        )
      },
    },
    {
      title: 'traceLog',
      dataIndex: 'scriptBody',
      // valueType: 'jsonCode',
      // valueType: 'textarea',
      ellipsis: true,

      // width: 150,
      renderFormItem: (item, { defaultRender, recordKey, type }) => {
        // console.log('item', item)
        if (type === 'form') {
          return (
            item?.entry?.traceLog && (
              <Button
                size="small"
                type="primary"
                onClick={() => {
                  setResBody(JSON.stringify(item?.entry?.traceLog, null, 2).replace(/\\"/g, ''))
                  // setResBody('asdasdasdasdasd')
                  setResBodyVisible(true)
                }}>
                点击查看
              </Button>
            )
          )
        }
        return defaultRender(item)
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: '120px',

      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
      ],
    },
  ]

  const handleCopy = (row) => {
    let id = Date.now().toString()
    const cloneRow = cloneDeep(row)

    const data = [
      ...dataSource,
      {
        ...cloneRow,
        id,
      },
    ]
    setDataSource(data)
    setEditableRowKeys([...editableKeys, id])
    // onChange(data)
  }

  const handleTest = async () => {
    forceUpdate()
    const { ruleNo, ruleVersion } = scriptInfo
    const paramGroupList = dataSource.map((item) => ({
      paramDtoList: item.paramDtoList,
      contextParams: item.contextParams,
      expectedResult: item.expectedResult,
    }))
    const params = {
      configNo: ruleNo,
      configVersion: ruleVersion,
      paramGroupList,
      ...scriptInfo,
    }

    // TODO 在这里发请求然后比对结果,给dataSource 赋值执行结果
    // Loading.show({ content: '正在测试', isShowCancel: false, needMask: false })

    let { body, code, message } = await testWithLog(params)
    // Loading.hide()
    if (code !== '0') {
      Modal.error({
        width: '50%',
        title: '测试失败',
        content: <pre className="code">{message}</pre>,
        zIndex: 1100,
      })

      return false
    }

    if (!body) {
      body = new Array(paramGroupList.length).fill(1).map(() => '')
    }

    let testDataSource = dataSource.map((item, index) => ({
      ...item,
      result: body[index]?.resultVal,
      traceLog: body[index]?.traceLog,
    }))
    setDataSource(testDataSource)
  }
  const handleOk = () => {
    setVisible(false)
  }

  const handleCancel = () => {
    // scriptRef.current.setDataSource(defaultData)
    const data = cloneDeep(defaultData)
    let id = Date.now().toString()
    setDataSource([
      {
        ...data[0],
        id,
      },
    ])

    setEditableRowKeys([id])

    setVisible(false)
  }

  const handleResCancel = () => {
    setResBodyVisible(false)
  }
  return (
    <>
      <Modal
        width={width}
        title="测试脚本"
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
        zIndex={1002}
        footer={[
          <Button key="back" onClick={handleCancel}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={handleTest}>
            测试
          </Button>,
        ]}>
        <div style={{ height: '70vh', overflowY: 'auto' }}>
          <EditableProTable
            columns={columns}
            rowKey="id"
            actionRef={actionRef}
            value={dataSource}
            onChange={setDataSource}
            recordCreatorProps={{
              newRecordType: 'dataSource',
              record: () => ({
                ...defaultData,
                id: Date.now().toString(),
                paramDtoList: cloneDeep(inputParams),
              }),
              creatorButtonText: '添加测试case',
            }}
            toolBarRender={false}
            editable={{
              type: 'multiple',
              editableKeys,
              actionRender: (row, config, defaultDoms) => {
                return [
                  <>
                    <a onClick={() => handleCopy(row)}>复制</a>
                  </>,
                  defaultDoms.delete,
                ]
              },
              onValuesChange: (record, recordList) => {
                // console.log(recordList, 'recordList')
                setDataSource(recordList)
                // onChange(recordList)
              },
              onChange: setEditableRowKeys,
            }}
          />
        </div>
      </Modal>

      <Modal
        width={width}
        title="响应详情"
        open={resBodyVisible}
        // onOk={handleOk}
        onCancel={handleResCancel}
        zIndex={1100}
        footer={[
          <Button key="back" onClick={handleResCancel}>
            取消
          </Button>,
        ]}>
        <div style={{ height: '430px', overflowY: 'auto' }}>
          <CodeEditor
            side={false}
            value={resBody}
            showFooter={false}
            showHead={false}
            language="json"
          />
        </div>
      </Modal>
    </>
  )
}
