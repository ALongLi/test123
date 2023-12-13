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
  const [enumData, setEnumData] = useState({})
  const [form] = Form.useForm()
  const [modalForm] = Form.useForm();
  const [alertForm] = Form.useForm();
  const [ruleEnable, setRuleEnable] = useState(type == 'add' ? false : details.enabled)

  // 底部展示的table数据
  const [tableData,setTableData] = useState([]) 
  const [editTableData,setEditTableData] = useState([]) // 保存编辑详情返回的数据

  const [detailObj,setDetailObj] = useState({}) // 详情弹窗数据改为对象
  

  // 自定义弹窗
  const [isMonitorModal, setIsMonitorModal] = useState(false); // 弹窗显示隐藏
  const [modalData, setModalData] = useState({}); // 存储当前弹窗打开时的该条数据
  const [monitorData,setMonitorData] = useState([])

// 报警设置弹窗
  const [isAlertModal,setIsAlertModal] = useState(false)
  const [aleModalData, setAleModalData] = useState({}); // 存储当前弹窗打开时的该条数据
  const [alertData,setAlertData] = useState([])


  const newMonRef = useRef(null)
  const newAlertRef = useRef(null)
  const [modalRefs, setModalRefs] = useState({}); // 存储每个弹窗的 monitorConRef
  const [alertMRefs,setAlertMRefs] = useState({}); // 报警设置ref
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
        const newObj = {};

        monitorItems?.forEach(item => {
          const { attributeCode, ...rest } = item;
          newObj[attributeCode] = rest;
        });
        setDetailObj(newObj);
    
        const updatedTableData = body?.map(item => ({
          ...item,
          attributeCode: item.code,
          code: undefined, // Remove the old "code" property if you want
         
        }));
        const mergedArray = monitorItems.map(monitorItem => {
          const matchingItem = updatedTableData.find(bodyItem => bodyItem.attributeCode === monitorItem.attributeCode);
          console.log("matchingItem--",matchingItem)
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
    let condition = convertExpressionToStr(values?.identifyCondition)
    console.log("values",values)
   console.log("condition---",condition)
    console.log("tabledATA提交---",tableData)
    const processedTableData = tableData
      .filter(
          item => item.checkEmpty || 
                  item.checkIllegal || 
                  item.checkDefault || 
                  (item.customMonitor && item.customMonitor!={}) ||
                  (item?.alertConfigs && item?.alertConfigs.length>0)
                  )
      .map(({ name, ...rest }) => ({
        ...rest,
      }));
      console.log("monitorData提交--",monitorData)
      console.log("processedTableData提交--",processedTableData)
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
      "monitorItems":processedTableData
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
 
  // 自定义弹窗编辑打开

  const showMonitorModal = (record) => {
    modalForm.resetFields()
    console.log("detailObj?.[record?.attributeCode]",detailObj?.[record?.attributeCode])
  if(detailObj?.[record?.attributeCode]){
    modalForm.setFieldValue(
      'identifyCondition',convertStrToExpression(detailObj?.[record?.attributeCode]?.customMonitor?.condition )
    )
  }else{
    console.log("111", modalForm.getFieldValue())
    modalForm.setFieldValue(
      'identifyCondition',undefined
    )
  }
 
    // initialValues={{
    //   identifyCondition: convertStrToExpression(detailObj?.[modalData?.attributeCode]?.customMonitor?.condition ||  {"expr":"","conditions":[]} ),
    // }}
    
    console.log("record打开弹窗--",record,tableData)
    console.log("customMonitorData",monitorData)
    console.log("modalRefs---",modalRefs)
    console.log("modalData---",modalData)
    console.log("detailObj---",detailObj)
    setModalData(record);
    setIsMonitorModal(true);
  //  modalForm.setFieldsValue(record); /
    // 每次打开弹窗时，创建一个新的 monitorConRef 并关联到 attributeCode
    const attributeCode = record?.attributeCode;
    setMonitorData(prevData => {
      // 检查数组中是否存在相同 attributeCode 的对象
      const isAttributeCodeExists = prevData.some(item => item.attributeCode === attributeCode);
  
      // 如果存在，保持对象不变；如果不存在，添加新的对象
      const updatedData = isAttributeCodeExists
        ? prevData
        : [...prevData, { attributeCode: attributeCode, customItems: [] }];
  
      return updatedData;
    });
    setModalRefs((prevRefs) => ({
      ...prevRefs,
      [attributeCode]: {
        ref: newMonRef,
        data: [], // 初始化数据数组
      },
    }));
    console.log("modalRefs--",modalRefs)
  };

  const closeModal = () => {
    setIsMonitorModal(false);
  };

  const handleMonitorSubmit = () => {

    const newData = modalForm.getFieldsValue();
    console.log("newData--",newData)
    let condition = convertExpressionToStr(newData?.identifyCondition)
     // 获取当前弹窗对应的 attributeCode
     console.log("modalData--",modalData)
     const attributeCode = modalData.attributeCode;
     console.log("modalRefs[attributeCode]--",modalRefs[attributeCode])
     const { ref, data } = modalRefs[attributeCode];
     console.log("ref---",ref,data)
      // 在这里使用 monitorConRef 处理逻辑
     const newRefData = ref?.current?.getData(attributeCode);

     console.log(`Submit data for ${attributeCode}:`, newRefData);


     setMonitorData(prevData => {
      const updatedData = prevData.map(item =>
        item.attributeCode === attributeCode
          ? { ...item, customItems: newRefData }
          : item
      );
  
      // 如果未找到匹配的 attributeCode，则添加新的对象
      if (!updatedData.some(item => item.attributeCode === attributeCode)) {
        updatedData.push({ attributeCode: attributeCode, customItems: newRefData });
      }
      return updatedData;
    });
     setModalRefs((prevRefs) => ({
      ...prevRefs,
      [attributeCode]: {
        ref,
        data: [...data, newRefData],
      },
    }));
    setTableData(prevData => {
      const updatedData = prevData.map(item => {
        if (item.attributeCode === attributeCode) {
          // 如果找到匹配的 attributeCode，则更新 customItems 的值
          return {
            ...item,
            customMonitor: {
              condition: condition,
              customItems: newRefData
            }
          };
        }else{
          return item
        }
      });
  
      return updatedData;
    });
    console.log("tableData--",tableData)
    console.log("monitorData--",monitorData)
    setIsMonitorModal(false);
  
  };


  // 报警设置弹窗编辑
  // 自定义弹窗编辑

  const showAlertModal = (record) => {
    setAleModalData(record);
    setIsAlertModal(true);
    alertForm.setFieldsValue(record); // 根据记录数据设置表单值
    // 每次打开弹窗时，创建一个新的 monitorConRef 并关联到 attributeCode
    console.log("record?.attributeCode--",record)
    const attributeCode = record?.attributeCode;
    setAlertData(prevData => {
      // 检查数组中是否存在相同 attributeCode 的对象
      const isAttributeCodeExists = prevData.some(item => item.attributeCode === attributeCode);
  
      // 如果存在，保持对象不变；如果不存在，添加新的对象
      const updatedData = isAttributeCodeExists
        ? prevData
        : [...prevData, { attributeCode: attributeCode, alertConfigs: [] }];
  
      return updatedData;
    });
    
    setAlertMRefs((prevRefs) => ({
      ...prevRefs,
      [attributeCode]: {
        ref: newAlertRef,
        data: [], // 初始化数据数组
      },
    }));
  };

  const handleAlertCancel = () => {
    setIsAlertModal(false)
  };

  const handleAlertOk = () => {

    const newData = alertForm.getFieldsValue();

     // 获取当前弹窗对应的 attributeCode
     console.log("aleModalData--",aleModalData)
     const attributeCode = aleModalData?.attributeCode;
     console.log("modalRefs[attributeCode]--",alertMRefs[attributeCode])
     const { ref, data } = alertMRefs[attributeCode];
     console.log("ref---",ref,data)
      // 在这里使用 monitorConRef 处理逻辑
     const newRefData = ref?.current?.getData(attributeCode) || [];

     console.log(`Submit data for ${attributeCode}:`, newRefData);


     setAlertData(prevData => {
      const updatedData = prevData.map(item =>
        item.attributeCode === attributeCode
          ? { ...item, alertConfigs: newRefData }
          : item
      );
  
      // 如果未找到匹配的 attributeCode，则添加新的对象
      if (!updatedData.some(item => item.attributeCode === attributeCode)) {
        updatedData.push({ attributeCode: attributeCode, alertConfigs: newRefData });
      }
      return updatedData;
    });
     setAlertMRefs((prevRefs) => ({
      ...prevRefs,
      [attributeCode]: {
        ref,
        data: [...data, newRefData],
      },
    }));
    setTableData(prevData => {
      const updatedData = prevData.map(item => {
        if (item.attributeCode === attributeCode) {
          // 如果找到匹配的 attributeCode，则更新 customItems 的值
          return {
            ...item,
            alertConfigs: newRefData
          };
        }else{
          return item
        }
      });
  
      return updatedData;
    });
    console.log("tableData--",tableData)
    console.log("alertData--",alertData)
    setIsAlertModal(false);
  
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
      render: (text, record) => {
        console.log("record",record)
        return (
          // <Button type="primary" onClick={() =>showMonitorModal(record)}>
          //   编辑
          // </Button>
          <Button type="primary" onClick={() => showMonitorModal(record)}>
            编辑
          </Button>
          )
        },
    },
    {
      title: '报警设置',
      key: 'alertConfigs',
      render: (text, record) => (
        <Button type="primary" onClick={() => showAlertModal(record)}>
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
              pagination={{
                // hideOnSinglePage: true,
                // showSizeChanger: true,
                // showQuickJumper: true,
                pageSize: 10,
                total: tableData.length,
                showTotal: (total, range) => `第${range[0]}-${range[1]}条， 总共 ${total} 条`,
              }}
            />
        </Card>
        <Modal
            title="监控条件与统计指标"
            visible={isMonitorModal}
            onCancel={closeModal}
            onOk={handleMonitorSubmit}
            width='90%'
          >
           <Form 
              form={modalForm}
            
              >
              <Card title="监控条件">
                <FormItem name="identifyCondition" {...formItemLayout}>
                  <Expression title="" name="condit" type={type} />
                </FormItem>
              </Card>
              <Card title="统计指标">
               <MonitorCon
                  value={detailObj?.[modalData?.attributeCode]?.customMonitor?.customItems ?  detailObj?.[modalData?.attributeCode]?.customMonitor?.customItems : []}
                  enumData={enumData}
                  metricRef={modalRefs[modalData?.attributeCode]?.ref}
                 
                />
              </Card>
            </Form>
        </Modal>
        <Modal
            title="报警设置"
            visible={isAlertModal}
            onOk={handleAlertOk}
            onCancel={handleAlertCancel}
            width='90%'
          >
             <Form form={alertForm}>
              <AlertCon
                    value={detailObj?.[aleModalData?.attributeCode]?.alertConfigs ?  detailObj?.[aleModalData?.attributeCode]?.alertConfigs : []}
                    enumData={enumData}
                    metricRef={alertMRefs[aleModalData?.attributeCode]?.ref}
                
                    
                  />
              </Form>
       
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
