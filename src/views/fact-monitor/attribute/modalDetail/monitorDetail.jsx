import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, Modal,Card } from 'antd';
import { Expression } from '@/components/index'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { MonitorCon} from '@/components/FactMonitor/Metric/custom'


const DetailPage = (props) => {
   const { onSave, type,attributeCode,detailsValue=[],enumData } = props || {};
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
      onSave(monitorData); // Save data when the user clicks "OK"
      Modal.destroyAll(); // Close the modal
    });

  };

  return (
    <Modal
      title="监控条件与统计指标"
      visible={true} // Assuming the modal is always visible
      onOk={handleOk}
      width='90%'
      onCancel={() => Modal.destroyAll()} // Close the modal when the user clicks "Cancel"
    >
      <Form 
        form={form}
        initialValues={{
          identifyCondition: {"expr":"","conditions":[]},
        }}
      >
        <Card title="监控条件">
            <FormItem name="identifyCondition" {...formItemLayout}>
              <Expression title="" name="condit" type={type} />
            </FormItem>
        </Card>
        <Card title="统计指标">
        <MonitorCon
            value={detailsValue}
            enumData={enumData}
            metricRef={metricRef}
            
          />
        </Card>
      </Form>
    </Modal>
  );
};

export default DetailPage;
