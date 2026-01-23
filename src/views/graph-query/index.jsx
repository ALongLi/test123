import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { deleteConfigById, enableConfig, getList, getVertices } from '@/services/graph-config'
import { queryData, queryRootNodes, markSample, importData, importExcel, importBatch, deleteData, queryLeafCount, queryLeafCountByType, queryLabelData, getOperatorsGroupByDataType, exportTemplate } from '@/services/graph-data'
import { batchAddRelease } from '@/services/feature-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'
import { Button, Form, Input, Select, Space, message, Modal, Upload } from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState, useEffect } from 'react'
import Apply from '../FeatureManage/Feature/Modal/Apply'
import { field } from '@antv/g2/lib/mark/utils'
import { field_types } from '@/components/Condition/service'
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
        const res = await getList({ pageNo: 1, pageSize: 5000 })
        const rows = res?.body?.rows || []
        setConfigOptions(rows)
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
      if (res.code === '0' && res.body && typeof res.body === 'object' && !Array.isArray(res.body)) {
        const list = Object.entries(res.body)
          .map(([name, type]) => ({ name, type }))
          .filter((item) => item.type !== 'GROUP')
        setVerticesList(list)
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
      message.error('请选择图配置服务编号')
      return
    }
    exportTemplate({ configId: batchConfigId })
  }

  const uploadProps = {
    name: 'excel',
    action: getFetchUrl('graphAdmin/data/import/excel'),
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },
    beforeUpload: async (file) => {
      if (!batchConfigId) {
        message.error('图配置服务编号不可为空')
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
        const { code, message: msg } = info.file.response || {}
        if (code === '0' || code === 0) {
          message.success(msg || '导入成功')
          setImportVisible(false)
          setBatchConfigId('')
          importForm.resetFields()
          actionRef.current?.reload()
        } else {
          Modal.warning({
            title: '导入失败',
            content: <div>{msg || '导入失败'}</div>,
          })
        }
      } else if (info.file.status === 'error') {
        message.error('文件上传失败')
      }
    },
    showUploadList: false,
    data: { configId: batchConfigId },
  }

  const initColumns = [
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      width: 200,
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
              label: item.configName ? `${item.configId}(${item.configName})` : item.configId,
              value: item.configId,
            }))}
          />
        )
      }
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
                  options={verticesList.map((vertex, idx) => ({
                    label: vertex.type ? `${vertex.name}(${vertex.type})` : vertex.name,
                    value: vertex.name,
                    key: `${vertex.name}-${idx}`
                  }))}
                  showSearch
                  allowClear
                  mode="multiple"
                  maxTagCount="responsive"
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
              {customConditions.filter(c => c.field).map((condition, index) => (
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
                  </div>
                  <Space.Compact style={{ width: '100%' }}>
                    <Select
                      placeholder="操作符"
                      style={{
                        width: '35%',
                        borderRadius: '6px 0 0 6px',
                      }}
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
              ))}
            </div>
          </div>
        )
      }
    },
    {
      title: '图配置ID',
      dataIndex: 'configId',
      hideInSearch: true,
    },
    {
      title: '团ID',
      dataIndex: 'clusterId',
      hideInSearch: true,
    },
    
    {
      title: '介质名称',
      dataIndex: 'leafName',
      hideInSearch: true,
    },
    {
      title: '介质值',
      dataIndex: 'leafValue',
      hideInSearch: true,
    },
    {
      title: '创建人',
      dataIndex: 'createdByUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'createdByUserName',
      hideInSearch: true,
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
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_graph_config:view', 'B00000101'])) {
          arr.push(
            <a
              key="view"
              href={`/graph-config-service/query/detail?configId=${record.configId}&clusterId=${record.clusterId}&leafName=${record.leafName}&leafValue=${record.leafValue}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_graph_config:edit', 'B00000102'])) {
          arr.push(
            <LinkButton
              key="edit"
              onClick={() => {
                window.open(
                  `/graph-config-service/definition/details?type=edit&graphServiceNo=${record.graphServiceNo}`
                )
              }}>
              编辑
            </LinkButton>,
            <LinkButton
              key="copy"
              onClick={() => {
                window.open(
                  `/graph-config-service/definition/details?type=copy&graphServiceNo=${record.graphServiceNo}`
                )
              }}>
              复制
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['B00000074'])) {
          arr.push(
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'GRAPH_CONFIG'}
              reload={reload}
              ruleNo={record?.graphServiceNo}
            />
          )
        }
        return arr
      },
    },
  ]



  /**
   * 删除
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteConfigById(selectedRowKeys)
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
    })
  }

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
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          
          // 将 customConditions 转换为 leafDetails 格式
          const leafDetails = {}
          customConditions
            .filter(c => c.field && c.value !== undefined && c.value !== '')
            .forEach(condition => {
              leafDetails[condition.field] = condition.value
            })
          
          const relParams = {
            ...params,
            configId: params.configId,
            leafDetails: Object.keys(leafDetails).length > 0 ? leafDetails : undefined,
            pageNo: params.current,
            pageSize: params.pageSize,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          delete relParams.customCondition
          const { body } = await queryData(relParams)

          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '150',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['nse_graph_config:edit', 'B00000102'])) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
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
            return arr
          },
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
         
          if (isCanOption(roles, ['nse_graph_config:delete', 'B00000103'])) {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
         
          return arr
        }}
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
                label: item.configName ? `${item.configId}(${item.configName})` : item.configId,
                value: item.configId,
              }))}
            />
          </Form.Item>
          <Form.Item label="批量录入模板" name="template">
            <Button type="link" onClick={handleDownloadTemplate}>
              下载
            </Button>
          </Form.Item>
          <Form.Item
            name="upload"
            label="文件录入"
            valuePropName="fileList"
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
