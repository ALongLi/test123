import { Button, Card, Col, Form, Input, message, Modal, Row, Select, Space } from 'antd'
import ProForm, { ProFormList, ProFormText } from '@ant-design/pro-form'
import React, { useRef, useState } from 'react'

import { create, edit, getFieldsByEventPoint, view } from '@/services/aggregate-offline4j'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import '@/pages/basicconfig/event-polymers/Detail/index.scss'
import './index.scss'

import { withNavigation } from '@/components/BasePage'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

const { TextArea } = Input

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

const fieldLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
  },
}

const defaultAggregationProcessDetails = [
  {
    keywordName: '',
    fieldMappings: [
      {
        eventPoint: '',
        name: '',
        filterName: '',
        filterValue: '',
      },
    ],
  },
]

const parseDetails = (value) => {
  const normalize = (list) =>
    list.map((item) => ({
      keywordName: item.keywordName || item.keyWord || '',
      fieldMappings: (item.fieldMappings || item.keyConfigs || []).map((field) => ({
        eventPoint: field.eventPoint || field.epNo || '',
        name: field.name || field.fieldName || '',
        filterName: field.filterName || field.filterConditions?.[0]?.lhs || '',
        filterValue: field.filterValue || field.filterConditions?.[0]?.rhs || '',
      })),
    }))
  if (Array.isArray(value)) return normalize(value)
  if (!value) return defaultAggregationProcessDetails
  try {
    return normalize(JSON.parse(value))
  } catch (error) {
    return defaultAggregationProcessDetails
  }
}

function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()
  const formRef = useRef()
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const fieldsMapRef = useRef(new Map())
  const [, setFieldsVersion] = useState(0)
  const [allUser, setAllUser] = useState([])

  const loadFields = async (eventPoint) => {
    if (!eventPoint || fieldsMapRef.current.has(eventPoint)) return
    const { body } = await getFieldsByEventPoint(eventPoint)
    const options =
      body?.map((item) => {
        const value = item.displayName || item.name || item.columnName || item.key
        return {
          label: item.displayName || item.name || item.value || value,
          value,
        }
      }) || []
    fieldsMapRef.current.set(eventPoint, options)
    setFieldsVersion((version) => version + 1)
  }

  useAsyncEffect(async () => {
    const monitorEnum = await getMonitorEnum()
    setAllUser(monitorEnum?.body?.allUser || [])

    const id = searchParams.get('id')
    if (!id) {
      form.setFieldsValue({
        enableFlag: true,
        aggregationProcessDetails: defaultAggregationProcessDetails,
      })
      return
    }

    const { body } = await view(id)
    const aggregationProcessDetails = parseDetails(body?.aggregationProcessDetails)
    const eventPoints = new Set()
    aggregationProcessDetails.forEach((item) => {
      item?.fieldMappings?.forEach((field) => {
        if (field?.eventPoint) {
          eventPoints.add(field.eventPoint)
        }
      })
    })
    await Promise.all(Array.from(eventPoints).map(loadFields))
    form.setFieldsValue({
      ...body,
      processDesc: body?.processDesc || body?.desc,
      enableFlag: body?.enableFlag ?? true,
      visibleUserList: Array.isArray(body?.visibleUserList)
        ? body.visibleUserList
        : body?.visibleUserList
          ? String(body.visibleUserList).split(',')
          : [],
      aggregationProcessDetails,
    })
  }, [])

  const userSearch = (inputValue, option) => {
    const val = option?.value ?? ''
    const label = option?.label ?? ''
    return String(val).indexOf(inputValue) > -1 || String(label).indexOf(inputValue) > -1
  }

  const validateDetails = (details = []) => {
    if (!details.length) {
      message.warning('至少配置一个查询关键字')
      return false
    }
    const keywordSet = new Set()
    for (const item of details) {
      const keywordName = item?.keywordName?.trim?.()
      if (!keywordName) {
        message.warning('查询关键字名称不能为空')
        return false
      }
      if (keywordSet.has(keywordName)) {
        message.warning('查询关键字名称不能重复')
        return false
      }
      keywordSet.add(keywordName)

      const fieldMappings = item?.fieldMappings || []
      if (!fieldMappings.length) {
        message.warning('每个查询关键字至少配置一个字段')
        return false
      }
      const eventPointSet = new Set()
      for (const field of fieldMappings) {
        if (!field?.eventPoint || !field?.name) {
          message.warning('字段的接入点和字段不能为空')
          return false
        }
        if (eventPointSet.has(field.eventPoint)) {
          message.warning('同一个查询关键字下接入点不能重复')
          return false
        }
        eventPointSet.add(field.eventPoint)
        if (field.filterName && field.filterName === field.name) {
          message.warning('字段和过滤字段不能相同')
          return false
        }
      }
    }
    return true
  }

  const submit = async (values) => {
    const id = searchParams.get('id')
    const aggregationProcessDetails = values.aggregationProcessDetails || []
    if (!validateDetails(aggregationProcessDetails)) return

    const save = type === 'edit' ? edit : create
    const { code, message: msg } = await save({
      configId: id,
      processName: values.processName?.trim?.(),
      processDesc: values.processDesc,
      visibleUserList: values.visibleUserList || [],
      aggregationProcessDetails: JSON.stringify(aggregationProcessDetails),
    })

    if (code === '0') {
      Modal.success({
        title: '保存成功',
        content: '保存成功',
        onOk: () => {
          goto('/basicconfig/event/polymers-offline4j')
        },
      })
    } else {
      Modal.error({
        title: '保存失败',
        content: msg || '保存失败',
      })
    }
  }

  return (
    <div className="event-polymers-offline4j-detail">
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}>
        <Card title="基本信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="processName"
                label="名称"
                placeholder="请输入名称"
                rules={[{ required: true, message: '请输入名称' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <Form.Item
                name="processDesc"
                label="描述"
                rules={[{ required: true, message: '请输入描述' }]}>
                <TextArea placeholder="请输入描述" rows={3} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="visibleUserList" label="可见员工">
                <Select
                  mode="multiple"
                  showSearch
                  allowClear
                  options={allUser}
                  filterOption={userSearch}
                  placeholder="请选择可见员工"
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="字段信息" className="offline4j-field-card">
          <Form.Item label="字段配置:" {...fieldLayout}>
            <ProFormList
              name="aggregationProcessDetails"
              className="offline4j-keyword-list"
              copyIconProps={false}
              deleteIconProps={{ tooltipText: '删除查询关键字' }}
              creatorButtonProps={{
                creatorButtonText: '新增查询关键字',
                type: 'primary',
                block: true,
              }}
              itemRender={({ listDom, action }) => (
                <div className="offline4j-list-item">
                  <div className="offline4j-list-content">{listDom}</div>
                  <div className="offline4j-list-action">{action}</div>
                </div>
              )}
              creatorRecord={{
                keywordName: '',
                fieldMappings: [
                  {
                    eventPoint: '',
                    name: '',
                    filterName: '',
                    filterValue: '',
                  },
                ],
              }}>
              {(field, keywordIndex) => (
                <Card className="offline4j-keyword-card">
                <Row>
                  <Col span={24}>
                    <ProFormText
                      name="keywordName"
                      label="查询关键字"
                      rules={[{ required: true, message: '请输入查询关键字' }]}
                    />
                  </Col>
                </Row>
                <ProFormList
                  name="fieldMappings"
                  className="offline4j-field-list"
                  copyIconProps={false}
                  deleteIconProps={{ tooltipText: '删除字段映射' }}
                  creatorButtonProps={{
                    creatorButtonText: '新增字段映射',
                    block: true,
                  }}
                  itemRender={({ listDom, action }) => (
                    <div className="offline4j-list-item">
                      <div className="offline4j-list-content">{listDom}</div>
                      <div className="offline4j-list-action">{action}</div>
                    </div>
                  )}
                  creatorRecord={{
                    eventPoint: '',
                    name: '',
                    filterName: '',
                    filterValue: '',
                  }}>
                  {(mappingField, mappingIndex) => (
                    <Card size="small" className="offline4j-field-mapping-card">
                      <Row gutter={16} className="offline4j-field-row">
                        <Col flex="2 1 0">
                          <Form.Item
                            name="eventPoint"
                            label="接入点"
                            rules={[{ required: true, message: '请选择接入点' }]}>
                            <Select
                              showSearch
                              allowClear
                              options={Object.entries(eventPointSelectEnum || {}).map(
                                ([value, option]) => ({
                                  value,
                                  label: option?.text || value,
                                })
                              )}
                              onChange={(value) => {
                                loadFields(value)
                                const details =
                                  formRef.current?.getFieldValue('aggregationProcessDetails') || []
                                const mapping =
                                  details?.[keywordIndex]?.fieldMappings?.[mappingIndex]
                                if (mapping) {
                                  mapping.name = undefined
                                  mapping.filterName = undefined
                                  formRef.current?.setFieldValue('aggregationProcessDetails', details)
                                }
                              }}
                            />
                          </Form.Item>
                        </Col>
                        <Col flex="1.4 1 0">
                          <Form.Item shouldUpdate noStyle>
                            {() => {
                              const details =
                                formRef.current?.getFieldValue('aggregationProcessDetails') || []
                              const eventPoint =
                                details?.[keywordIndex]?.fieldMappings?.[mappingIndex]?.eventPoint
                              const options = fieldsMapRef.current.get(eventPoint) || []
                              return (
                                <Form.Item
                                  name="name"
                                  label="字段"
                                  rules={[{ required: true, message: '请选择字段' }]}>
                                  <Select showSearch allowClear options={options} />
                                </Form.Item>
                              )
                            }}
                          </Form.Item>
                        </Col>
                        <Col flex="1.4 1 0">
                          <Form.Item shouldUpdate noStyle>
                            {() => {
                              const details =
                                formRef.current?.getFieldValue('aggregationProcessDetails') || []
                              const eventPoint =
                                details?.[keywordIndex]?.fieldMappings?.[mappingIndex]?.eventPoint
                              const options = fieldsMapRef.current.get(eventPoint) || []
                              return (
                                <Form.Item name="filterName" label="过滤字段">
                                  <Select showSearch allowClear options={options} />
                                </Form.Item>
                              )
                            }}
                          </Form.Item>
                        </Col>
                        <Col flex="1 1 0">
                          <ProFormText name="filterValue" label="过滤值" />
                        </Col>
                      </Row>
                    </Card>
                  )}
                </ProFormList>
                </Card>
              )}
            </ProFormList>
          </Form.Item>
        </Card>

        <div className="details_footer">
          <Space size="large">
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/basicconfig/event/polymers-offline4j')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
