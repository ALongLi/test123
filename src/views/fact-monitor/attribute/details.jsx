import { Button, Card, Checkbox, Col, Form, Input, Modal,Table,Row, Select, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import { Metric} from '@/components/FactMonitor/Metric/index'
import { MonitorCon} from '@/components/FactMonitor/Metric/custom'
import {AlertCon} from '@/components/FactMonitor/Metric/alert'
import { Expression } from '@/components/index'
import {  getAttrByEpNo,saveDefinition,getDetail,getMonitorEnums } from '@/services/fact-monitor/attribute'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import './details.ctc.css'
import styles from './details.module.scss'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { platform, platformEnum } from '@/utils'

const { warning } = Modal

const FormItem = Form.Item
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
const { Option } = Select

const Details = (props) => {
  const {
    details,
    goto,
    type = 'add',
    eventPoint: { list },
    id,
  } = props
  console.log("props--",props)
  const [enumData, setEnumData] = useState({})
  const [form] = Form.useForm()
  // const [formModal] = Form.useForm()
  const [ruleEnable, setRuleEnable] = useState(type == 'add' ? false : details.enabled)

  const [condiVisible, setCondiVisible] = useState(type == 'add' ? false : false)


  // 底部展示的table数据
  const [tableData,setTableData] = useState([]) 
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [isAlertModal,setIsAlertModal] = useState(false)
  const metricRef = useRef(null)
  const monitorConRef = useRef(null)
  useEffect(() => {
    ;(async () => {
      const monitorEnum = await getMonitorEnums()
      setEnumData(monitorEnum.body || {})
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      if(details && details?.epNo){
        const detailTable = await getAttrByEpNo({epNo:details?.epNo})
        const { body } = detailTable
        console.log("detailTable--",body)
        setTableData(body)
      }
     })()
  }, [details])
  

  // 切换选择的CP点   table值变化
  const  cpChange = async (value,dataRecord) => {
    console.log("切换--",value,dataRecord)
    if(value){
      const detailTable = await getAttrByEpNo({epNo:value})
      const { body } = detailTable
      console.log("detailTable切换后--",body)
      setTableData(body)
    }
  }


  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log("values--",values)
    const { epNo, enabled, desc, name } = values
    let condition = convertExpressionToStr(values.identifyCondition)
    const monitorItems = monitorConRef.current.getData()

    console.log("monitorItems",monitorItems)
    // const param = {
    //   condition,
    //   epNos,
    //   enabled: ruleEnable,
    //   desc,
    //   name,
    //  monitorItems,
    //   ruleGroup: "ACCT"
    // }
    const param ={
      epNo,// 接入点
      name,// 监控名称
      enabled: ruleEnable, // 启动状态
      desc,
      "monitorItems": [],

   
    }

    if (type == 'edit') {
      param.id = id
    }
    // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    // const result = await saveDefinition(param)
    // warning({
    //   title: `保存属性监控`,
    //   content: <>{result.code == '0' ? '操作成功' : result.message}</>,
    //   afterClose: () => {
    //     if (result.code == '0') {
    //       goto(`/fact-monitor/attribute`)
    //     }
    //   },
    // })
    // Loading.hide()
  }

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = () => {
    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };


  const showAlertModal = () => {
    setIsAlertModal(true);
  };

  const handleAlertOk = () => {
    setIsAlertModal(false);
  };

  const handleAlertCancel = () => {
    setIsAlertModal(false);
  };
  const handleCheckboxChange = (e, record) => {
    const code = record.code;
    const keys = [...selectedRowKeys];

    if (e.target.checked) {
      keys.push(code);
    } else {
      const index = keys.indexOf(code);
      if (index !== -1) {
        keys.splice(index, 1);
      }
    }

    setSelectedRowKeys(keys);
  };
  const columns = [
    {
      title: '属性英文名',
      dataIndex: 'code',
      key: 'code',
      render: (text, record) => `${record.code} - ${record.name}`,
    },
    {
      title: '空值',
      dataIndex: 'checkEmpty',
      key: 'checkEmpty',
      render: (text, record) => (
        <Checkbox
          onChange={(e) => handleCheckboxChange(e, record)}
          checked={selectedRowKeys.includes(record.code)}
        />
      ),
    },
    {
      title: '非法枚举',
      dataIndex: 'checkIllegal',
      key: 'checkIllegal',
      render: (text, record) => (
        <Checkbox
         
        />
      ),
    },
    {
      title: '默认值',
      dataIndex: 'checkDefault',
      key: 'checkDefault',
      render: (text, record) => (
        <Checkbox
          
        />
      ),
    },
    {
      title: '自定义',
      key: 'customMonitor',
      render: (text, record) => (
        <Button type="primary" onClick={showModal}>
          编辑
        </Button>
      ),
    },
    {
      title: '报警设置',
      key: 'alertConfigs',
      render: (text, record) => (
        <Button type="primary" onClick={showAlertModal}>
          编辑
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          enabled: true, // 状态？
          // newCondition:['copy','edit'].includes(type)?JSON.parse(details.condition):{}
          identifyCondition: convertStrToExpression(details?.condition),
          // 默认值
          monitorCondition:convertStrToExpression(details?.condition),
          statisticalCondition:convertStrToExpression(details?.condition),
          // indicator:[]
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  onChange={(val,dataRecord) => cpChange(val, dataRecord)}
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
                label="监控名称:"
                name="name"
                rules={[{ required: true, message: '请输入监控名称' }]}>
                <Input placeholder="请输入监控名称" />
              </FormItem>
            </Col>
           
            <Col span={24}>
              <FormItem label="状态:" name="enabled">
                <Checkbox checked={ruleEnable} onChange={() => setRuleEnable(!ruleEnable)}>
                  启用
                </Checkbox>
              </FormItem>
            </Col>
          </Row>
        </Card>
        {/* table区域 */}
        <Card title="属性监控配置">
          <Table
              dataSource={tableData}
              columns={columns}
              rowKey={(record) => record.code}
            />
        </Card>
        <Modal
            title="监控条件与统计指标"
            visible={isModalVisible}
            onOk={handleOk}
            onCancel={handleCancel}
            width='90%'
          >
             <MonitorCon
                  value={details?.items ? details.items : []}
                  enumData={enumData}
                  metricRef={monitorConRef}
                />
          {/* <Form
            form={formModal}
            {...layout}
            onFinish={ModalSubmit}
            initialValues={{
              ...details,
              // 默认值
              identifyCondition: convertStrToExpression(details?.condition),
              monitorCondition:convertStrToExpression(details?.condition),
              statisticalCondition:convertStrToExpression(details?.condition),
              // indicator:[]
            }}>
               
              </Form> */}
        </Modal>
       
        {/* 报警设置弹窗 */}
        <Modal
            title="报警设置"
            visible={isAlertModal}
            onOk={handleAlertOk}
            onCancel={handleAlertCancel}
            width='90%'
          >
             <AlertCon
                  value={details?.items ? details.items : []}
                  enumData={enumData}
                  metricRef={metricRef}
                />
       
         </Modal>




{/* 
        <Card title="属性监控配置222">
        
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="condit" type={type} />
          </FormItem>
        </Card> */}
      
        {/* <Card
          title={
            <>
              统计指标
              <QuestionCircleOutlined
                style={{
                  marginLeft: '10px',
                }}
               
              />
            </>
          }>
          
          <Metric
            value={details?.items ? details.items : []}
            enumData={enumData}
            metricRef={metricRef}
          />
        </Card> */}

        {/* 底部按钮区域 */}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/fact-monitor/attribute')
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
