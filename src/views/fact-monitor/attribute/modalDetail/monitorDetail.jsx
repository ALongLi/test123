import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, Modal,Card } from 'antd';
import { Expression } from '@/components/index'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { MonitorCon} from '@/components/FactMonitor/Metric/custom'
import { use } from 'echarts';


const DetailPage = (props) => {
   const { onSave, type,attributeCode,enumData,modalDetail = {},modalVisible  } = props || {};
   const  {customMonitor={}} = modalDetail || {}
   const [curEditData,setCurEditData] = useState({})
   const [conditionEdit,setConditionEdit] = useState({})
   console.log("详情页--",customMonitor,curEditData)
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
  // useEffect(() => {
  //   if(curEditData?.condition){
  //     console.log("curEditData--",curEditData)
  //     form.setFieldsValue({
  //       "identifyCondition": convertStrToExpression(curEditData?.condition)
  //     })
  //   }else if(customMonitor?.condition){
  //     console.log("customMonitor--",customMonitor)
  //     form.setFieldsValue({
  //       "identifyCondition": convertStrToExpression(customMonitor?.condition)
  //     })
  //   }else {
  //     form.setFieldsValue({
  //       "identifyCondition":  {"expr":"","conditions":[]},
  //     })

  //   }
   
    // metricRef.current.setItems(customMonitor?.customItems)
  // }, [curEditData?.condition,customMonitor?.condition])
  const handleOk = () => {
    const items = metricRef.current.getData()
    console.log("items---",items)
    form.validateFields().then((values) => {
        console.log("VALUES--",values)
    const  monitorData = {
          "condition": convertExpressionToStr(values?.identifyCondition),
          "customItems":items
      }
    console.log("monitorData--",monitorData)
    setConditionEdit(values?.identifyCondition)
    setCurEditData(monitorData)
      onSave(monitorData); // Save data when the user clicks "OK"
      Modal.destroyAll(); // Close the modal
     
    });

  };

  return (
    <>
      {modalVisible &&
          <Modal
            title="监控条件与统计指标"
            visible={true} // Assuming the modal is always visible
            onOk={handleOk}
            width='90%'
            forceRender
            onCancel={() => Modal.destroyAll()} // Close the modal when the user clicks "Cancel"
          >
            <Form 
              form={form}
              initialValues={{
                identifyCondition: curEditData?.condition ? convertStrToExpression(curEditData?.condition) :  customMonitor?.condition ? convertStrToExpression(customMonitor?.condition) :  {"expr":"","conditions":[]},
              }}
          
              
            >
              <Card title="监控条件">
                  <FormItem name="identifyCondition" {...formItemLayout}>
                    <Expression title="" name="condit" type={type} />
                  </FormItem>
              </Card>
              <Card title="统计指标">
              <MonitorCon
                  value={curEditData?.customItems? curEditData?.customItems : customMonitor?.customItems ? customMonitor?.customItems : []}
                  enumData={enumData}
                  metricRef={metricRef}
                  
                />
              </Card>
            </Form>
          </Modal>
      }
    </>
  );
};

export default DetailPage;
