
import { getVertices, getAllConfigIds } from '@/services/graph-config'
import { queryData, getOperatorsGroupByDataType, exportTemplate } from '@/services/graph-data'
import { isCanOption } from '@/utils/member'
import {  PlusOutlined, UploadOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { Button, Form, Input, Radio, Select, Space, message, Modal, Upload, Tooltip, Tag } from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState, useEffect } from 'react'

import { getFetchUrl } from '@/config/serviceUrl'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [verticesList, setVerticesList] = useState([]) // 介质列表
  const [customConditions, setCustomConditions] = useState([{ field: '', operator: '', value: '' }]) // 自定义条件列表
  const [currentConfigId, setCurrentConfigId] = useState('') // 当前输入的configId
  const [dataTypeOperatorsMap, setDataTypeOperatorsMap] = useState({}) // 按数据类型分组的运算符映射


  const [importVisible, setImportVisible] = useState(false)
  const [configOptions, setConfigOptions] = useState([])
  const [batchConfigId, setBatchConfigId] = useState('')
  const [importForm] = Form.useForm()

  // 获取运算符列表(按数据类型分组)
  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const res = await getOperatorsGroupByDataType()
        if (res.code === '0' && res.body) {
          setDataTypeOperatorsMap(res.body)
        }
      } catch (error) {
        console.error('获取运算符列表失败:', error)
      }
    }
    fetchOperators()
  }, [])

  useEffect(() => {
    const fetchConfigOptions = async () => {
      try {
        const res = await getAllConfigIds()
        const ids = Array.isArray(res?.body) ? res.body : []
        setConfigOptions(ids)
      } catch (error) {
        console.error('获取图配置服务编号失败:', error)
        setConfigOptions([])
      }
    }
    fetchConfigOptions()
  }, [])

  // 监听configId变化,获取介质列表
  useEffect(() => {
    if (currentConfigId) {
      fetchVerticesList(currentConfigId)
    } else {
      setVerticesList([])
      setCustomConditions([{ field: '', operator: '', value: '' }])
    }
  }, [currentConfigId])

  // 获取介质列表
  const fetchVerticesList = async (configId) => {
    try {
      const res = await getVertices({ configId })
      if (res.code === '0' && res.body && Array.isArray(res.body)) {
        // res.body 是数组,例如: [{ "id": "01", "name": "test_group", "type": "GROUP", "desc": null }]
        const list = res.body.map((item) => ({
          id: item.id,
          name: item.name,
          type: item.type,
          desc: item.desc
        }))
        setVerticesList(list)
        
        // 获取介质列表后，默认全选所有介质
        if (list.length > 0) {
          const stringOperators = dataTypeOperatorsMap.string || []
          const defaultOperator = stringOperators.length > 0 ? stringOperators[0].code : ''
          const allConditions = list.map(vertex => ({
            field: vertex.name,
            operator: defaultOperator,
            value: ''
          }))
          setCustomConditions(allConditions)
        }
      } else {
        setVerticesList([])
      }
    } catch (error) {
      console.error('获取介质列表失败:', error)
      setVerticesList([])
    }
  }

  // 更新自定义条件
  const handleConditionChange = (index, key, value) => {
    const newConditions = [...customConditions]
    newConditions[index][key] = value
    setCustomConditions(newConditions)
  }

  // 全选所有介质
  const handleSelectAll = () => {
    if (verticesList.length > 0) {
      const stringOperators = dataTypeOperatorsMap.string || []
      const defaultOperator = stringOperators.length > 0 ? stringOperators[0].code : ''
      const allConditions = verticesList.map(vertex => ({
        field: vertex.name,
        operator: defaultOperator,
        value: ''
      }))
      setCustomConditions(allConditions)
    }
  }

  // 清空所有条件
  const handleClearAll = () => {
    setCustomConditions([{ field: '', operator: '', value: '' }])
  }

  const handleBatchConfigChange = (val) => {
    setBatchConfigId(val)
    importForm.setFieldsValue({ configId: val })
  }

  const handleDownloadTemplate = () => {
    if (!batchConfigId) {
      message.error('请先选择图配置服务编号')
      return
    }
    exportTemplate(batchConfigId)
  }

  const uploadProps = {
    name: 'file',
    action: getFetchUrl('graphAdmin/data/import/excel'),
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },
    data: () => {
      const { configId, region } = importForm.getFieldsValue()
      return {
        configId,
        region,
      }
    },
    beforeUpload: async (file) => {
      if (!batchConfigId) {
        message.error('图配置服务编号不可为空')
        return false
      }
      if (!importForm.getFieldValue('region')) {
        message.error('数据源不可为空')
        return false
      }
      const pattern = /^.*\.(?:xls|xlsx)$/i
      const fileType = pattern.test(file.name)
      const isLt20M = file.size / 1024 / 1024 < 20
      if (!fileType) {
        message.error(`${file.name} 不是excel文件`)
        return false
      }
      if (!isLt20M) {
        Modal.error({
          title: '超过20M限制，不允许上传~',
        })
        return false
      }
      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    onChange(info) {
      if (info.file.status === 'done') {
        const res = info.file.response || {}
        const { code, message: msg, body } = res
        
        // 构建详细结果内容
        const resultContent = body ? (
          <div>
            {body.totalCnt !== undefined && (
              <p>{`总行数: ${body.totalCnt || 0}, 成功数量: ${body.successCnt || 0}`}</p>
            )}
            {body.hasError && body.fileId && (
              <p>
                有部分数据导入失败，请下载失败明细查看
              </p>
            )}
          </div>
        ) : null
        
        if (code === '0' || code === 0) {
          Modal.success({
            title: msg || '导入成功',
            content: resultContent,
          })
          setImportVisible(false)
          setBatchConfigId('')
          importForm.resetFields()
          actionRef.current?.reload()
        } else {
          Modal.warning({
            title: msg || '导入失败',
            content: resultContent || <div>{msg || '导入失败'}</div>,
          })
        }
      } else if (info.file.status === 'error') {
        message.error('文件上传失败')
      }
    },
    showUploadList: false,
  }

  const initColumns = [
    {
      title: (
        <span>
          <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
          图配置服务编号
        </span>
      ),
      dataIndex: 'configId',
      width: 200,
      hideInTable: true,
      formItemProps: {
        rules: [
          {
            required: true,
            message: '请选择图配置服务编号',
          },
        ],
      },
      renderFormItem: (_, { type, defaultRender, ...rest }, form) => {
        return (
          <Select
            placeholder="请选择图配置服务编号"
            showSearch
            allowClear
            onChange={(value) => {
              setCurrentConfigId(value)
              form.setFieldsValue({ configId: value })
            }}
            optionFilterProp="label"
            options={configOptions.map((item) => ({
              label: item,
              value: item,
            }))}
          />
        )
      }
    },
    {
      title: '团ID',
      dataIndex: 'clusterId',
      hideInTable: true,
    },
    {
      title: '数据源',
      dataIndex: 'region',
      hideInTable: true,
      valueType: 'radio',
      initialValue: 'SHA',
      fieldProps: {
        options: [
          { label: 'SHA', value: 'SHA' },
          { label: 'SGP', value: 'SGP' },
        ],
      },
    },
    {
      title: '介质',
      dataIndex: 'customCondition',
      valueType: 'select',
      hideInTable: true,
      colSize: 24,
      renderFormItem: () => {
        // 如果没有输入图配置服务编号,显示提示
        if (!currentConfigId) {
          return <div style={{ color: '#999', fontSize: '12px' }}>请输入图配置编号</div>
        }

        // 如果没有介质列表,显示加载或空状态
        if (verticesList.length === 0) {
          return <div style={{ color: '#999', fontSize: '12px' }}>暂无介质数据</div>
        }

        // 渲染介质列表
        return (
          <div style={{ width: '100%' }}>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Select
                  placeholder="请选择介质字段"
                  style={{ flex: 1, maxWidth: '600px' }}
                  options={verticesList.map((vertex, idx) => {
                    // 构建显示标签: 介质名(类型) - 描述
                    let label = vertex.name
                    if (vertex.type) {
                      label += ` (${vertex.type})`
                    }
                    if (vertex.desc) {
                      label += ` - ${vertex.desc}`
                    }
                    return {
                      label,
                      value: vertex.name,
                      key: `${vertex.id || vertex.name}-${idx}`,
                      desc: vertex.desc // 保存描述用于后续显示
                    }
                  })}
                  showSearch
                  allowClear
                  mode="multiple"
                  maxTagCount="responsive"
                  optionFilterProp="label"
                  value={customConditions.filter(c => c.field).map(c => c.field)}
                  onChange={(values) => {
                    if (values.length === 0) {
                      setCustomConditions([{ field: '', operator: '', value: '' }])
                    } else {
                      const stringOperators = dataTypeOperatorsMap.string || []
                      const defaultOperator = stringOperators.length > 0 ? stringOperators[0].code : ''
                      const newConditions = values.map(value => {
                        const existing = customConditions.find(c => c.field === value)
                        return existing || { field: value, operator: defaultOperator, value: '' }
                      })
                      setCustomConditions(newConditions)
                    }
                  }}
                />
                <Button
                  type="link"
                  size="small"
                  onClick={handleSelectAll}
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}>
                  全选
                </Button>
                <Button
                  type="link"
                  size="small"
                  onClick={handleClearAll}
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}>
                  清空
                </Button>
                <span style={{ fontSize: '12px', color: '#8c8c8c', whiteSpace: 'nowrap' }}>
                  {customConditions.filter(c => c.field).length}/{verticesList.length}
                </span>
              </div>
            </div>
            <div
              className="custom-conditions-container"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 350px))',
                gap: '16px',
                maxWidth: '100%',
              }}>
              {customConditions.filter(c => c.field).map((condition, index) => {
                // 查找对应的介质信息以获取描述
                const vertexInfo = verticesList.find(v => v.name === condition.field)
                return (
                  <div
                    key={condition.field}
                    style={{
                      padding: '6px 16px',
                      border: '1px solid #e8e8e8',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      position: 'relative',
                      minHeight: '80px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                      transition: 'all 0.3s ease',
                      borderLeft: '4px solid #1890ff',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)'
                      e.currentTarget.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)'
                      e.currentTarget.style.transform = 'translateY(0)'
                    }}>
                    <div
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: '#bfbfbf',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        transition: 'all 0.2s ease',
                        backgroundColor: '#f5f5f5',
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#ff4d4f'
                        e.target.style.color = '#fff'
                        e.target.style.transform = 'scale(1.1)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#f5f5f5'
                        e.target.style.color = '#bfbfbf'
                        e.target.style.transform = 'scale(1)'
                      }}
                      onClick={() => {
                        const newConditions = customConditions.filter((_, i) => i !== index)
                        setCustomConditions(newConditions.length > 0 ? newConditions : [{ field: '', operator: '', value: '' }])
                      }}>
                      ×
                    </div>
                    <div
                      style={{
                        marginBottom: '12px',
                        fontWeight: '600',
                        paddingRight: '32px',
                        fontSize: '14px',
                        color: '#262626',
                        lineHeight: '1.4',
                      }}>
                      {condition.field}
                      {vertexInfo?.desc && (
                        <div style={{ 
                          fontSize: '12px', 
                          fontWeight: '400', 
                          color: '#8c8c8c',
                          marginTop: '4px'
                        }}>
                          {vertexInfo.desc}
                        </div>
                      )}
                    </div>
                    <Space.Compact style={{ width: '100%' }}>
                      <Select
                        placeholder="操作符"
                        style={{
                          width: '35%',
                          borderRadius: '6px 0 0 6px',
                        }}
                        disabled
                        value={condition.operator}
                        onChange={(value) => handleConditionChange(index, 'operator', value)}
                        options={dataTypeOperatorsMap.string || []}
                        fieldNames={{ label: 'name', value: 'code' }}
                      />
                      <Input
                        placeholder="值"
                        style={{
                          width: '65%',
                          borderRadius: '0 6px 6px 0',
                        }}
                        allowClear
                        value={condition.value}
                        onChange={(e) => handleConditionChange(index, 'value', e.target.value)}
                      />
                    </Space.Compact>
                  </div>
                )
              })}
            </div>
          </div>
        )
      }
    },
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      hideInSearch: true,
      onCell: (record) => ({
        rowSpan: record._rowSpan,
      }),
    },
    {
      title: '团ID',
      dataIndex: 'clusterId',
      hideInSearch: true,
      onCell: (record) => ({
        rowSpan: record._rowSpan,
      }),
    },
    {
      title: '组',
      dataIndex: 'groupId',
      hideInSearch: true,
      onCell: (record) => ({
        rowSpan: record._groupRowSpan,
      }),
    },
    {
      title: '介质名称',
      dataIndex: 'vertexName',
      hideInSearch: true,
      render: (_, record) => {
        return (
          <Space>
            {record.vertexName}
            {record.isRootVertex && <Tag color="blue">顶点</Tag>}
          </Space>
        )
      },
    },
    {
      title: '介质值',
      dataIndex: 'vertexValue',
      hideInSearch: true,
    },
   
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
   
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updatedAt - b.updatedAt,
    },
    {
      title: '操作',
      key: 'option',
      width: 250,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      onCell: (record) => ({
        rowSpan: record._rowSpan,
      }),
      render: (_, record) => {
        // 只在组内第一行显示操作按钮
        if (!record._isFirstInGroup) {
          return null
        }
        
        let arr = []
        if (isCanOption(roles, ['M00000135'])) {
          arr.push(
            <a
              key="view"
              href={`/graph-config-service/query/detail?configId=${record.configId}&clusterId=${record.clusterId}&region=${record.region}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          )
        }
      
        return arr
      },
    },
  ]



  /**
   * 删除功能预留
   */
  // const onDelete = () => {
  //   Modal.confirm({
  //     title: '确认删除吗？',
  //     icon: <ExclamationCircleOutlined />,
  //     content: '',
  //     okText: '确认',
  //     cancelText: '取消',
  //     onOk: async (close) => {
  //       let res = await deleteConfigById(selectedRowKeys)
  //       if (res.code === '0') {
  //         message.success(res.message || '删除成功')
  //         actionRef.current.reload()
  //         setSelectedRowKeys([])
  //       } else if (res.code == 1) {
  //         message.warning(res?.message)
  //         actionRef.current.reload()
  //         setSelectedRowKeys([])
  //       } else {
  //         close()
  //       }
  //     },
  //   })
  // }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])



  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="graphServiceNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          // 校验图配置服务编号必填
          if (!params.configId) {
            message.error('请选择图配置服务编号')
            return {
              data: [],
              success: false,
              total: 0,
            }
          }

          // 校验团ID和介质值至少填写一个
          const hasClusterId = params.clusterId && params.clusterId.trim()
          const hasVertexValue = customConditions.some(c => c.field && c.value && c.value.trim())
          
          if (!hasClusterId && !hasVertexValue) {
            message.error('团ID和介质值至少需要填写一个')
            return {
              data: [],
              success: false,
              total: 0,
            }
          }

          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          
          // 将 customConditions 转换为 vertexDetails  格式
          const vertexDetails  = {}
          customConditions
            .filter(c => c.field)
            .forEach(condition => {
              vertexDetails [condition.field] = condition.value ?? ''
            })
          
          const relParams = {
            ...params,
            configId: params.configId,
            vertexDetails : Object.keys(vertexDetails ).length > 0 ? vertexDetails  : undefined,
            page: {
              pageSize: params.pageSize || 20,
              pageNo: params.current ? params.current  : 1,
            },
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.pageSize
          delete relParams.current
          delete relParams.customCondition
          
          try {
            const { body, code, message: msg } = await queryData(relParams)
            
            // 如果接口返回失败，展示错误信息
            if (code !== '0' && code !== 0) {
              message.error(msg || '查询失败')
              return {
                data: [],
                success: false,
                total: 0,
              }
            }

            // 对数据按团ID进行分组处理
            const rows = body?.rows || []
            const groupedByCluster = {}

            // 按团ID分组
            rows.forEach(item => {
              const clusterId = item.clusterId
              if (!groupedByCluster[clusterId]) {
                groupedByCluster[clusterId] = []
              }
              groupedByCluster[clusterId].push(item)
            })

            // 将分组数据转换为表格数据,添加rowSpan标记
            const tableData = []
            Object.keys(groupedByCluster).forEach(clusterId => {
              const clusterItems = groupedByCluster[clusterId]

              // 按groupId子分组
              const groupedByGroup = {}
              clusterItems.forEach(item => {
                const groupId = item.groupId
                if (!groupedByGroup[groupId]) {
                  groupedByGroup[groupId] = []
                }
                groupedByGroup[groupId].push(item)
              })

              // 对每个groupId内的数据排序：根顶点优先
              Object.keys(groupedByGroup).forEach(groupId => {
                groupedByGroup[groupId].sort((a, b) => {
                  if (a.isRootVertex === b.isRootVertex) return 0
                  return a.isRootVertex ? -1 : 1
                })
              })

              const clusterRowCount = clusterItems.length
              let isFirstInCluster = true
              let rowIndexInCluster = 0

              Object.keys(groupedByGroup).forEach(groupId => {
                const groupItems = groupedByGroup[groupId]
                groupItems.forEach((item, indexInGroup) => {
                  tableData.push({
                    ...item,
                    _rowSpan: isFirstInCluster ? clusterRowCount : 0,
                    _groupRowSpan: indexInGroup === 0 ? groupItems.length : 0,
                    _isFirstInGroup: isFirstInCluster,
                    graphServiceNo: `${item.clusterId}_${item.groupId}_${item.vertexName}_${rowIndexInCluster}`,
                  })
                  isFirstInCluster = false
                  rowIndexInCluster++
                })
              })
            })

            return {
              data: tableData,
              success: true,
              total: body?.totalResults || 0,
            }
          } catch (error) {
            // 捕获异常并展示错误信息
            const errorMsg = error?.message || error?.msg || '查询失败，请稍后重试'
            message.error(errorMsg)
            return {
              data: [],
              success: false,
              total: 0,
            }
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '150',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['M00000135'])) {
              arr.push(
                <Button
                  key="manual-entry"
                  type="primary"
                  onClick={() => {
                    window.open(`/graph-config-service/query/manual-entry`)
                  }}>
                  人工录入
                </Button>,
                 <Button
                 icon={<PlusOutlined />}
                 key="batch-entry"
                 type="primary"
                 onClick={() => {
                   setImportVisible(true)
                 }}>
                 批量录入
               </Button>
              )
            }
            return (
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-start', flexWrap: 'nowrap', alignItems: 'center', marginLeft: '-80px' }}>
                {arr}
              </div>
            )
          },
        }}
        manualRequest={true}
        tableAlertRender={false}
       
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
    
      <Modal
        title="批量录入图配置数据"
        open={importVisible}
        footer={null}
        onCancel={() => {
          setImportVisible(false)
        }}>
        <Form
          name="graph-data-import"
          form={importForm}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 14 }}
          initialValues={{
            type: 'upload',
            region: 'SHA',
          }}>
          <Form.Item
            label="图配置服务编号"
            name="configId"
            rules={[{ required: true, message: '请选择' }]}>
            <Select
              placeholder="请选择"
              showSearch
              allowClear
              onChange={handleBatchConfigChange}
              optionFilterProp="label"
              options={configOptions.map((item) => ({
                label: item,
                value: item,
              }))}
            />
          </Form.Item>
          
          <Form.Item
            label="数据源"
            name="region"
            rules={[{ required: true, message: '请选择数据源' }]}>
            <Radio.Group
              options={[
                { label: 'SHA', value: 'SHA' },
                { label: 'SGP', value: 'SGP' },
              ]}
            />
          </Form.Item>
          <Form.Item label="批量录入模板" name="template">
            <Space>
              <Button type="link" onClick={handleDownloadTemplate}>
                下载模板
              </Button>
              <Tooltip title="请选择图配置服务编号后下载模板">
                <QuestionCircleOutlined style={{ color: '#1890ff', cursor: 'help' }} />
              </Tooltip>
            </Space>
          </Form.Item>
          <Form.Item
            label="文件录入"
            extra="">
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />} type="primary">
                选择文件
              </Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
