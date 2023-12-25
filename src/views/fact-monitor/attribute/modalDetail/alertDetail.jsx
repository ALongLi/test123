import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, Modal,Card } from 'antd';

import {AlertCon } from '@/components/FactMonitor/Metric/alert'


const AlertDetailPage = (props) => {
   const { onSave, type,attributeCode,enumData,modalDetail = {},modalVisible,alertData = null,editedData = {}  } = props || {};
   const  {alertConfigs= []} = modalDetail || {}
   const [curEditData,setCurEditData] = useState([])
  const [attrList,setAtttrList] = useState([])
   console.log("详情页回显--",modalDetail,alertData,editedData)
   // 需要将 alertConfigs 处理一下返回到组件中
   const { customMonitor = {} } = modalDetail || {}   

  
  const [form] = Form.useForm();
  const FormItem = Form.Item
  const metricRef = useRef(null)

  // 表单布局样式
const layout = {
    labelCol: {
      xs: { span: 8 },
      sm: { span: 2 },
    },
    wrapperCol: {
      xs: { span: 16 },
      sm: { span: 10 },
    },
  }
  const formItemLayout = {
    labelCol: {
      xs: { span: 3 },
      sm: { span: 1 },
    },
    wrapperCol: {
      xs: { span: 21 },
      sm: { span: 23 },
    },
  }
  useEffect(() => {
     
    const alertEditData = alertData ? [{"alertConfigs":alertData}] : [{"alertConfigs":alertConfigs}]
    setCurEditData(alertEditData)

    const attrListOld = enumData&&enumData?.attrExpType ? enumData?.attrExpType : []
    console.log("attrListOld---",attrListOld)
    const attrListDetail = editedData?.customItems?.length >0 ? 
                          editedData?.customItems?.map(item => ({ key: item.code, value: item.code,label: item.name })) : 
                          customMonitor?.customItems?.length >0 ? 
                          customMonitor?.customItems?.map(item => ({ key: item.code, value: item.code,label: item.name })) : 
                          []
   console.log("attrListDetail--",attrListDetail)

   const attrListNew = attrListOld?.concat(attrListDetail)
   setAtttrList(attrListNew)
    // metricRef.current.setItems(customMonitor?.customItems)
  }, [])
  const handleOk = () => {
    if(type === "view"){
      Modal.destroyAll();
      return
    }
    const items = metricRef.current.getData()
    console.log("items--",items)
    const alertItems = (items && items.length > 0 && items?.[0].alertConfigs  && items?.[0].alertConfigs.length > 0) ? items[0].alertConfigs : []
    console.log("alertData--",alertItems)
    
    setCurEditData(items)
    onSave(alertItems); //
    Modal.destroyAll(); // Close the modal
    // form.validateFields().then((values) => {
    //     console.log("VALUES--",values)
    //   setCurEditData(items)
    //   onSave(items); //
    //   Modal.destroyAll(); // Close the modal 
    // });

  };

  return (
    <>
      {modalVisible &&
          <Modal
            title="报警设置"
            visible={true} // Assuming the modal is always visible
            onOk={handleOk}
            width='90%'
            forceRender
            onCancel={() => Modal.destroyAll()} // Close the modal when the user clicks "Cancel"
          >
            <Form 
              form={form}
            >
              <AlertCon
                    value={curEditData&& curEditData.length > 0 ? curEditData : []}
                    enumData={enumData}
                    attrList={attrList}
                    metricRef={metricRef}
                    type={type}
                  />
                
            </Form>
          </Modal>
      }
    </>
  );
};

export default AlertDetailPage;
