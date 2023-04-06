import React, { useState, useEffect, useRef } from 'react'
 import { Modal, message, notification, Table, Collapse } from 'antd'
 import { connect } from 'react-redux'
 import { testModel } from '@/services/model-platform'
 import ProForm, { ProFormTextArea, ModalForm } from '@ant-design/pro-form'
 
 const { Panel } = Collapse

 const formItemLayout = {
   wrapperCol: {
     span: 24,
   },
 }
 
 const TestModal = (props) => {
   const { form, testModalVisible, setTestModalVisible } = props
   const modalForm = useRef()
   const [isModalOpen, setIsModalOpen] = useState(false)
   const [testResult, setTestResult] = useState('')
   const [testInputs, setTestInputs] = useState('')
   const [tips, setTips] = useState([])
 
   const submit = async (values) => {
     const fileId = form?.current?.getFieldValue('fileId')
     const fileName = form?.current?.getFieldValue('fileName')
     const inputs = form?.current?.getFieldValue('inputs')
     const outputs = form?.current?.getFieldValue('outputs')
     const inputValues = values?.inputValues
     inputs.map((input) => {
      input.valueType = input.valueSelect[0]
      input.value = input.valueSelect[1]
    })
     if (!fileId || !fileName) {
       message.error('文件不可为空！')
       return
     }
 
     let res = await testModel({
      fileId,
      fileName,
      outputs,
      inputs,
      nseRiskFact: inputValues,
    })
     if (res.code === '0') {
       setIsModalOpen(true)
       setTestResult(JSON.stringify(res?.body?.outputs, null, 2))
       setTestInputs(JSON.stringify(res?.body?.inputs, null, 2))
       setTips(res?.body?.messages)
     } else {
       notification['error']({
         message: '测试失败!',
         description: res.message,
         duration: 5,
         key: 'error',
       })
     }
   }

   const tipColumns = [
    {
      title: '参数',
      dataIndex: 'key',
      key: 'key',
      width: 300,
    },
    {
      title: '特征/属性',
      dataIndex: 'value',
      key: 'value',
      width: 300,
    },
    {
      title: '描述',
      dataIndex: 'message',
      key: 'message',
      width: 300,
    },
  ]

 
   return (
     <>
       <ModalForm
         formRef={modalForm}
         title="测试"
         width={1000}
         visible={testModalVisible}
         onFinish={submit}
         modalProps={{
           onCancel: () => setTestModalVisible(false),
         }}
         layout="horizontal">
         <ProFormTextArea
           name="inputValues"
           placeholder="请填入riskFact, 特征属性的值取自于riskFact.properties。"
           fieldProps={{ rows: 12 }}
           rules={[{ required: true, message: '请输入测试数据' }]}
         />
       </ModalForm>
       <Modal
         title="测试结果"
         visible={isModalOpen}
         width={1000}
         onOk={() => setIsModalOpen(false)}
         onCancel={() => setIsModalOpen(false)}>
         <>
           <Collapse defaultActiveKey={['testResults', 'testInputs', 'messages']}>
             <Panel header="测试结果" key="testResults">
               <pre>{testResult}</pre>
             </Panel>
             <Panel header="测试输入" key="testInputs">
               <pre>{testInputs}</pre>
             </Panel>
             {tips && tips?.length > 0 && <Panel header="提示" key="messages"><Table pagination={false} columns={tipColumns} dataSource={tips} /></Panel>}
           </Collapse>
         </>
       </Modal>
     </>
   )
 }
 export default TestModal