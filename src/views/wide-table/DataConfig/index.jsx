import React, { useEffect, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { v4 as uuidv4 } from 'uuid'

import { Button, Space, Card, Tabs, Select, Row, message } from 'antd'
import { isCanOption } from '@/utils/member'
import styles from './index.module.scss'
import CommonHistoryList from '@/components/CommonHistoryList'
import { EditableProTable } from '@ant-design/pro-table'

import RenderTitle from '../component/RenderTitle'
import Import from '../component/Import'


import { getCookie } from '@ctrip/nfes-util'
import { getAuthDomainKey } from '@/utils'
import { queryData, saveData, deleteData} from '@/services/wide-table'
import { useSelector } from 'react-redux'
const { Option } = Select
const { TabPane } = Tabs

export default function DetailsView(props) {
  const { goto, details, roles, ruleNo, ruleVersion, type } = props
  const actionRef = useRef()
  const onRef = useRef()
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const [importVisible, setImportVisible] = useState(false)
  const [tabKey, setTabKey] = useState(1)
  const { inputParams = [],outputParams = [] } = details
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  const [editableKeys, setEditableRowKeys] = useState([])
  const [delList, setDelList] = useState([])
  const [dataSource, setDataSource] = useState(() => [])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
 
  const inputColumns = inputParams?.map((param) => {
    return {
      title: param?.fieldName,
      dataIndex: param?.fieldName,
      // tooltip: '只读，使用form.getFieldValue获取不到值',
      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },
      render: (text) => text.toString(),
    }
  })
  const outputColumns = outputParams?.map((param) => {
    return {
      title: param?.fieldName,
      dataIndex: param?.fieldName,
      hideInSearch: true,
      // tooltip: '只读，使用form.getFieldValue获取不到值',
      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },
      render: (text) => text.toString(),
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
      editable: (text, record, index) => {
        return false
      },
      // render: () => {
      //   return <span>创建时间</span>
      // },
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      editable: (text, record, index) => {
        return false
      },
    },
    {
      title: '失效时间',
      dataIndex: 'expireAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      editable: (text, record, index) => {
        return false
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.wideTable$Id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            console.log("record删除--",record)
            if(record.id){
              deleteData({ids:[record.id]}).then(res=>{
                if(res.code=='0'){
                  message.success('删除成功')
                  actionRef.current.reload()
                  //setDataSource( dataSource.filter((item) => item.id !== record.id))
                }
              })
            }
           
          }}>
          删除
        </a>,
      ],
    }
  ]
 

  /**
   * 删除
   * @param {string} id
   */
  const onDelete = (idList) => {
    console.log("idList--",idList)
    // setDelList([...delList, ...idList])
    // setDataSource(dataSource.filter((item) => !idList.includes(item.wideTable$Id)))

    // submit(delList)
  }

  // 批量导入
  const handleFileChange = (data) => {
    setDataSource([...dataSource, ...data])
    setImportVisible(false)
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (delList = []) => {
    const data = dataSource.map((item) => {
      inputParams.map(({ name }) => ({ [name]: item[name] }))
      return {
        dataId: item.dataId,
        inputParams: inputParams.reduce((pre, next) => {
          pre[next.name] = item[next.name]?.toString()?.trim()
          return pre
        }, {}),
      }
    })
    console.log({ dataSource, data })

    let matrixData = {}
    if (tabKey == 2) {
      matrixData = onRef.current.getData()
      console.log({ matrixData })
    }
    const {
      res,
      code,
      message: msg,
    } = await saveData({
      data,
      name: details?.name,
      version: details?.version || '',
      delList,
      ...matrixData,
    })
    if (code =='0') {
      actionRef.current.reload()
      message.success('操作成功')
      goto('/wide-table')
    }
  }
  const handleCancel = (key, row, originRow) => {
    const { field } = originRow
    if (!field) {
      setDataSource(dataSource.filter((item) => item.id !== key))
    }
  }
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
                x: 960,
              }}
              loading={false}
              columns={columns}
              actionRef={actionRef}
              request={async (tableParams) => {
               
                console.log('tableParams--',tableParams) 
                const {platform,  ...inputParams} = tableParams || {} 
                console.log('inputParams--',inputParams) 
                const relParams = {
                  platform:platform,
                  inputParams: inputParams,
                  "pageNo": 1,
                  "pageSize": 20,
                  name: details?.name,
                  //"platform": "CTRIP"
                 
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
                  total: 0,
                }
              }}
              tableAlertRender={false}
              toolBarRender={() =>
                [
                  <Button
                    key="import"
                    onClick={() => {
                      setImportVisible(true)
                    }}>
                    批量录入
                  </Button>,
                 
                  <Button
                    key="del"
                    disabled={selectedRowKeys.length === 0}
                    onClick={() => {
                      onDelete(selectedRowKeys)
                    }}>
                    批量删除
                  </Button>,
                ]
              }
              recordCreatorProps={
                {
                  position: 'bottom',
                  newRecordType: 'dataSource',
                  record: () => ({ wideTable$Id: uuidv4() }),

                  // creatorButtonText: '添加测试case',
                }
              }
              rowSelection={
                {
                  selectedRowKeys,
                  onChange: setSelectedRowKeys,
                }
              }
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
                    platform: 'CTRIP', // 设置平台字段的默认值为 CTRIP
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
                  const {
                    res,
                    code,
                    message: msg,
                  } = await saveData({
                 
                  name: details?.name,
                  platform:'CTRIP',
                  updateList:[
                    updatedParam
                  ]
                })
                  if (code =='0') {
                    message.success('操作成功')
                  }
                 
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


      <Import
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        ruleNo={ruleNo}
        ruleVersion={ruleVersion}
        onChange={handleFileChange}
      />

      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
              type="primary"
              htmlType="submit"
              onClick={() => {
                submit(delList)
              }}>
              保存
            </Button>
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
