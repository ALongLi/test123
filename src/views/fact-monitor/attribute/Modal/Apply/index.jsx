import React, { useEffect, useRef, useState } from 'react'
// import { applyEnable } from '@/services/feature-manage'
import { ModalForm, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import {getMyDashboards} from '@/services/fact-monitor/definition'
// import { message } from 'antd'
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 18,
  },
}
function Index(props) {
  const {
    batchVisible,
    setBatchVisible,
    handle,
  } = props
  const [dashboards,setDashBoards]=useState([])
  const formRef = useRef()
  useEffect(() => {
    ;(async () => {
      const dashboarsList = await getMyDashboards()
      let arr = []
      if (dashboarsList.code == '0') {
        dashboarsList.body.forEach((item) => {
          arr.push({"label":item.name,"value":item.id})
        })
      }
      setDashBoards(arr)
    })()
  }, [])
  useEffect(() => {
    formRef?.current?.setFieldsValue({
      comment: '',
    })  
  }, [])
  const handleChange = (visible) => {
    if(visible) {
      formRef?.current?.resetFields()
    }
    setBatchVisible(visible)
  }
  return (
    <ModalForm
      title={'请选择仪表盘'}
      formRef={formRef}
      width="500px"
      visible={batchVisible}
      onFinish={async (val) => {
        await handle(val)
      }}

      
      onVisibleChange={handleChange}
      {...layout}
      layout="horizontal"
      labelAlign="left">
      <ProFormSelect
        width="xl"
        label="仪表盘"
        name="ids"
        mode="multiple"
        rules={[{ required: true, message: '请选择仪表盘名称' }]}
        options={dashboards}
      />
    </ModalForm>
  )
}
export default Index
