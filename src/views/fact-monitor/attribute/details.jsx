/* eslint-disable no-prototype-builtins */
import { Button, Card, Checkbox, Col, Form, Input, Modal,Table,Row, Select, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import {  getAttrByEpNo,saveDefinition,getMonitorEnums } from '@/services/fact-monitor/attribute'

import './details.ctc.css'
import styles from './details.module.scss'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { platform, platformEnum } from '@/utils'
import DetailPage from './modalDetail/monitorDetail'
import AlertDetailPage from './modalDetail/alertDetail'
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
  const [ruleEnable, setRuleEnable] = useState(type == 'add' ? false : details.enabled)

  // 底部展示的table数据
  const [tableData,setTableData] = useState([]) 
  const [filteredData, setFilteredData] = useState([]);
  const [editTableData,setEditTableData] = useState([]) // 保存编辑详情返回的数据

  const [detailObj,setDetailObj] = useState({}) // 详情弹窗数据改为对象

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState('');



 //  指标详情弹窗
 const [editedData, setEditedData] = useState({});

 // 报警弹窗详情
 const [alertData,setAlertData] = useState({});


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
        console.log("newObj",newObj)
        // 把 monitorItems 处理成 key : value形式 方便取值
        setDetailObj(newObj);
    
        const updatedTableData = body?.map(item => ({
          ...item,
          attributeCode: item.code,
          code: undefined, // Remove the old "code" property if you want
         
        }));
        // 把原tableData处理成 和 返回的details结合。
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
        
        console.log("detailObj--",detailObj)
        console.log("detailTable--",updatedTableData)
        console.log("monitorItems--",monitorItems)
        console.log("mergedArray---",mergedArray)
        setEditTableData(mergedArray)
        setTableData(mergedArray)
        setFilteredData(mergedArray)

      }
     })()
  }, [details])


  const handleSearch = (value) => {
    setSearchText(value);
    console.log("搜索--",value,tableData)
    // 过滤数据
    const filteredTableData = tableData.filter(item =>
      item.attributeCode.toLowerCase().includes(value?.toLowerCase())
    );

    setFilteredData(filteredTableData);
  };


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
        setFilteredData(editTableData)
      }else{
        setTableData(updatedTableData)
        setFilteredData(updatedTableData)
      }
     
    }
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const { epNo, enabled, desc, name } = values
    // 处理首页表单提交
    console.log('Form Values:', values);
    console.log('Edited Data:', editedData);
    console.log("alertData",alertData)
    // 其他逻辑...

    // 重置编辑数据
   // setEditedData({});

  //   console.log("values",values)
  //  console.log("condition---",condition)
   console.log("tabledATA提交---",tableData)
   const newTableData = tableData.map((item) => {
      const editedItem = editedData[item.attributeCode];
      const alertItem = alertData[item.attributeCode];
        if (editedItem && editedItem != {} && alertItem) {
        return {
          ...item,
          customMonitor: editedItem,
          alertConfigs: alertItem
        };
      }
      if (editedItem && editedItem != {}) {
        return {
          ...item,
          customMonitor: editedItem,
        };
      }
      if (alertItem) {
        return {
         ...item,
          alertConfigs: alertItem,
        };
      }
    
    return item;
  });
  console.log("newTableData---",newTableData)
    const processedTableData = newTableData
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

      console.log("processedTableData提交--",processedTableData)
    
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
     setFilteredData((prevData) =>
      prevData.map((item) =>
        item.attributeCode === record.attributeCode ? { ...item, [checkboxName]: !item[checkboxName] } : item
      )
     );
    console.log("table,mm",tableData)
  };
 
 
// 自定义属性与统计指标弹窗

  const handleSave = (editedData, attributeCode) => {
    // 更新首页表单状态
    setEditedData((prevData) => ({
      ...prevData,
      [attributeCode]: editedData,
    }));
  };

  const showDetailPage = (attributeCode) => {
    Modal.info({
      title: '监控条件与统计指标',
      content: (
        <DetailPage
           modalVisible={true} 
          attributeCode={attributeCode}
          type={type}
          enumData={enumData}
          modalDetail={detailObj[attributeCode]}
          editedData = {editedData[attributeCode]}
          onSave={(editedData) => handleSave(editedData, attributeCode)}
        />
      ),
    });
  };

  // 自定义属性与统计指标弹窗 结束



  // 报警设置弹窗

  const handleAlertSave = (editedData, attributeCode) => {
    // 更新首页表单状态
    setAlertData((prevData) => ({
      ...prevData,
      [attributeCode]: editedData,
    }));
  };

  const showAlertDetail = (attributeCode) => {
    Modal.info({
      title: '报警设置',
      content: (
        <AlertDetailPage
          modalVisible={true} 
          attributeCode={attributeCode}
          type={type}
          enumData={enumData}
          alertData = {alertData[attributeCode]}
          editedData = {editedData[attributeCode]}
          modalDetail={detailObj[attributeCode]}
          onSave={(editedData) => handleAlertSave(editedData, attributeCode)}
        />
      ),
    });
  };

  // 自定义属性与统计指标弹窗 结束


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
        disabled={type=== "view"}
        checked={checkEmpty}
        onPressEnter={(e)=>e.preventDefault()}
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
        disabled={type=== "view"}
          checked={text}
          onPressEnter={(e)=>e.preventDefault()}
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
        disabled={type=== "view"}
          checked={text}
          onPressEnter={(e)=>e.preventDefault()}
          onChange={() => handleCheckboxChange(record, 'checkDefault')}
        />
      ),
    },
    {
      title: '自定义',
      key: 'customMonitor',
      render: (text, record) => {
        return (
          <Button type="primary" onClick={() => showDetailPage(record.attributeCode)}>
              {type=== "view"? '查看' : '编辑'}
            </Button>
          )
        },
    },
    {
      title: '报警设置',
      key: 'alertConfigs',
      render: (text, record) => (
        <Button type="primary" onClick={() => showAlertDetail(record.attributeCode)}>
           {type=== "view"? '查看' : '编辑'}
      </Button>
      ),
    },
  ];
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  
  const handlePageSizeChange = (current, size) => {
    setCurrentPage(1); // 切换每页展示条数时，重置到第一页
    setPageSize(size);
  };
  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
         // enabled: true, // 状态？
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
                  disabled={type === "view" || type === "edit"  }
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
                rules={[{ required: true, message: '请输入监控名称' }]}
                >
                <Input placeholder="请输入监控名称"      onPressEnter={(e)=>e.preventDefault()}   disabled={type === "view"}/>
              </FormItem>
            </Col>
           
            <Col span={24}>
              <FormItem label="状态:" name="enabled">
                <Checkbox 
                  checked={ruleEnable} 
                  disabled={type === "view"}
                  onPressEnter={(e)=>e.preventDefault()} 
                  onChange={() => setRuleEnable(!ruleEnable)}>
                  启用
                </Checkbox>
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="属性监控配置">
            {/* 搜索框 */}
            <Input.Search
            placeholder="输入属性code进行搜索"
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ marginBottom: 16,width: '300px'}}
            onPressEnter={(e)=>e.preventDefault()} 
          />

          <Table
              // dataSource={tableData}
              dataSource={filteredData}
              columns={columns}
              rowKey={(record) => record?.attributeCode}
              pagination={{
                // hideOnSinglePage: true,
                   // showQuickJumper: true,
               // showSizeChanger:false,
                showSizeChanger: true,
               current: currentPage,
               onShowSizeChange: handlePageSizeChange,
               onChange: handlePageChange,
               pageSizeOptions: ['10', '20', '50', '100', '500'],  // 可以添加更多的选项
                pageSize: pageSize,
                total: filteredData.length,
                showTotal: (total, range) => `第${range[0]}-${range[1]}条， 总共 ${total} 条`,
              }}
            />
        </Card>
       

        {/* 底部按钮区域 */}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            {type != "view" &&(
                <Button type="primary" htmlType="submit">
                保存
              </Button>
            )}
            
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
