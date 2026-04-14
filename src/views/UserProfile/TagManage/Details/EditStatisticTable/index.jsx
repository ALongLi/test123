
import React, { useState, useEffect, useMemo } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Select, InputNumber, Space } from 'antd'

const timeUnitOptions = {
  hour: { text: '小时' },
  day: { text: '天' }
}

const EditStatisticTable = ({ dimensionOptions, selectedDataSource, type, status, statisticsData, setStatisticsData }) => {
  const [editableKeys, setEditableRowKeys] = useState([])
  const isOnlineEdit = type === 'edit' && status === 'online'

  // 确保表格始终处于编辑状态
  useEffect(() => {
    if (statisticsData && statisticsData.length > 0 && type !== 'view') {
      setEditableRowKeys([statisticsData[0].id])
    }
  }, [statisticsData])

  // 动态生成列配置，根据统计窗口类型调整时间单位枚举
  const columns = useMemo(() => {
    const baseColumns = [
      {
        title: '统计客体',
        dataIndex: 'field',
        formItemProps: () => {
          return {
            rules: [{ required: 'true', message: '此项为必填项' }],
          }
        },
        renderFormItem: (dom, { defaultRender, type: formType }) => {
          if (formType === 'form') {
            return (
              <Select
                placeholder={selectedDataSource ? "请选择统计客体" : "请先选择数据源"}
                showSearch
                noStyle
                options={dimensionOptions}
                disabled={isOnlineEdit || !selectedDataSource || dimensionOptions.length === 0}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                rules={[{ required: true }]}
                allowClear
              />
            )
          }
          return defaultRender(dom)
        },
      },
      {
        title: '统计窗口',
        dataIndex: 'windowSize',
        formItemProps: () => {
          return {
            rules: [{ required: true, message: '此项为必填项' }],
          }
        },
      },
      {
        title: '统计窗口-时间单位',
        dataIndex: 'windowUnit',
        valueType: 'select',
        valueEnum: timeUnitOptions,
        formItemProps: () => {
          return {
            rules: [{ required: true, message: '此项为必填项' }],
          }
        },
      },
      {
        title: '统计方式',
        dataIndex: 'aggrate',
        valueType: 'select',
        render: (text, record) => {
          // 非编辑状态下的显示逻辑
          const currentValue = record?.aggrate
          const currentN = record?.maxDataCnt

          if (currentValue === 'last_n' && currentN) {
            return <span>最后{currentN}个</span>
          } else if (currentValue) {
            // 显示其他统计方式的中文名称
            const labelMap = {
              max: '最大值',
              min: '最小值',
              cnt: '次数',
              dist_cnt: '去重次数',
              list: '清单',
              sum: '求和',
            }
            return <span>{labelMap[currentValue] || currentValue}</span>
          }
          return text
        },
        formItemProps: () => {
          return {
            rules: [{ required: true, message: '此项为必填项' }],
          }
        },
        renderFormItem: (dom, { defaultRender, type: formType, record }) => {
          if (formType === 'form') {
            const existingRecord = statisticsData.find(item => item.id === record.id)
            const currentValue = existingRecord?.aggrate
            const currentN = existingRecord?.maxDataCnt


            return (
              <Space.Compact style={{ display: 'flex', width: '100%' }}>
                <Select
                  placeholder="请选择统计方式"
                  allowClear
                  style={{ flex: 1 }}
                  value={currentValue}
                  disabled={isOnlineEdit}
                  onChange={(value) => {

                    // 直接更新statisticsData
                    const updatedData = statisticsData.map(item => {
                      if (item.id === record.id) {
                        const newItem = { ...item, aggrate: value }
                        if (value !== 'last_n') {
                          delete newItem.maxDataCnt
                        }
                        // 如果选择了次数或去重次数，清空去重标识
                        if (value === 'cnt' || value === 'dist_cnt') {
                          delete newItem.removeDuplicateFieldName
                        }
                        return newItem
                      }
                      return item
                    })

                    setStatisticsData(updatedData)
                  }}
                  options={[
                    { value: 'max', label: '最大值' },
                    { value: 'min', label: '最小值' },
                    { value: 'cnt', label: '次数' },
                    { value: 'dist_cnt', label: '去重次数' },
                    { value: 'list', label: '清单' },
                    { value: 'sum', label: '求和' },
                    { value: 'last_n', label: '最后n个' },
                  ]}
                />
                {currentValue === 'last_n' && (
                  <InputNumber
                    placeholder="请输入n值"
                    min={1}
                    max={1000}
                    style={{ width: 100 }}
                    disabled={isOnlineEdit}
                    value={currentN}
                    onChange={(value) => {
                      // 直接更新statisticsData
                      const updatedData = statisticsData.map(item => {
                        if (item.id === record.id) {
                          return { ...item, maxDataCnt: value }
                        }
                        return item
                      })
                      setStatisticsData(updatedData)
                    }}
                  />
                )}
              </Space.Compact>
            )
          }
          return defaultRender(dom)
        },
      },
      {
        title: '去重标识',
        dataIndex: 'removeDuplicateFieldName',
        render: (text, record) => {
          // 获取当前行的统计方式
          const currentAggrate = record?.aggrate
          // 如果统计方式是"次数"或"去重次数"，显示"-"
          if (currentAggrate === 'cnt' || currentAggrate === 'dist_cnt') {
            return <span style={{ color: '#999' }}>-</span>
          }
          return text || '-'
        },
        renderFormItem: (dom, { defaultRender, type: formType, record }) => {
          if (formType === 'form') {
            // 获取当前行的统计方式
            const existingRecord = statisticsData.find(item => item.id === record.id)
            const currentAggrate = existingRecord?.aggrate

            // 如果统计方式是"次数"或"去重次数"，只显示"-"，不显示输入框
            if (currentAggrate === 'cnt' || currentAggrate === 'dist_cnt') {
              return <span style={{ color: '#999', lineHeight: '32px' }}>-</span>
            }

            return (
              <Select
                placeholder={selectedDataSource ? "请选择去重标识" : "请先选择数据源"}
                showSearch
                options={dimensionOptions}
                disabled={!selectedDataSource || dimensionOptions.length === 0}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                allowClear
              />
            )
          }
          return defaultRender(dom)
        },
      },
    ]

    return baseColumns
  }, [dimensionOptions, selectedDataSource, statisticsData])

  return (
    <EditableProTable
      rowKey='id'
      columns={columns}
      value={statisticsData}
      onChange={setStatisticsData}
      recordCreatorProps={false} // 禁用新建按钮，只允许一行
      editable={{
        type: 'multiple',
        editableKeys,
        onChange: setEditableRowKeys,
        // 实时同步编辑中的数据
        onValuesChange: (record, recordList) => {
          console.log('onValuesChange', record, recordList);
          // 合并现有数据，保留自定义字段（aggrate和maxDataCnt）
          const mergedData = recordList.map(newRecord => {
            const existingRecord = statisticsData.find(item => item.id === newRecord.id)

            if (existingRecord) {
              // 始终保留现有的aggrate和maxDataCnt字段，不让onValuesChange覆盖它们
              return {
                ...newRecord,
                aggrate: existingRecord.aggrate,
                maxDataCnt: existingRecord.maxDataCnt
              }
            }
            return newRecord
          })
          setStatisticsData(mergedData);
        },
      }}
    />
  )
}

export default EditStatisticTable 