import React, { useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { v4 as uuidv4 } from 'uuid'

import { Button, Space, Card, Tabs, Select, Row, message } from 'antd'
import { isCanOption } from '@/utils/member'
import styles from './index.module.scss'
import CommonHistoryList from '@/components/CommonHistoryList'
import { EditableProTable } from '@ant-design/pro-table'

import RenderTitle from '../component/RenderTitle'
import Import from '../component/Import'
import MatrixTable from '../component/MatrixTable'

import { getCookie } from '@ctrip/nfes-util'
import { getAuthDomainKey } from '@/utils'
import { exportExcel, queryData, saveData } from '@/services/decision-table'

const { Option } = Select
const { TabPane } = Tabs

export default function DetailsView(props) {
  const { goto, details, roles, ruleNo, ruleVersion, type } = props
  const actionRef = useRef()
  const onRef = useRef()
  const [importVisible, setImportVisible] = useState(false)
  const [tabKey, setTabKey] = useState(1)
  const { params = [], fields = [] } = details
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  const [editableKeys, setEditableRowKeys] = useState([])
  const [delList, setDelList] = useState([])
  const [dataSource, setDataSource] = useState(() => [])
  const [allDataSource, setAllDataSource] = useState(() => []) // 完整数据源，用于提交
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const [checkOutput, setCheckOutput] = useState(fields[0].name)

  const paramsColumns = params.map((param) => {
    return {
      title: param.name,
      dataIndex: param.name,
      width: 120,
      // tooltip: '只读，使用form.getFieldValue获取不到值',
      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },
      render: (text) => text.toString(),
    }
  })
  const outputColumns = fields.map((param) => {
    return {
      title: param.name,
      dataIndex: param.name,
      hideInSearch: true,
      width: 120,
      render: (text) => text.toString(),

      // formItemProps: (form, { rowIndex }) => {
      //   return {
      //     rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
      //   }
      // },
    }
  })
  const columns = [
    ...paramsColumns,
    // {
    //   title: "<=入参，出参=>",
    //   dataIndex: "<=入参，出参=>",
    //   hideInSearch: true,
    //   render: () => '',
    //   width: '150px',

    // },
    ...outputColumns,
  ]
  if (type == 'edit')
    columns.push({
      title: '操作',
      valueType: 'option',
      width: 200,
      fixed: 'right',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.decisionTable$Id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            if (record.dataId) {
              setDelList((prev) => [...prev, record.dataId])
            }
            setDataSource((prev) =>
              prev.filter((item) => item.decisionTable$Id !== record.decisionTable$Id)
            )
            setAllDataSource((prev) =>
              prev.filter((item) => item.decisionTable$Id !== record.decisionTable$Id)
            )
          }}>
          删除
        </a>,
      ],
    })

  /**
   * 删除
   * @param {string} id
   */
  const onDelete = (idList) => {
    setDelList((prev) => [...prev, ...idList])
    setDataSource((prev) => prev.filter((item) => !idList.includes(item.decisionTable$Id)))
    setAllDataSource((prev) => prev.filter((item) => !idList.includes(item.decisionTable$Id)))

    // submit(delList)
  }

  const handleFileChange = (data) => {
    setDataSource((prev) => [...prev, ...data])
    setAllDataSource((prev) => [...prev, ...data])
    setImportVisible(false)
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (delList = []) => {
    const data = allDataSource.map((item) => {
      params.map(({ name }) => ({ [name]: item[name] }))
      return {
        dataId: item.dataId,
        params: params.reduce((pre, next) => {
          pre[next.name] = item[next.name]?.toString()?.trim()
          return pre
        }, {}),
        outputs: fields.reduce((pre, next) => {
          pre[next.name] = item[next.name]?.toString().trim()
          return pre
        }, {}),
      }
    })
    console.log({ allDataSource, data })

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
      decisionName: details?.decisionName,
      version: details?.version || '',
      delList,
      ...matrixData,
      isAll: true,
    })
    if (code == '0') {
      actionRef.current.reload()
      message.success('操作成功')
      goto('/decision-table')
    }
  }
  const handleCancel = (key, row, originRow) => {
    const { field } = originRow
    if (!field) {
      setDataSource(dataSource.filter((item) => item.id !== key))
    }
  }

  return (
    <div className="con-bg">
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '决策表名称',
              dataIndex: 'decisionName',
              copyable: true,
            },
            {
              title: '决策表描述',
              dataIndex: 'desc',
              ellipsis: true,
            },

            {
              title: '备注信息',
              dataIndex: 'remark',
            },
            // {
            //   title: '变更描述',
            //   dataIndex: 'comment',
            // },
          ]}
        />
      </Card>
      <Card
        title={
          <RenderTitle
            title="决策表数据"
            text="查看配置"
            goto={goto}
            link={
              '/decision-table/detailsView?ruleNo=' +
              details.decisionName +
              '&ruleVersion=' +
              ruleVersion
            }
          />
        }
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        <Tabs defaultActiveKey="1" onChange={setTabKey}>
          <TabPane tab="列表模式" key="1">
            {/* 列表模式 */}
            {/* <Button onClick={()=>{actionRef.current.reload()}}>test</Button> */}
            <EditableProTable
              rowKey="decisionTable$Id"
              scroll={{
                x: 960,
              }}
              loading={false}
              columns={columns}
              actionRef={actionRef}
              request={async (tableParams) => {
                const formatParam = params.reduce((pre, next) => {
                  if (tableParams[next.name]) {
                    pre[next.name] = tableParams[next.name]
                  }
                  return pre
                }, {})
                const relParams = {
                  ...tableParams,
                  params: formatParam,
                  decisionName: details?.decisionName,
                  version: ruleVersion,
                }
                delete relParams.current
                
                // 检查是否有搜索条件
                const hasSearchParams = Object.keys(formatParam).length > 0
                
                if (!hasSearchParams) {
                  // 无搜索条件，重新加载完整数据
                  const { body } = await queryData(relParams)
                  const formatData = body?.map((item) => ({
                    ...item,
                    decisionTable$Id: item.dataId,
                    ...Object.assign({}, item.params, item.outputs),
                  }))
                  
                  setDataSource(formatData)
                  setAllDataSource(formatData) // 保存完整数据
                  return {
                    data: formatData || [],
                    success: true,
                    total: 0,
                  }
                } else {
                  // 有搜索条件，从完整数据源中过滤
                  const filteredData = allDataSource.filter((item) => {
                    return Object.keys(formatParam).every((key) => {
                      const itemValue = item[key]?.toString() || ''
                      const searchValue = formatParam[key]?.toString() || ''
                      return itemValue.includes(searchValue)
                    })
                  })
                  
                  setDataSource(filteredData)
                  return {
                    data: filteredData || [],
                    success: true,
                    total: 0,
                  }
                }
              }}
              tableAlertRender={false}
              toolBarRender={() =>
                type == 'edit'
                  ? [
                      <Button
                        key="import"
                        onClick={() => {
                          setImportVisible(true)
                        }}>
                        批量录入
                      </Button>,
                      <Button
                        key="import"
                        onClick={() => {
                          exportExcel({
                            decisionName: details?.decisionName,
                            version: ruleVersion,
                          })
                        }}>
                        导出数据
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
                  : []
              }
              recordCreatorProps={
                type == 'edit'
                  ? {
                      position: 'bottom',
                      newRecordType: 'dataSource',
                      record: () => ({ decisionTable$Id: uuidv4() }),

                      // creatorButtonText: '添加测试case',
                    }
                  : false
              }
              rowSelection={
                type == 'edit'
                  ? {
                      selectedRowKeys,
                      onChange: setSelectedRowKeys,
                    }
                  : false
              }
              search={{
                defaultCollapsed: false,
                labelWidth: 'auto',
                optionRender: (searchConfig, formProps, dom) => {
                  return dom
                },
              }}
              value={dataSource}
              onChange={(newDataSource) => {
                setDataSource((prevDataSource) => {
                  // 同步更新完整数据源（新增行的情况）
                  const newIds = newDataSource.map(item => item.decisionTable$Id)
                  const oldIds = prevDataSource.map(item => item.decisionTable$Id)
                  const addedIds = newIds.filter(id => !oldIds.includes(id))
                  
                  if (addedIds.length > 0) {
                    const addedItems = newDataSource.filter(item => addedIds.includes(item.decisionTable$Id))
                    setAllDataSource((prev) => [...prev, ...addedItems])
                  }
                  
                  return newDataSource
                })
              }}
              editable={{
                type: 'multiple',
                editableKeys,
                onSave: async (rowKey, data, row) => {
                  console.log(rowKey, data, row)
                  // await waitTime(2000);
                },
                onChange: setEditableRowKeys,
                // onCancel: handleCancel,
                onValuesChange: (record, recordList) => {
                  setDataSource(recordList)
                  // 同步更新完整数据源（编辑和新增行的情况）
                  setAllDataSource((prevAllDataSource) => {
                    const allIds = prevAllDataSource.map(item => item.decisionTable$Id)
                    const updatedAll = prevAllDataSource.map(item => {
                      const updatedItem = recordList.find(r => r.decisionTable$Id === item.decisionTable$Id)
                      return updatedItem || item
                    })
                    
                    // 添加新增的行（不在 allDataSource 中的）
                    const newItems = recordList.filter(item => !allIds.includes(item.decisionTable$Id))
                    return [...updatedAll, ...newItems]
                  })
                },
                onDelete: (key, row) => {
                  // 编辑态中的删除操作也要同步到完整数据源
                  if (row.dataId) {
                    setDelList((prev) => [...prev, row.dataId])
                  }
                  setAllDataSource((prev) => prev.filter((item) => item.decisionTable$Id !== key))
                },
                actionRender: (row, config, defaultDoms) => {
                  return [defaultDoms.delete]
                },
              }}
            />
          </TabPane>
          {params.length == 2 && (
            <TabPane tab="矩阵模式" key="2">
              {tabKey == 2 && (
                <MatrixTable
                  dataSource={allDataSource.filter((item) => item?.params)}
                  params={params}
                  fields={fields}
                  onRef={onRef}
                  ruleNo={details?.decisionName}
                  ruleVersion={ruleVersion}
                  contentEditable={type == 'edit'}
                />
              )}
            </TabPane>
          )}
        </Tabs>
      </Card>

      <CommonHistoryList
        historyType="DECISION_TABLE"
        ruleNo={details.decisionName}
        editAuth={isCanOption(roles, ['nse_decision_table:edit', 'B00000102'])}
      />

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
          {type == 'edit' && (
            <Button
              type="primary"
              htmlType="submit"
              onClick={() => {
                submit(delList)
              }}>
              保存
            </Button>
          )}
          <Button
            onClick={() => {
              goto('/decision-table')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
