/***
 * Action推送管理详情页
 */

import React, { useState, useRef,useEffect } from 'react'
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
import { saveCutFlow,getAllScenesInCp } from '@/services/strategy-manage/cut-flow'





import { useSetState } from 'ahooks'
import { paramsToActions, actionsToParams } from '../../utils'
import styles from './index.module.scss'
import './index.ctc.css'
import LoadingButton from '@/components/LoadingButton'
import {platform, platformEnum } from '@/utils'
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


const Details = (props) => {
  const {
    details,
    goto,
    type = 'add',
    eventPoint: { list },

  } = props
  const [scenes,setScenes]=useState({list:[],map:{}})
  const [form] = Form.useForm()

  const [invalidTypeVal,setInvalidTypeVal] = useState('TIMES')

  // const [dataSource, setDataSource] = useSetState(paramsToActions(details?.actions || []))



  /**
   * 保存
   * @param {Object} values
   */
  const submit = async () => {
    const values = await form.validateFields()
   console.log("values--",values)
    const {identifyCondition,identifyCondition_condition,identifyCondition_expr,...params }= values || {}
    let res = await saveCutFlow({
      ...params,
      id: type === 'edit' ? details?.id : null,
    
      configNo:type === 'edit' ? details?.configNo: null,
      condition: convertExpressionToStr(values?.identifyCondition),
    
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/tool/cutflow-rules')
    }
  }
  
  const [state, setState] = useSetState({
    details: [],
   
 })
  useEffect(() => {
    console.log("details--",details)
   console.log("invalidType",invalidTypeVal)
   if(type == 'add'){
    console.log("新建")
    setInvalidTypeVal("TIMES")
   }
    if(details && type !="add"){
      setInvalidTypeVal(details.invalidType)
    }
    setState({
      details
    })
  }, [])
  useEffect(() => {
    (async () => {
      if(details && details?.epNo){
        const res = await getAllScenesInCp({epNo:details.epNo})
        const {body = []} = res || {}
        if (res.code === '0') {
          const newBody = body?.map(item => ({  
            ...item,   
            label: `${item.key}-${item.value}` 
          }))
          setScenes({list:newBody,map:{}})
        }
      }
        
    })()
  }, [])
  const onRadioChange = (e) => {
    const value = e.target.value
    console.log("value--",value)
    setInvalidTypeVal(value)
  }
  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          invalidType: details?.invalidType || 'TIMES',
          maxRunTimes:details?.maxRunTimes || 30,
          maxRunDays:details?.maxRunDays || 7,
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
                  disabled={type === 'edit'}
                  onChange={async(value)=>{
                    
                    const res = await getAllScenesInCp({epNo:value})
                    const {body = []} = res ||  {}
                    if (res.code === '0') {
                      const newBody = body?.map(item => ({  
                        ...item, // 复制当前对象  
                        label: `${item.key}-${item.value}` // 在这里添加label属性，值为key后跟一个短横线  
                      }))
                      setScenes({list:newBody,map:{}})
                    }
                    
                  }}
                  >
                  {list?.map((v) => {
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
                  disabled={type === 'edit'}
                  
                  >
                   {scenes?.list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.key}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24} className="">
              <FormItem label="决策区域:" name="decisionLoc" rules={[{ required: true, message: '请选择决策区域' }]}>
                
                <Radio.Group  >
                  <Radio value={'SIN'}>海外（SIN）</Radio>
                  <Radio value={'CHN'}>国内（CHN）</Radio>
                
                </Radio.Group>
              </FormItem>
            </Col>
            <Col span={24} className="">
              <FormItem label="失效类型:" name="invalidType" 
                rules={[{ required: true, message: '请选择失效类型' }]}
              onChange={onRadioChange}>
                
                <Radio.Group >
                  <Radio value={'TIMES'}>次数</Radio>
                  <Radio value={'DAYS'}>天数</Radio>
                  
                </Radio.Group>
              </FormItem>
            </Col>
            {invalidTypeVal =="TIMES" && (<Col span={24} className="">
              
              <FormItem label="自动失效次数:" name="maxRunTimes">
                <InputNumber 
                  className='w30b'
                  min={1}
                  max={1000}
                  // onChange={(val) => this.onCreateListPramChange(val, 'accuracy')}
                />
              </FormItem>
            </Col>)}
            {invalidTypeVal =="DAYS" &&(
                <Col span={24} className="">
                <FormItem label="自动失效天数:" name="maxRunDays">
                  <InputNumber 
                    className='w30b'
                    min={1}
                    max={1000}
                    // onChange={(val) => this.onCreateListPramChange(val, 'accuracy')}
                  />
                </FormItem>
              </Col>
            )
            }
          
            <Col span={24}>
              <FormItem label="切流描述:" name="desc">
                <TextArea placeholder="请输入白名单描述" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="identifyCondition" type={type} />
          </FormItem>
        </Card>
   
        {type === 'edit' && (
          <Card>
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="变更描述:"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          </Card>
        )}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <LoadingButton
              type="primary"
              onClick={() => {
                submit()
              }}>
              保存
            </LoadingButton>
            <Button
              onClick={() => {
                goto('/tool/cutflow-rules')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}

export default Details
