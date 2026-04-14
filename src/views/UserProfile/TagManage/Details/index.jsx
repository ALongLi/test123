import React, { useState, useRef, useEffect } from 'react'
import { Card, Space, Button, message } from 'antd'
import ProForm, {
  ProFormList,
  ProFormRadio,
  ProFormTextArea,
  ProFormText,
  ProFormSelect,
} from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import NewAndOr from '@/components/NewAndOr'
import { withNavigation } from '@/components/BasePage'
import { getDataSourceList, getDataSourceDetail } from '@/services/profile/data-source-manage'
import { saveTagConfig, getTagVersions } from '@/services/profile/tag-manage'
import { useSelector } from 'react-redux'
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import EditStatisticTable from './EditStatisticTable'
import AuthWrapper from '@/components/AuthWrapper'
import './index.scss'

const layout = {
  labelCol: {
    flex: '125px',
  },
  wrapperCol: {
    span: 14,
  },
}

function Index({ details, type, goto, status }) {
  console.log('type', type)
  console.log('status', status)
  const isOnlineEdit = type === 'edit' && status === 'online'
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  console.log('webSite', webSite)

  const formRef = useRef()
  const andOrRef = useRef()
  const [statisticsData, setStatisticsData] = useState([
    {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      field: undefined,
      windowSize: undefined,
      windowUnit: undefined,
      aggrate: undefined,
      removeDuplicateFieldName: undefined,
    },
  ]) //统计项数据--可编辑表格数据
  const [dataSourceOptions, setDataSourceOptions] = useState([]) // 数据源枚举
  const [versionList, setVersionList] = useState([]) // 版本列表
  const [dataSourceDimensionOptions, setDataSourceDimensionOptions] = useState([]) // 数据源维度配置选项
  const [selectedDataSource, setSelectedDataSource] = useState(null) // 当前选择的数据源

  useEffect(() => {
    // 获取数据源列表，转换成treeSelect所需枚举
    ; (async () => {
      const { code, data = [] } = await getDataSourceList(
        {
          enabled:true
        }
      )
      if (code === '0') {
        const newData = data?.map((item) => ({
          label: item.sourceName + '(' + item.desc + ')',
          value: item.sourceName,
        }))
        setDataSourceOptions(newData)
      }
    })()

    if (details && type !== 'add') {
      console.log('details', details)
      // 统计客体
      const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      setStatisticsData([
        {
          id,
          field: details?.field,
          windowSize: details?.windowSize,
          windowUnit: details?.windowUnit,
          aggrate: details?.aggrate,
          maxDataCnt: details?.maxDataCnt,
          removeDuplicateFieldName: details?.removeDuplicateFieldName,
        },
      ])

      if (type == 'copy') {
        details.tagName = `${details.tagName}_copy`
      }

      formRef.current.setFieldsValue({
        ...details,
        dimensions: details?.dimensions?.map((item) => ({
          dimension: item,
        })),
      })

      // 如果已有数据源，获取该数据源的维度配置
      if (details?.dataSource) {
        setSelectedDataSource(details.dataSource)
        fetchDataSourceDimensions(details.dataSource)
      }
    }
    if (details?.tagName) {
      // 获取Tag版本列表
      ;(async () => {
        const { code, data = [] } = await getTagVersions({ name: details?.tagName })
        if (code === '0') {
          setVersionList(data || [])
        }
      })()
    }
  }, [details])

  // 根据数据源获取维度配置
  const fetchDataSourceDimensions = async (dataSourceName) => {
    if (!dataSourceName) {
      setDataSourceDimensionOptions([])
      setSelectedDataSource(null)
      return
    }
    try {
      const { code, data } = await getDataSourceDetail({ name: dataSourceName })
      if (code === '0' && data?.fields) {
        // 从fields中提取所有维度名称，去重，并保留类型信息
        // dataType用于在NewAndOr组件中根据维度类型筛选对应的运算符
        const dimensionMap = new Map()
        data.fields.forEach((item) => {
          if (item.dimension && !dimensionMap.has(item.dimension)) {
            dimensionMap.set(item.dimension, {
              label: item.dimension,
              value: item.dimension,
              dataType: 'string',
            })
          }
        })
        const dimensionOptions = Array.from(dimensionMap.values())
        setDataSourceDimensionOptions(dimensionOptions)
        setSelectedDataSource(dataSourceName)
      } else {
        setDataSourceDimensionOptions([])
        setSelectedDataSource(null)
      }
    } catch (error) {
      console.error('获取数据源维度配置失败:', error)
      setDataSourceDimensionOptions([])
      setSelectedDataSource(null)
    }
  }

  const submit = async (values) => {
    // 获取andOr组件数据
    const andOrData = await andOrRef.current.getData()
    console.log('andOrData', andOrData)
    delete statisticsData[0].id
    const { code, message: msg } = await saveTagConfig({
      ...values,
      condition: andOrData.graphJSON,
      dimensions: values?.dimensions?.map((item) => item?.dimension) || [],
      ...statisticsData[0],
    })

    if (code === '0') {
      message.success(msg || '保存成功')
      goto('/profile/tag-manage')
    } else {
      message.error(msg || '保存失败')
    }
  }

  return (
    <>
      <ProForm
        formRef={formRef}
        {...layout}
        readonly={type === 'view' ? true : false}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          windowType: 'sliding',
          dimensions: type === 'add' ? [{}] : undefined,
        }}>
        <Card title="基础信息">
          <ProFormText
            name="tagName"
            label="Tag名称"
            disabled={type == 'edit' ? true : false}
            rules={[{ required: true }]}
          />
          <ProFormText name="desc" label="Tag描述" rules={[{ required: true }]} />
          <ProFormTextArea name="remark" label="备注" />
        </Card>

        <Card title="数据源配置">
          <ProFormSelect
            name="platform"
            label="站点"
            mode="multiple"
            options={webSite.list}
            rules={[{ required: true }]}
          />
          <ProFormSelect
            name="dataSource"
            label="数据源"
            showSearch
            options={dataSourceOptions}
            rules={[{ required: true }]}
            placeholder="请选择数据源"
            fieldProps={{
              onChange: (value) => {
                // 当数据源变化时，获取该数据源的维度配置
                fetchDataSourceDimensions(value)
                // 清空已选择的统计主体和统计客体
                const currentValues = formRef.current.getFieldsValue()
                formRef.current.setFieldsValue({
                  ...currentValues,
                  dimensions: currentValues.dimensions?.map(() => ({ dimension: undefined })) || [
                    {},
                  ],
                })
                setStatisticsData([
                  {
                    id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    field: undefined,
                    windowSize: undefined,
                    windowUnit: undefined,
                    aggrate: undefined,
                    removeDuplicateFieldName: '',
                  },
                ])
              },
            }}
          />
          <ProForm.Item label="统计条件"></ProForm.Item>
          <NewAndOr
            andOrRef={andOrRef}
            data={details?.condition || ''}
            mode={type === 'view' ? 'view' : 'edit'}
            highlightID={[]}
            // 传入数据源维度配置作为左值选项，覆盖默认的特征/属性树选择器
            leftOptions={dataSourceDimensionOptions}
          />
        </Card>

        <Card title="统计信息配置">
          <ProFormRadio.Group
            name="windowType"
            label="统计窗口类型"
            rules={[{ required: true }]}
            options={[
              {
                label: '滑动窗口',
                value: 'sliding',
              },
            ]}
          />
          <Card title="页面配置">
            <ProFormList
              name="dimensions"
              min={1}
              creatorButtonProps={false}
              deleteIconProps={false}
              copyIconProps={false}>
              {(meta, index, action, count) => {
                return (
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        flex: '0 0 125px',
                        textAlign: 'right',
                        paddingRight: '12px',
                        lineHeight: '32px',
                      }}>
                      <span
                        style={{
                          color: '#ff4d4f',
                          marginRight: 4,
                          fontFamily: 'SimSun, sans-serif',
                        }}>
                        *
                      </span>
                      {`统计主体${index + 1}`}
                    </div>
                    <ProFormSelect
                      name="dimension"
                      rules={[{ required: true, message: '这是必填项' }]}
                      placeholder={selectedDataSource ? '请选择统计主体' : '请先选择数据源'}
                      showSearch
                      fieldProps={{
                        style: { width: '328px' },
                        filterOption: (input, option) =>
                          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
                      }}
                      options={dataSourceDimensionOptions}
                      disabled={isOnlineEdit || !selectedDataSource || dataSourceDimensionOptions.length === 0}
                    />
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        height: '32px',
                        marginLeft: '8px',
                      }}>
                      <a
                        disabled={type === 'view' || isOnlineEdit}
                        onClick={() => {
                          action.add?.({}, index + 1)
                        }}>
                        <PlusCircleOutlined className="font-size-16 mr5 ml5" />
                      </a>
                      {count > 1 && (
                        <a
                          disabled={type === 'view' || isOnlineEdit}
                          onClick={() => {
                            action.remove?.(index)
                          }}>
                          <MinusCircleOutlined className="font-size-16 mr5" />
                        </a>
                      )}
                    </div>
                  </div>
                )
              }}
            </ProFormList>

            <EditStatisticTable
              dimensionOptions={dataSourceDimensionOptions}
              selectedDataSource={selectedDataSource}
              statisticsData={statisticsData}
              setStatisticsData={setStatisticsData}
              type={type}
              status={status}
            />
          </Card>
        </Card>
        {type === 'view' && details?.tagName && (
          <Card title="版本信息" style={{ marginBottom: '40px' }}>
            <ProTable
              headerTitle=""
              rowKey="version"
              dataSource={versionList}
              columns={[
                {
                  title: '版本号',
                  dataIndex: 'version',
                },
                {
                  title: '类别',
                  dataIndex: 'status',
                  valueEnum: {
                    draft: { text: '草稿版本', status: 'Warning' },
                    online: { text: '线上版本', status: 'Processing' },
                    history: { text: '历史版本', status: 'Default' },
                  },
                },
                {
                  title: '变更描述',
                  dataIndex: 'desc',
                  width: 400,
                  ellipsis: true,
                  onCell: () => ({
                    style: { wordBreak: 'break-word' },
                  }),
                },
                {
                  title: '更新人',
                  dataIndex: 'updateUserName',
                },
                {
                  title: '更新时间',
                  dataIndex: 'updateAt',
                },
                {
                  title: '操作',
                  width: 200,
                  valueType: 'option',
                  fixed: 'right',
                  align: 'left',
                  render: (_, record) => [
                    <AuthWrapper key="view" auth={['B00000358']}>
                      <a
                        onClick={() => {
                          window.open(
                            `/profile/tag-manage/details?type=view&name=${details.tagName}&version=${record.version}`
                          )
                        }}>
                        查看
                      </a>
                    </AuthWrapper>,
                    <AuthWrapper key="edit" auth={['B00000359']}>
                      <a
                        onClick={() => {
                          window.open(
                            `/profile/tag-manage/details?type=edit&name=${details.tagName}&version=${record.version}&status=${record.status}`
                          )
                        }}>
                        编辑
                      </a>
                    </AuthWrapper>,
                  ],
                },
              ]}
              pagination={{
                pageSize: 10,
              }}
              search={false}
              manualRequest={false}
              size="large"
              options={{ density: false }}
              tableLayout="fixed"
            />
          </Card>
        )}
        <div className="details_footer">
          <Space size={'large'}>
            {type !== 'view' && (
              <AuthWrapper auth={['B00000359']}>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
              </AuthWrapper>
            )}
            <Button
              onClick={() => {
                goto('/profile/tag-manage')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </>
  )
}
export default withNavigation(Index)
