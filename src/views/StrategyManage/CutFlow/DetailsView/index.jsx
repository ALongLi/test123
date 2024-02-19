import React, { useRef,useEffect,useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import {
  Form,
  Card,
  Row,
  Col,
  Select,
  Input,
  InputNumber,
  Space,
  Button,
  message,
  Modal,
  Radio
} from 'antd'
import { Expression } from '@/components/index'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import CommonHistoryList from '@/components/CommonHistoryList'
import {getAllScenesForCPS} from '@/services/common'

import { isCanOption } from '@/utils/member'


import { platformEnum,platform } from '@/utils'
const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 10 },
    sm: { span: 4 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 18 },
  },
}
const { Option } = Select
const { TextArea } = Input
const DetailsView = (props) => {
  const {
    details,
    goto,
    type = 'view',
    roles,
    eventPoint: { list },
  } = props
  
  console.log("detailView---", details)

  const actionRef = useRef()
  const [syncExecuteEmun,setSyncExecuteEmun] = useState([])
  const [form] = Form.useForm()
  const [scenes,setScenes]=useState({list:[],map:{}})
 useEffect(() => {
  (async () => {
    const { list,map} = await getAllScenesForCPS({epNos:details.epNos? [details.epNos] : [],ruleNo:'',ruleType:'DECISION_CUT_FLOW'})
        setScenes({list,map})
  })()
}, [])
  
  return (
    <div className="con-bg">

      {/* <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
          title=""
          dataSource={details}
          labelStyle={{
            width: '200px',
            justifyContent: 'flex-end',
          }}
          column={1}
          columns={[
            {
              title: '接入点',
              dataIndex: 'epNo',
            },
            {
              title: '场景',
              dataIndex: 'sceneCode',
              
            },
            {
              title: '决策区域',
              dataIndex: 'decisionLoc',
              
            },
            {
              title: '失效类型',
              dataIndex: 'invalidType',
            
            },
            {
              title: '自动失效次数',
              dataIndex: 'maxRunTimes',
             
            },
            {
              title: '自动失效天数',
              dataIndex: 'maxRunDays',
              
            },
            // {
            //   title: '推送方式',
            //   dataIndex: 'syncExecute',
            //   render: (item) => {
            //     return item && <span>{syncExecuteEmun[item]}</span>
            //   },
            // },
            {
              title: '切流描述',
              dataIndex: 'desc',
            }
          ]}></ProDescriptions>
      </Card> */}
      <div>
      <Form
        form={form}
        {...layout}
       
        initialValues={{
          ...details,
          comment: '',
          invalidType: details?.invalidType || 'TIMES',
          maxRunTimes:details?.maxRunTimes ,
          maxRunDays:details?.maxRunDays ,
          identifyCondition: convertStrToExpression(details?.condition),
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  //mode="multiple"
                  disabled={true}
                  
                  >
                  {list.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
            <FormItem
                label="场景:"
                name="sceneCode"
                rules={[{ required: true, message: '请选择场景' }]}>
                <Select
                  placeholder="请选择场景"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={true}
                  options={scenes.list}
                  >
                </Select>
              </FormItem>
            </Col>
            <Col span={24} className="">
              <FormItem label="决策区域:" name="decisionLoc">
                
                <Radio.Group  disabled={true} >
                  <Radio value={'SIN'}>海外（SIN）</Radio>
                  <Radio value={'CHN'}>国内（CHN）</Radio>
                
                </Radio.Group>
              </FormItem>
            </Col>
            <Col span={24} className="">
              <FormItem label="失效类型:" name="invalidType">
                
                <Radio.Group  disabled={true}>
                  <Radio value={'TIMES'}>次数</Radio>
                  <Radio value={'DAYS'}>天数</Radio>
                  
                
                </Radio.Group>
              </FormItem>
            </Col>
            {details?.maxRunTimes && (
              <Col span={24} className="">
              <FormItem label="自动失效次数:" name="maxRunTimes" >
                <InputNumber 
                  className='w30b'
                  min={1}
                  max={1000}
                  disabled={true}
                 
                />
              </FormItem>
            </Col>
            )}
            {details?.maxRunDays && (
               <Col span={24} className="">
               <FormItem label="自动失效天数:" name="maxRunDays">
                 <InputNumber 
                   className='w30b'
                   min={1}
                   max={1000}
                   disabled={true}
                   
                 />
               </FormItem>
              </Col>
              )

            }
           
            <Col span={24}>
              <FormItem label="切流描述:" name="desc">
                <TextArea placeholder="请输入白名单描述" rows={4} maxLength={256}  disabled={true}/>
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="identifyCondition" type={type} />
          </FormItem>
        </Card>
   
        
      </Form>
      </div>
     <div>
      <CommonHistoryList
          historyType="DECISION_CUT_FLOW"
          ruleNo={details?.configNo}
          editAuth={isCanOption(roles, ['decision_cut_flow:edit'])}
        />
     </div>
      

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/tool/cutflow-rules')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
export default DetailsView
