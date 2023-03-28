import React, { useState, useEffect, useRef } from 'react'
 import { Modal, message, notification } from 'antd'
 import { connect } from 'react-redux'
 import { testModel } from '@/services/model-platform'
 import ProForm, { ProFormTextArea, ModalForm } from '@ant-design/pro-form'
 
 const formItemLayout = {
   wrapperCol: {
     span: 24,
   },
 }
 
 const TestModal = (props) => {
   const { form, testModalVisible, setTestModalVisible } = props
   const modalForm = useRef()
   const [isModalOpen, setIsModalOpen] = useState(false)
   const [testResult, setTestResult] = useState("")
 
   const submit = async (values) => {
     const fileId = form?.current?.getFieldValue('fileId')
     const fileName = form?.current?.getFieldValue('fileName')
     const outputs = form?.current?.getFieldValue('outputs')
     const inputValues = values?.inputValues
     if (!fileId || !fileName) {
       message.error('文件不可为空！')
       return
     }
 
     let res = await testModel({ fileId, fileName, inputValues, outputs })
     if (res.code === '0') {
       setIsModalOpen(true)
       setTestResult(JSON.stringify(res.body, null, 2))
     } else {
       notification['error']({
         message: '测试失败!',
         description: res.message,
         duration: 5,
         key: 'error',
       })
     }
   }
 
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
           placeholder="{inputName: inputValue}"
           fieldProps={{ rows: 12 }}
           rules={[{ required: true, message: '请输入测试数据' }]}
         />
       </ModalForm>
       <Modal
         title="测试结果"
         visible={isModalOpen}
         onOk={() => setIsModalOpen(false)}
         onCancel={() => setIsModalOpen(false)}>
         <pre>{testResult}</pre>
       </Modal>
     </>
   )
 }
 export default TestModal