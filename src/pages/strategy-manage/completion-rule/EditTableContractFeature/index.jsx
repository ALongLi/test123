/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2025-04-30 10:15:35
 * @LastEditors: binbinyu
 * @Description: 契约-入参信息
 */
import { deepClone } from '@/utils'
import { ExclamationCircleOutlined, UploadOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
import { Button, Card, Form, message, Modal, Space, Upload } from 'antd'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { connect } from 'react-redux'

// import { useSetState } from 'ahooks'
import { fuzzyProperties } from '@/services/distributionPolicy/index'
import importExcel from '@/utils/importExcel'
import ProForm, { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import { getCategoryName } from '@/services/rule-completion'
import { debounce } from 'lodash-es'
// import './index.ctc.css'
import './index.scss'
const layout = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 18,
  },
}
const sortData = (data) => {
  const sortedData = [...data].sort((a, b) => {
    // 处理空分类情况
    const aHasCategory = Boolean(a?.categoryName?.trim())
    const bHasCategory = Boolean(b?.categoryName?.trim())

    // 第一优先级：无分类的排在最前
    if (!aHasCategory && bHasCategory) return -1
    if (aHasCategory && !bHasCategory) return 1
    if (!aHasCategory && !bHasCategory) {
      // 当两者都无分类时进入第二优先级比较
      const typeOrder = { feature: 1, attribute: 2 }
      return (typeOrder[a?.type] || 3) - (typeOrder[b?.type] || 3)
    }

    // 第二优先级：有分类的按名称排序
    const categoryCompare = a.categoryName.localeCompare(b.categoryName)
    if (categoryCompare !== 0) return categoryCompare

    // 第三优先级：类型排序（feature在前）
    const typeOrder = { feature: 1, attribute: 2 }
    return (typeOrder[a.type] || 3) - (typeOrder[b.type] || 3)
  })
  return [...sortedData]
}

const getFeatureAsync = (list) => {
  let newList = list?.map((items, i) => {
    if (window.tenantAndDomain?.rsk_tenant_id === 'finance' && items.type === 'attribute') {
      return {
        ...items,
        categoryName: items.multiLevelCategoryName, // 采用多级分类名称
        id: (Date.now() + i).toString(),
      }
    }
    // 其他情况直接返回，并添加id
    return {
      ...items,
      id: (Date.now() + i).toString(),
    }
  })
  return newList || []
}

const normFile = (e) => {
  console.log('Upload event:', e)
  if (Array.isArray(e)) {
    return e
  }
  return e && e.fileList
}
const EditTable = (props) => {
  const { title, featureInfos, type, tableRef } = props
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const [form] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState([])
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  })
  const [dataSource, setDataSource] = useState(() => {
    const data = sortData(getFeatureAsync(featureInfos))
    return data.map((item) => ({ ...item, isShow: true }))
  })

  const [allDataSource, setAllDataSource] = useState(() => {
    const data = sortData(getFeatureAsync(featureInfos))
    return data.map((item) => ({ ...item, isShow: true }))
  })

  // 使用 ref 保存最新的 dataSource，解决 setState 异步导致的闭包问题
  const dataSourceRef = useRef(dataSource)

  // 每次 dataSource 更新时，同步更新 ref
  useEffect(() => {
    dataSourceRef.current = dataSource
  }, [dataSource])

  // 分类列渲染合并逻辑
  const categoryColumnRender = (value, record, recordIndex) => {
    // 只处理 isShow 为 true 的数据
    const visibleData = dataSource.filter((item) => item.isShow)
    const pageStart = (pagination.current - 1) * pagination.pageSize
    const pageData = visibleData.slice(pageStart, pageStart + pagination.pageSize)
    const isEditing = editableKeys.includes(record.id)

    if (isEditing) {
      return { children: value, props: { rowSpan: 1 } }
    }

    let rowSpan = 1
    for (let i = recordIndex + 1; i < pageData.length; i++) {
      if (pageData[i]?.categoryName === value && !editableKeys.includes(pageData[i].id)) {
        rowSpan++
      } else {
        break
      }
    }

    // 修改后的判断条件
    const shouldShow =
      recordIndex === 0 ||
      pageData[recordIndex - 1]?.categoryName !== value ||
      editableKeys.includes(pageData[recordIndex - 1]?.id)

    return shouldShow
      ? { children: value, props: { rowSpan } }
      : { children: null, props: { rowSpan: 0 } }
  }

  const handlePaginationChange = (current, pageSize) => {
    setPagination({
      current,
      pageSize,
      total: dataSource?.filter((item) => item.isShow).length || 0,
    })
  }

  const uploadProps = {
    name: 'batchFile',
    action: {},
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },

    // headers: {
    //   'rsk-sso-token': getCookie(ssokey),
    //   'user-work-domain': workDomain,
    // },
    beforeUpload: async (file) => {
      let pattern = /^.*\.(?:xls|xlsx)$/i
      let fileType = pattern.test(file.name)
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
      const excelData = await importExcel(file)
      props.onChange(excelData)
      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    maxCount: 1,
    onChange(info) {
      //
    },
    // showUploadList: false,
    // data: params,
  }
  useEffect(() => {
    const newData = getFeatureAsync(featureInfos)
    const sortedData = sortData(newData)
    const dataWithShow = sortedData.map((item) => ({ ...item, isShow: true }))
    dataSourceRef.current = dataWithShow
    setDataSource(dataWithShow)
    setAllDataSource(dataWithShow)
  }, [featureInfos])

  const columns2 = [
    {
      title: '特征/属性名称',
      dataIndex: 'searchName',
      hideInTable: true,
      hideInSearch: false,
      fieldProps: () => ({
        allowClear: true,
      }),
    },
    {
      title: '类型',
      dataIndex: 'searchType',
      valueType: 'select',
      hideInSearch: false,
      valueEnum: {
        all: { text: '全部' },
        feature: { text: '特征' },
        attribute: { text: '属性' },
      },
      hideInTable: true,
      fieldProps: () => ({
        placeholder: '默认全部',
        defaultValue: 'all', // 设置默认值为 '全部'
      }),
    },
    {
      title: '分类',
      dataIndex: 'categoryName',
      width: 150,
      hideInSearch: true,
      render: categoryColumnRender,
      fieldProps: { disabled: true },
    },
    {
      title: '特征/属性',
      dataIndex: 'ruleNo',
      width: 150,
      valueType: 'select',
      hideInSearch: true,
      render: (val, row) => {
        // const type = row.type != undefined ? `(${row.featureDataType})` : ''
        const type = row.type || ''
        let linkUrl = `/feature-manage/feature/detailsView?ruleNo=${row.ruleNo}`
        if (type == 'attribute') {
          linkUrl = `/cp-manager/attribute?ruleNo=${row.ruleNo}`
        }
        // const name = row.featureName != undefined ? `(${row.featureName})` : ''

        return <a href={linkUrl} target="_blank" rel="noreferrer">{`${row.ruleNo || ''}`}</a>
      },
      fieldProps: (form, { rowKey, rowIndex, entry }) => {
        return {
          showSearch: true,
          allowClear: false,
          // options: [],
          options: dataSource[rowIndex]?.['options'] || [],
          //options:featureObj.list,
          onSearch: (value) => {
            // const { type } = entry
            // if (!type) return message.error('请先选择类型')
            const run = debounce(async () => {
              const result = await fuzzyProperties({
                text: value,
              })
              if (result.code == '0') {
                const { attributes = [], features = [], featureCategory = [] } = result.body
                const attributeCategory =
                  window.tenantAndDomain?.rsk_tenant_id === 'finance'
                    ? result.body.multiLevelAttributeCategory || []
                    : result.body.attributeCategory || []
                const attributeCategoryMap = new Map()
                attributeCategory.forEach((cat) => {
                  const [key] = Object.keys(cat)
                  attributeCategoryMap.set(key, cat[key])
                })
                const featureCategoryMap = new Map()
                featureCategory.forEach((cat) => {
                  const [key] = Object.keys(cat)
                  featureCategoryMap.set(key, cat[key])
                })
                const attributeOptions = attributes.map((item) => {
                  const attributeKey = Object.keys(item)[0]
                  return {
                    label: `${Object.keys(item)?.[0]}-${Object.values(item)?.[0]}`,
                    value: Object.keys(item)?.[0],
                    type: 'attribute',
                    featureDataType: item.dataType,
                    categoryName: attributeCategoryMap.get(attributeKey) || '',
                  }
                })
                const featureOptions = features.map((item) => {
                  const featureKey = Object.keys(item)[0]
                  return {
                    label: `${Object.keys(item)?.[0]}-${Object.values(item)?.[0]}`,
                    value: Object.keys(item)?.[0],
                    type: 'feature',
                    featureDataType: item.dataType,
                    categoryName: featureCategoryMap.get(featureKey) || '',
                  }
                })
                const options = [...attributeOptions, ...featureOptions]
                const newData = deepClone(dataSourceRef.current)
                newData[rowIndex]['options'] = options
                newData.forEach((item) => {
                  if (item.id === entry.id) {
                    item.options = options
                    // 确保保留 isShow 字段
                    item.isShow = item.isShow ?? true
                  }
                })
                // 同步更新 ref
                dataSourceRef.current = newData
                setDataSource(newData)
                setAllDataSource(newData)
              }
            }, 1000)
            run(value)
          },
          onChange: (value, option) => {
            const newData = deepClone(dataSourceRef.current)
            let type = ''
            let categoryName = ''
            newData.forEach((item) => {
              if (item.id === entry.id) {
                item.ruleNo = option.value
                item.categoryName = option.categoryName
                item.type = option.type
                item.isShow = item.isShow ?? true
                type = option.type
                categoryName = option.categoryName
              }
            })
            // 立即更新 ref，确保后续的 onValuesChange 能拿到最新值
            dataSourceRef.current = newData
            // 更新表单的 disabled 字段
            form?.setFieldsValue({
              [rowKey || '']: {
                type: type,
                categoryName: categoryName,
              },
            })
            setDataSource(newData)
            setAllDataSource(newData)
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      hideInSearch: true,
      valueEnum: {
        feature: { text: '特征' },
        attribute: { text: '属性' },
      },
      fieldProps: {
        disabled: true,
      },
      width: 100,
    },
  ]
  // const debounce = (func, wait, param) => {
  //   return function () {
  //     if (timeid) {
  //       clearTimeout(timeid)
  //     }
  //     timeid = setTimeout(function () {
  //       func(param)
  //     }, wait)
  //   }
  // }

  if (type != 'look') {
    columns2.push({
      title: '操作',
      width: 80,
      valueType: 'option',
      render: (text, record, _, action) => {
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
        ]
      },
    })
  }
  const onAdd = () => {
    const id = `0${Date.now()}`
    actionRef.current?.addEditRecord?.(
      {
        id,
        isShow: true,
      },
      { newRecordType: 'dataSource', position: 'top' }
    )
    setPagination((prev) => ({
      ...prev,
      current: 1, // 跳转到第一页
    }))
  }
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let data = deepClone(dataSourceRef.current)
        selectedRowKeys.forEach((rowKey) => {
          const feat = data?.filter((item) => item.id !== rowKey)
          data = feat
        })
        dataSourceRef.current = data
        setDataSource(data)
        setAllDataSource(data)
        setSelectedRowKeys([])
      },
    })
  }
  const transformData = (list) => {
    return list.reduce(
      (result, item) => {
        if (item.type === 'attribute') {
          result.attributes.push(item.ruleNo)
        } else if (item.type === 'feature') {
          result.features.push(item.ruleNo)
        }
        return result
      },
      { attributes: [], features: [] }
    )
  }

  const handleOk = async (values) => {
    const { type, excelData = [] } = values
    // let importVal = inputRef.current.resizableTextArea.textArea.value.split('\n')

    //let importVal = importFeatVal.split('\n')
    if (type == '1') {
      // 导入
      const data = deepClone(dataSourceRef.current)
      const record = excelData.map((item, index) => {
        return { id: item.decisionTable$Id, type: item['类型'], ruleNo: item['名称'], isShow: true }
      })
      const transformedData = transformData(record)
      const res = await getCategoryName(transformedData)
      const featureCategoryMap = res.body.featureCategoryMap || {}
      const attributeCategoryMap =
        window.tenantAndDomain?.rsk_tenant_id === 'finance'
          ? res.body.attributeMultiCategoryMap || []
          : res.body.attributeCategoryMap || []
      record.forEach((item) => {
        if (item.type === 'feature' && featureCategoryMap[item.ruleNo]) {
          item.categoryName = featureCategoryMap[item.ruleNo]
        } else if (item.type === 'attribute' && attributeCategoryMap[item.ruleNo]) {
          item.categoryName = attributeCategoryMap[item.ruleNo]
        }
      })
      data.unshift(...record)
      dataSourceRef.current = data
      setDataSource(data)
      setAllDataSource(data)
    } else {
      //删除，选中的场景改为false
      const data = deepClone(dataSourceRef.current)

      const newData = data.filter((item) => {
        return (
          excelData.filter((item2) => item2['名称'] === item.ruleNo && item2['类型'] === item.type)
            .length == 0
        )
      })

      dataSourceRef.current = newData
      setDataSource(newData)
      setAllDataSource(newData)
    }
  }

  const onCancel = () => {
    formRef.current.resetFields()
  }
  useImperativeHandle(tableRef, () => ({
    getData: async () => {
      // let features = {}
      const res = await tableForm.validateFields()
      const result = checkFeature()
      if (result.code == '-1') {
        Modal.error({
          title: '特征名不可为空',
          content: <div className="whitespace-break-spaces">{result.errTitle.join('\n\r')}</div>,
        })
        return result
      }

      // 返回时移除isShow标记位，只返回原始数据
      return dataSource.map(({ isShow, ...item }) => item)
    },
    setData: (newData) => {
      const sortedData = sortData(getFeatureAsync(newData))
      const dataWithShow = sortedData.map((item) => ({ ...item, isShow: true }))
      dataSourceRef.current = dataWithShow
      setDataSource(dataWithShow)
      setAllDataSource(dataWithShow)
    },
  }))
  const checkFeature = () => {
    let errTitle = []
    for (let i = 0; i < dataSource; i++) {
      if (!dataSource[i].featureCode) {
        errTitle.push(`特征名有空值`)
        break
      }
    }
    if (errTitle.length > 0) {
      return {
        code: '-1',
        errTitle,
      }
    }
    return {
      code: '0',
    }
  }

  function filterDataSource(dataSource, searchParams) {
    // 处理 searchType 为 'all' 的特殊情况
    const effectiveSearchType = searchParams.searchType === 'all' ? '' : searchParams.searchType

    return dataSource.map((item) => {
      // 当两个条件都为空时（包括 searchType 为 all 的情况），显示所有数据
      if (!searchParams.searchName?.trim() && !effectiveSearchType) {
        return { ...item, isShow: true }
      }

      // 构建匹配条件（支持模糊匹配）
      const matchesSearchName =
        !searchParams.searchName?.trim() || item.ruleNo?.includes(searchParams.searchName.trim())

      const matchesSearchType = !effectiveSearchType || item.type === effectiveSearchType

      // 设置 isShow 标记位
      const isShow = matchesSearchName && matchesSearchType
      return { ...item, isShow }
    })
  }
  return (
    <div className="editTableInput">
      <Card title={title}>
        {type != 'look' && (
          <div className="mb10 flex justify-between pl20 pr20">
            <Space>
              <Button type="primary" target="_blank" onClick={onAdd}>
                添加
              </Button>
              <ModalForm
                title={'特征批量操作?'}
                formRef={formRef}
                width="700px"
                trigger={<Button type="primary">批量操作</Button>}
                onFinish={async (val) => {
                  const excelData = await importExcel(val.upload[0].originFileObj)
                  val.excelData = excelData
                  await handleOk(val)
                  return true
                }}
                modalProps={{
                  onCancel: onCancel,
                }}
                {...layout}
                layout="horizontal"
                labelAlign="right">
                <ProFormSelect
                  name="type"
                  initialValue="1"
                  valueEnum={{
                    1: '导入',
                    0: '删除',
                  }}
                  allowClear={false}
                  label="操作类型"
                  rules={[{ required: true, message: '不能为空' }]}
                />
                <ProForm.Item label="批量录入模板" name="template">
                  <Button type="link">
                    <a
                      href="/static/补齐规则导入模板.xlsx"
                      target="_blank"
                      // eslint-disable-next-line react/no-unknown-property
                      download={'补齐规则导入模板' + '.xlsx'}>
                      下载
                    </a>
                  </Button>
                </ProForm.Item>

                <ProForm.Item
                  name="upload"
                  label="文件录入"
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                  extra="">
                  <Upload {...uploadProps}>
                    <Button icon={<UploadOutlined />} type="primary">
                      选择文件
                    </Button>
                  </Upload>
                </ProForm.Item>
              </ModalForm>

              {/* <Button
                className="ml10"
                type="primary"
                target="_blank"
                onClick={() => setModalOpen(true)}>
                批量操作
              </Button> */}
              <Button type="primary" target="_blank" onClick={onDelete}>
                批量删除
              </Button>
            </Space>
          </div>
        )}
        {
          <EditableProTable
            className="pl20 pr20"
            rowSelection={
              type != 'look'
                ? {
                    selectedRowKeys,
                    onChange: (selectedRowKeys) => {
                      setSelectedRowKeys(selectedRowKeys)
                    },
                  }
                : false
            }
            form={form}
            // scroll={{
            //   x: 600 + Object.keys(scenesListEnum)?.length * 100,
            // }}
            // name="editable-table"
            bordered
            actionRef={actionRef}
            // editableFormRef={formRef}
            value={dataSource?.filter((item) => item.isShow) || []}
            search={{
              defaultCollapsed: false,
              labelWidth: '100',
              initialValues: {
                searchType: 'all', //设置类型默认值
              },
              optionRender: ({ search, reset }, { form }) => [
                <Button
                  type="primary"
                  key="search"
                  onClick={() => {
                    const searchParams = form.getFieldsValue()
                    const filteredData = filterDataSource(dataSourceRef.current, searchParams)
                    dataSourceRef.current = filteredData
                    setDataSource(filteredData)
                  }}>
                  查询
                </Button>,
                <Button
                  key="reset"
                  onClick={() => {
                    form.resetFields()
                    const resetData = dataSourceRef.current.map((item) => ({
                      ...item,
                      isShow: true,
                    }))
                    dataSourceRef.current = resetData
                    setDataSource(resetData)
                  }}>
                  重置
                </Button>,
              ],
            }}
            rowKey="id"
            headerTitle=""
            recordCreatorProps={false}
            columns={columns2}
            toolBarRender={() => []}
            editable={{
              type: 'multiple',
              editableKeys,
              form: tableForm,
              onChange: setEditableRowKeys,
              //实时保存
              onValuesChange: (record, recordList) => {
                // 使用 ref 获取最新的数据源，避免闭包陷阱
                const currentDataSource = dataSourceRef.current
                // 将 recordList 转换为 Map 方便查找
                const recordMap = new Map(recordList.map((item) => [item.id, item]))

                // 遍历完整的数据源，只更新在 recordList 中存在的项
                const data = currentDataSource
                  .map((item) => {
                    const updatedRecord = recordMap.get(item.id)
                    if (updatedRecord) {
                      // 如果这条数据在 recordList 中，更新它
                      return {
                        ...item,
                        ...updatedRecord,
                        // 确保这些字段不会被覆盖为 undefined
                        categoryName: updatedRecord.categoryName ?? item.categoryName,
                        type: updatedRecord.type ?? item.type,
                        options: updatedRecord.options ?? item.options,
                        isShow: item.isShow ?? true,
                      }
                    }
                    // 如果不在 recordList 中，需要判断：
                    // 1. 如果 isShow 为 false，说明是被过滤隐藏的，应该保留
                    // 2. 如果 isShow 为 true，说明原本可见但被删除了，应该删除
                    if (item.isShow === false) {
                      return item // 保留隐藏的数据
                    }
                    return null // 标记为删除
                  })
                  .filter((item) => item !== null) // 过滤掉被删除的项

                // 检查是否有新增的数据（在 recordList 中但不在 currentDataSource 中）
                recordList.forEach((recordItem) => {
                  if (!currentDataSource.find((d) => d.id === recordItem.id)) {
                    data.unshift({ ...recordItem, isShow: true })
                  }
                })

                // 同步更新 ref
                dataSourceRef.current = data
                // 更新 state
                setDataSource(data)
                setAllDataSource(data)
              },
              actionRender: (row, config, defaultDom) => {
                return [defaultDom.delete || defaultDom.cancel]
              },
            }}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: dataSource?.filter((item) => item.isShow).length || 0,
              onChange: handlePaginationChange,
              onShowSizeChange: handlePaginationChange,
              showSizeChanger: true,
              pageSizeOptions: ['20', '50', '100', '200', '500', '1000'],
            }}
          />
        }
      </Card>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, contractDataType },
    userInfo: { currentDomain },
  } = state.common
  return { attributeDataTypeSelect, contractDataType, currentDomain }
}
export default connect(mapStateToProps)(EditTable)
