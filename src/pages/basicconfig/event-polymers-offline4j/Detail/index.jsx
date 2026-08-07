/**
 * 聚合查询配置-offline4j 详情页（新建 / 编辑）
 * 路由：/basicconfig/event/polymers-offline4j/details?type=add|edit&id=xxx
 * 接口：seagod/offlineAgg/*
 *
 * ========== REVIEW：本次改动（offlineAgg 保存）==========
 * 背景：save 请求体与 Swagger 不一致，返回 400。
 *
 * 1. POST offlineAgg/save（submit）
 *    - configId -> id（仅编辑且 URL 有 id 时传）
 *    - aggregationProcessDetails：JSON 字符串 -> 对象数组
 *    - 表单 fieldMappings -> API aggregationProcessDetailFields
 *
 * 2. 未传 Swagger 可选字段（待与后端确认是否必填）
 *    - enableFlag、updateUser、updatedAt、creatUser、createdAt
 *
 * 表单仍用 fieldMappings；_fieldOptions 仅前端下拉缓存，提交前剔除
 * =====================================================
 */
import { Button, Card, Col, Form, Input, message, Modal, Row, Select, Space } from 'antd'
import ProForm, { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
import React, { useCallback, useRef, useState } from 'react'

import { create, edit, getFieldsByEventPoint, view } from '@/services/aggregate-offline4j'
import { getUserByAccount } from '@/services/userGroup'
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
  // 兼容接口历史字段名（keyWord/keyConfigs 等），view 回填后作兜底
  const normalize = (list) =>
    list.map((item) => ({
      keywordName: item.keywordName || item.keyWord || '',
      fieldMappings: (item.aggregationProcessDetailFields || item.fieldMappings || item.keyConfigs || []).map((field) => ({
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
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  /** 按接入点缓存 getPolicy 结果，避免同一 eventPoint 重复请求 */
  const fieldsCacheRef = useRef({})
  const [allUser, setAllUser] = useState([])
  const aggregationProcessDetails = Form.useWatch('aggregationProcessDetails', form) || []

  /** 拉取接入点可选字段，供「字段 / 过滤字段」下拉使用 */
  const loadFields = useCallback(async (eventPoint) => {
    if (!eventPoint) return []
    if (fieldsCacheRef.current[eventPoint]) {
      return fieldsCacheRef.current[eventPoint]
    }
    const { body } = await getFieldsByEventPoint(eventPoint)
    const options = (Array.isArray(body) ? body : [])
      .filter((item) => item?.displayName)
      .map((item) => ({ label: item.displayName, value: item.displayName }))
    fieldsCacheRef.current[eventPoint] = options
    return options
  }, [])

  useAsyncEffect(async () => {
    const id = searchParams.get('id')
    if (!id) {
      form.setFieldsValue({
        enableFlag: true,
        aggregationProcessDetails: defaultAggregationProcessDetails,
      })
      return
    }

    const { body } = await view(id)
    const parsedDetails = parseDetails(body?.aggregationProcessDetails)
    const eventPoints = new Set()
    parsedDetails.forEach((item) =>
      item?.fieldMappings?.forEach((m) => m?.eventPoint && eventPoints.add(m.eventPoint))
    )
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
      aggregationProcessDetails: parsedDetails.map((item) => ({
        ...item,
        fieldMappings: (item.fieldMappings || []).map((m) => ({
          ...m,
          // 仅前端表单用，提交 save 前会剔除
          _fieldOptions: m.eventPoint ? fieldsCacheRef.current[m.eventPoint] || [] : [],
        })),
      })),
    })
  }, [])

  let userSearchTimer
  const handleUserSearch = (value) => {
    if (userSearchTimer) {
      clearTimeout(userSearchTimer)
      userSearchTimer = null
    }
    if (!value) {
      setAllUser([])
      return
    }
    userSearchTimer = setTimeout(async () => {
      try {
        const { body } = await getUserByAccount(value)
        const { name, account, empCode } = body || {}
        if (name && account && empCode) {
          const optionStr = `${empCode}-${account}(${name})`
          setAllUser([{ label: optionStr, value: optionStr }])
        } else {
          setAllUser([])
        }
      } catch {
        setAllUser([])
      }
    }, 300)
  }

  /** 提交前业务校验：关键字非空不重复；每关键字至少一条映射且接入点不重复 */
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
    // 剥离 _fieldOptions，避免把前端下拉缓存提交给 offlineAgg/save
    const aggregationProcessDetails = (values.aggregationProcessDetails || []).map((item) => ({
      ...item,
      fieldMappings: (item.fieldMappings || []).map(({ _fieldOptions, ...mapping }) => mapping),
    }))
    if (!validateDetails(aggregationProcessDetails)) return

    const save = type === 'edit' ? edit : create
    // 表单 fieldMappings -> Swagger aggregationProcessDetailFields；新建不传 id
    const { code, message: msg } = await save({
      ...(id ? { id } : {}),
      processName: values.processName?.trim?.(),
      processDesc: values.processDesc,
      visibleUserList: values.visibleUserList || [],
      aggregationProcessDetails: aggregationProcessDetails.map(({ keywordName, fieldMappings }) => ({
        keywordName,
        aggregationProcessDetailFields: fieldMappings,
      })),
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
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        initialValues={{
          aggregationProcessDetails: defaultAggregationProcessDetails,
        }}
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
                  filterOption={false}
                  notFoundContent={null}
                  defaultActiveFirstOption={false}
                  onSearch={handleUserSearch}
                  options={allUser}
                  placeholder="请输入域账户名搜索"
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
              {(field) => (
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
                  {(mappingField) => {
                    const fieldOptions =
                      aggregationProcessDetails?.[field.name]?.fieldMappings?.[mappingField.name]
                        ?._fieldOptions || []

                    return (
                    <Card size="small" className="offline4j-field-mapping-card">
                      <Row gutter={16} className="offline4j-field-row">
                        <Col flex="2 1 0">
                          <ProFormSelect
                            name="eventPoint"
                            label="接入点"
                            showSearch
                            valueEnum={eventPointSelectEnum}
                            rules={[{ required: true, message: '请选择接入点' }]}
                            fieldProps={{
                              onChange: async (value) => {
                                const options = value ? await loadFields(value) : []
                                const details = form.getFieldValue('aggregationProcessDetails') || []
                                const mapping =
                                  details?.[field.name]?.fieldMappings?.[mappingField.name]
                                if (mapping) {
                                  mapping.name = undefined
                                  mapping.filterName = undefined
                                  mapping._fieldOptions = options
                                  form.setFieldsValue({ aggregationProcessDetails: [...details] })
                                }
                              },
                            }}
                          />
                        </Col>
                        <Col flex="1.4 1 0">
                          <ProFormSelect
                            name="name"
                            label="字段"
                            showSearch
                            rules={[{ required: true, message: '请选择字段' }]}
                            options={fieldOptions}
                            fieldProps={{
                              optionFilterProp: 'label',
                            }}
                          />
                        </Col>
                        <Col flex="1.4 1 0">
                          <ProFormSelect
                            name="filterName"
                            label="过滤字段"
                            showSearch
                            options={fieldOptions}
                            fieldProps={{
                              optionFilterProp: 'label',
                            }}
                          />
                        </Col>
                        <Col flex="1 1 0">
                          <ProFormText name="filterValue" label="过滤值" />
                        </Col>
                      </Row>
                    </Card>
                    )
                  }}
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
