/*
 * @Author: binbinyu
 * @Date: 2024-11-14 17:03:18
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-12-05 14:19:50
 * @FilePath: \cloudweb\src\views\wide-table\DataConfig\index.jsx
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */

import React, { useEffect, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { v4 as uuidv4 } from 'uuid'

import { Button, Space, Card, Tabs, Select, Row, message,Modal,Tooltip  } from 'antd'
import { isCanOption } from '@/utils/member'
import styles from './index.module.scss'
import { EditableProTable } from '@ant-design/pro-table'
import ProTable from '@ant-design/pro-table'
import RenderTitle from '../component/RenderTitle'
import Import from '../component/Import'
import { getCookie } from '@ctrip/nfes-util'
import { getAuthDomainKey } from '@/utils'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import moment from 'moment'
import { queryData, saveData, queryWideTableLog,deleteData } from '@/services/wide-table'
import { useSelector } from 'react-redux'
const { Option } = Select

export default function DetailsView(props) {
  const { goto, details, roles, ruleNo, ruleVersion, type } = props
  const actionRef = useRef()

  const formRef = useRef()
  const logTableRef = useRef()
  const onRef = useRef()
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const { rsk_tenant_id } = useRouteLoaderData('root-layout')
  const isPublishOnline = details?.publishStatus && details?.onlineStatus
  const [importVisible, setImportVisible] = useState(false)
  const [tabKey, setTabKey] = useState(1)
  const { inputParams = [],outputParams = [],customField } = details
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  const [editableKeys, setEditableRowKeys] = useState([])
  const [dataSource, setDataSource] = useState(() => [])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const  [checkPlatform, setCheckPlatform] = useState(rsk_tenant_id === 'hc5d5c' ? "TRIP" : "CTRIP")
  console.log("rsk_tenant_id--",rsk_tenant_id)
  // 表格colums配置
  const inputColumns = inputParams?.map((param) => {
    return {
      title: param?.fieldName,
      dataIndex: param?.fieldName,
      width:120,
      // tooltip: '只读，使用form.getFieldValue获取不到值',
      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },
    
      render: (text) => (
        <Tooltip title={`${text}`}>
          <span>{text.toString()}</span>
        </Tooltip>
      ),
    }
  })
  const outputColumns = outputParams?.map((param) => {
    return {
      title: param?.fieldName === customField ? (param?.fieldName+'(字段格式:yyyy-MM-dd HH:mm:ss)') : param?.fieldName,
      dataIndex: param?.fieldName,
      width: param?.fieldName === customField ? 300 : 120, // 设置最小宽度
      hideInSearch: true,
      // tooltip: '只读，使用form.getFieldValue获取不到值',
      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },
    
      render: (text) => (
        <Tooltip title={`${text}`}>
          <div>{text.toString()}</div>
        </Tooltip>
      ),
    }
  })
  
  const columns = [
    {
      title: '站点',
      dataIndex: 'platform',
      valueType: 'select',
      
      hideInTable: true,
      fieldProps: () => ({
        options: webSite.list,
        onChange: async (value) => {
          setCheckPlatform(value)
        }
      }),

     
    },
    ...inputColumns,
    ...outputColumns,
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      width: 200,
      editable: (text, record, index) => {
        return false
      },
      render: (text,{createAt}) => (
        <span>{createAt}</span>
      ),
    
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      width: 200,
      editable: (text, record, index) => {
        return false
      },
      render: (text,{updateAt}) => (
        // <Tooltip title={updateAt}>
        //   <span>{updateAt}</span>
        // </Tooltip>
        <span>{updateAt}</span>
      ),
    },
    {
      title: '失效时间',
      dataIndex: 'expireAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      width: 200,
      render: (text,{expireAt}) => (
        // <Tooltip title={expireAt}>
        //   <span>{expireAt}</span>
        // </Tooltip>
        <span>{expireAt}</span>
      ),
      editable: (text, record, index) => {
        return false
      },
    },
    {
      title: '操作',
      valueType: 'option',
      fixed: 'right',
      width: 120,
      render: (text, record, _, action) => {
        let arr = []
        if (isPublishOnline && isCanOption(roles, ['B00000265'])){
          arr.push(
                <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.wideTable$Id)
              }}>
              编辑
            </a>,
              
          )
        }
        if(isPublishOnline && isCanOption(roles, ['B00000266'])){
          arr.push(
            <a
              key="delete"
              onClick={() => {
                console.log("record删除--",record)
                if(record.id){
                  Modal.confirm({
                    title: '确定删除该数据？',
                    onOk() {
                      deleteData({ids:[record.id]}).then(res=>{
                        if(res.code=='0'){
                          message.success('删除成功')
                          actionRef.current.reload()
                          //setDataSource( dataSource.filter((item) => item.id !== record.id))
                        }
                      })
                    },
                  })
                
                }
              
              }}>
              删除
            </a>
              
          )
        }
        return arr
      }
    
    }
  ]
 

  /**
   * 删除
   * @param {string} id
   */
  const onDelete = (idList) => {
  
    Modal.confirm({
      title: '确定批量删除数据？',
      onOk() {
        deleteData({ids:idList}).then(res=>{
          if(res.code=='0'){
            message.success('批量删除成功')
            actionRef.current.reload()
            //setDataSource( dataSource.filter((item) => item.id !== record.id))
          }
        })
      },
    })
    
    
  }

  // 批量导入
  const handleFileChange = (data) => {
    setDataSource([...dataSource, ...data])
    setImportVisible(false)
  }


 
  const handleCancel = (key, row, originRow) => {
    const { field } = originRow
    if (!field) {
      setDataSource(dataSource.filter((item) => item.id !== key))
    }
  }
  const initColumns = [
    {
      title: '操作人id',
      dataIndex: 'optUserId',
      width: 200,
      fieldProps: {
        showSearch: true,
        allowClear: false,
        
      },
     
      hideInTable: true,
 
    },
    {
      title: '操作时间',
      dataIndex: 'dateRange',
      valueType: 'dateTimeRange',
      hideInTable: true,
      fieldProps: {
        showTime: {
          defaultValue: [moment('00:00:00', 'HH:mm:ss'), moment('23:59:59', 'HH:mm:ss')],
        },
      },
    },
    {
      title: '表名',
      dataIndex: 'tableName',
      hideInSearch: true,
      width: 150,
      ellipsis:true
    },
    {
      title: '日志类型',
      dataIndex: 'optScene',
      hideInSearch: true,
      // render: (_, record) => {
      //   return <CommonStatus record={record} />
      // },
    },
    {
      title: '操作类型',
      dataIndex: 'optType',
      hideInSearch: true,
    
    },
    {
      title: '操作时间',
      dataIndex: 'optTime',
      hideInSearch: true,
    
    },
    {
      title: '操作人',
      dataIndex: 'optUserId',
      hideInSearch: true,
    
    },
    {
      title: '操作内容',
      dataIndex: 'detail',
      hideInSearch: true,
    
    },
  ]

  // 处理编辑入参
  function classifyParams(dataParam, detail) {
    const inputs = {};
    const fields = {};
   
    // Helper function to find if a fieldName exists in a given param array
    function existsInParams(fieldName, params) {
      return params.some(param => param.fieldName === fieldName);
    }
   
    // Iterate over the keys in dataParam
    for (const key in dataParam) {
      if (dataParam.hasOwnProperty(key)) {
        if (existsInParams(key, detail.inputParams)) {
          inputs[key] = dataParam[key];
        } else if (existsInParams(key, detail.outputParams)) {
          fields[key] = dataParam[key];
        }
      }
    }
   
    return {
      inputs,
      fields
    };
  }
  return (
    <div className="con-bg">
      <Card title="基本信息" bordered={false}>
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '实时宽表名称',
              dataIndex: 'name',
              copyable: true,
            },
            {
              title: '实时宽表描述',
              dataIndex: 'desc',
              ellipsis: true,
            },

            {
              title: '备注信息',
              dataIndex: 'remark',
            },
            
          ]}
        />
      </Card>
      <Card
        title={
          <RenderTitle
            title="实时宽表数据信息"
            text="查看配置"
            goto={goto}
            link={
              '/wide-table/detailsView?ruleNo=' +
              details.name +
              '&ruleVersion=' +
              details?.version
            }
          />
        }
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
         <EditableProTable
              rowKey="wideTable$Id"
              scroll={{
                x: 2000,
              }}
              loading={false}
              columns={columns}
              actionRef={actionRef}
              request={async (params, sorter) => {
                console.log('tableParams--',params,params.current)
                const {platform,  ...inputParams} = params || {} 
              
                const relParams = {
                  ...params,
                  platform:platform,
                  inputParams: inputParams,
                  pageNo: params.current,
                  pageSize: params.pageSize,
                  name: details?.name,
                 
                }
                delete relParams.current
                const { body } = await queryData(relParams)
                const formatData = body?.data?.map((item) => ({
                  ...item,
                  wideTable$Id: item.id,
                  ...Object.assign({}, item.inputs, item.fields),
                }))
                console.log('formatData--',formatData)
                setDataSource(formatData)
                return {
                  data: formatData || [],
                  success: true,
                  total: body?.totalCount || 0,
                }
              }}
              tableAlertRender={false}
              toolBarRender={() =>{
                let arr = []
                  if (isPublishOnline && isCanOption(roles, ['B00000265'])) {
                    arr.push(
                      ...[
                        <Button
                        key="import"
                        onClick={() => {
                          setImportVisible(true)
                        }}>
                        批量录入
                      </Button>,
                      
                      ]
                    )
                  }
                  if (isPublishOnline && isCanOption(roles, ['B00000266'])) {
                    arr.push(
                      ...[
                        <Button
                          key="del"
                          disabled={selectedRowKeys.length === 0}
                          onClick={() => {
                            onDelete(selectedRowKeys)
                          }}>
                          批量删除
                        </Button>
                      
                      ]
                    )
                  }
                  return arr
              }}
              recordCreatorProps={
                (isPublishOnline && (isCanOption(roles, ['B00000265']))) ?
                {
                  position: 'bottom',
                  newRecordType: 'dataSource',
                  record: () => ({ wideTable$Id: uuidv4() }),

                  // creatorButtonText: '添加测试case',
                } : false
              }
              rowSelection={
                {
                  selectedRowKeys,
                  onChange: setSelectedRowKeys,
                }
              }
              pagination={{
                pageSize: 20,
              }}
              search={
                {
                  defaultCollapsed: false,
                  labelWidth: 'auto',
                  optionRender: (searchConfig, formProps, dom) => {
                    return dom
                  },
                }
              }
              form={{
                initialValues: {
                    platform: checkPlatform, // 设置平台字段的默认值为
                },
              }}
              value={dataSource}
              onChange={setDataSource}
              editable={{
                type: 'multiple',
                editableKeys,
                onSave: async (rowKey, data, row) => {
                  console.log("1111",rowKey, data, row)

                  const updatedParam = classifyParams(data, details);
                  console.log("updatedParam---",updatedParam)
                  if(data && data?.id) {
                    updatedParam.id = data?.id
                  }
                  
                  const {
                    res,
                    code,
                    message: msg,
                  } = await saveData({
                 
                  name: details?.name, // 表名
                  platform:checkPlatform, // 站点
                  updateList:[
                    updatedParam
                  ]
                })
                  if (code =='0') {
                    message.success(msg || '保存成功')
                    actionRef.current.reload()
                  }else{
                    message.error(msg || '保存失败')
                    actionRef.current.reload()
                  }
                 
                },
                onCancel: (rowKey, data, row) => {
                  
                  actionRef.current.reload()
                },
               
                onChange: setEditableRowKeys,
                // onCancel: handleCancel,
                onValuesChange: (record, recordList) => {
                  setDataSource(recordList)
                },
                actionRender: (row, config, defaultDoms) => {
                 // return [defaultDoms.delete]
                   return [defaultDoms.save, defaultDoms.cancel]
                },
              }}
            />
      </Card>

      <Card title="日志记录" bordered={false}>
        <ProTable
          headerTitle=""
          rowKey="optTime"
          actionRef={logTableRef}
          formRef={formRef}
          form={{
            ignoreRules: false,
          }}
          request={async (params) => {
           
            const relParams = {
              ...params,
              name:details.name,
              pageNo: params.current,
              pageSize: params.pageSize,
              timeStart:params?.dateRange ? params?.dateRange?.[0] : undefined,
              timeEnd:params?.dateRange ? params?.dateRange?.[1] : undefined,
            
            }
            delete relParams.current
            delete relParams.dateRange
            const { body } = await queryWideTableLog(relParams)
          
            return {
              data: body?.data || [],
              success: true,
              total: body?.totalCount || 0,
            }
          }}
          columns={initColumns}
          search={{
            defaultCollapsed: false,
            labelWidth: '100',
            optionRender: (searchConfig, formProps, dom) => {
              let arr = [...dom.reverse()]
             
              return arr
            },
          }}
          manualRequest={false}
        
          tableAlertRender={false}
        
          toolBarRender={() => {}}
          options={{
            search: false,
            show: false,
            density: false,
            fullScreen: true,
            setting: true,
            reload: false,
          }}>
          
          </ProTable>
      </Card>
      <Import
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        name={ruleNo}
        ruleVersion={ruleVersion}
        onChange={handleFileChange}
        tableRef = {actionRef}
        webSite={webSite}
        params = {{
          name: details.name,
          platform : checkPlatform,
         
        }}
      />

      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          {/* <Button
              type="primary"
              htmlType="submit"
              onClick={() => {
                submit(delList)
              }}>
              保存
            </Button> */}
          <Button
            onClick={() => {
              goto('/wide-table')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
