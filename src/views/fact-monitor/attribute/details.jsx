/* eslint-disable no-prototype-builtins */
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


  // 底部展示的table数据
  const [tableData,setTableData] = useState([]) 
  const [editTableData,setEditTableData] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isMonitorModal, setIsMonitorModal] = useState(false);

  const [isAlertModal,setIsAlertModal] = useState(false)
  const [currentRow, setCurrentRow] = useState({});
 



  const monitorConRef = useRef(null)
  const alertRef = useRef(null)
  useEffect(() => {
    ;(async () => {
      const monitorEnum = await getMonitorEnums()

      setEnumData(monitorEnum.body || {})
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      if(details && details?.epNo){
        const {monitorItems = []} = details || {}
      
        const detailTable = await getAttrByEpNo({epNo:details?.epNo})
        const { body } = detailTable
    
        const updatedTableData = body?.map(item => ({
          ...item,
          attributeCode: item.code,
          code: undefined, // Remove the old "code" property if you want
        }));
        const mergedArray = monitorItems.map(monitorItem => {
          const matchingItem = updatedTableData.find(bodyItem => bodyItem.attributeCode === monitorItem.attributeCode);
          return matchingItem ? { ...monitorItem, ...matchingItem } : monitorItem;
        });
        
        // 添加bodyData中没有的项
        updatedTableData.forEach(bodyItem => {
          const isNotInMergedArray = !mergedArray.some(mergedItem => mergedItem.attributeCode === bodyItem.attributeCode);
          if (isNotInMergedArray) {
            mergedArray.push(bodyItem);
          }
        });
        
        
        console.log("detailTable--",updatedTableData)
        console.log("monitorItems--",monitorItems)
        console.log("mergedArray---",mergedArray)
        setEditTableData(mergedArray)
        setTableData(mergedArray)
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
      const updatedTableData = body?.map(item => ({
        ...item,
        attributeCode: item.code,
        code: undefined, // Remove the old "code" property if you want
      }));
      if(details && details?.epNo && details?.epNo === value){
        setTableData(editTableData)
      }else{
        setTableData(updatedTableData)
      }
     
    }
  }


  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const { epNo, enabled, desc, name } = values
    let condition = convertExpressionToStr(values.identifyCondition)
    // 获取自定义弹窗中保存的数据
   // const monitorItems = monitorConRef?.current?.getData()
  // console.log("monitorItems",monitorItems)
    console.log("values",values)
    console.log("tabledATA提交---",tableData)
    const processedTableData = tableData
      .filter(item => item.checkEmpty || item.checkIllegal || item.checkDefault)
      .map(({ name, ...rest }) => ({
        ...rest,
      }));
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
      "monitorItems": processedTableData,
    }

    if (type == 'edit') {
      param.id = id
    }
   // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    const result = await saveDefinition(param)
    warning({
      title: `保存属性监控`,
      content: <>{result.code == '0' ? '操作成功' : result.message}</>,
      afterClose: () => {
        if (result.code == '0') {
          goto(`/fact-monitor/attribute`)
        }
      },
    })
    // Loading.hide()
  }
  const showMonitorModal = (record) => {
    setCurrentRow(record);
    setIsMonitorModal(true);

  };

  const handleMonitorOk = () => {
    const monitorItems = monitorConRef?.current?.getData()
    console.log("monitorItems-----",monitorItems)
    console.log("currentRow",currentRow)
    setTableData((prevData) =>
        prevData.map((item) =>
          item.attributeCode === currentRow.attributeCode ? { ...item, customMonitor:monitorItems } : item
        )
      );
    setIsMonitorModal(false);
  };

  const handleMonitorCancel = () => {
    setIsMonitorModal(false);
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
 
  // 处理复选框变化
  const handleCheckboxChange = (record, checkboxName) => {
    console.log("record---",record ,checkboxName )
     setTableData((prevData) =>
      prevData.map((item) =>
        item.attributeCode === record.attributeCode ? { ...item, [checkboxName]: !item[checkboxName] } : item
      )
     );
    console.log("table,mm",tableData)
  };
 
  const columns = [
    {
      title: '属性英文名',
      dataIndex: 'attributeCode',
      key: 'attributeCode',
      render: (text, record) => `${record?.attributeCode} - ${record?.name}`,
    },
    {
      title: '空值',
      dataIndex: 'checkEmpty',
      key: 'checkEmpty',
      render: (checkEmpty, record) => (
         
        <Checkbox
        checked={checkEmpty}
        onChange={() => handleCheckboxChange(record, 'checkEmpty')}
      />
      ),
    },
    {
      title: '非法枚举',
      dataIndex: 'checkIllegal',
      key: 'checkIllegal',
      render: (text, record) => (
        <Checkbox
          checked={text}
          onChange={() => handleCheckboxChange(record, 'checkIllegal')}
        />
      ),
    },
    {
      title: '默认值',
      dataIndex: 'checkDefault',
      key: 'checkDefault',
      render: (text, record) => (
        <Checkbox
          checked={text}
          onChange={() => handleCheckboxChange(record, 'checkDefault')}
        />
      ),
    },
    {
      title: '自定义',
      key: 'customMonitor',
      render: (text, record) => (
        <Button type="primary" onClick={() =>showMonitorModal(record)}>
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
        <Card title="属性监控配置">
          <Table
              dataSource={tableData}
              columns={columns}
              rowKey={(record) => record?.attributeCode}
            />
        </Card>
        <Modal
            title="监控条件与统计指标"
            visible={isMonitorModal}
            onOk={handleMonitorOk}
            onCancel={handleMonitorCancel}
            width='90%'
          >
            {/* <Card title="监控条件">
              <FormItem name="identifyCondition" {...formItemLayout}>
                <Expression title="" name="condit" type={type} />
              </FormItem>
            </Card> */}
            <Card title="统计指标">
             <MonitorCon
                  value={details?.items ? details.items : []}
                  enumData={enumData}
                  metricRef={monitorConRef}
                />
              </Card>
        </Modal>
       
      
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
                  metricRef={alertRef}
                />
       
         </Modal>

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
