/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-10-08
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 *
 * ========== REVIEW：本次改动（数据分发策略详情）==========
 * 背景：seagod 接口字段与旧前端不一致，保存报 dbMappingFields is null；字段映射表有多处交互 bug。
 *
 * 1. 接口字段对齐（create / createOrUpdate / detail）
 *    - 新建：POST dataDistPolicy/create；编辑：POST dataDistPolicy/createOrUpdate
 *    - 表单仍用 databaseColumns / enable；请求体为 dbMappingFields / enabled
 *    - 项内仅提交 displayName、antiFraudPath、nseProperty
 *    - bloodLineNode 详情带回、保存原样透传（表单无编辑项）
 *
 * 2. 详情回填补 rowKey（配合 DistributeCondition 删除修复）
 *    - 接口不回 columnName，normalizeDatabaseColumns 补 column01、column02...
 *
 * 涉及：onFinish 提交、useAsyncEffect 拉详情
 * 子组件：DistributeCondition（属性下拉、删除等见该文件 REVIEW）
 * =====================================================
 */
import React, { useState } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Input,
  Select,
  Switch,
  message,
  notification,
  Space,
  Button,
  Spin,
} from 'antd'
// import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import DistributeCondition from '@/pages/distributionPolicy/components/DistributeCondition'
// import SqlMap from '../components/SqlMap'
import { create, createOrUpdate, getDetail } from '@/services/distributionPolicy'
import { useAsyncEffect } from 'ahooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { isTeant } from '@/utils'

const FormItem = Form.Item
const { TextArea } = Input
const { Option } = Select
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const layout2 = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 21 },
  },
}
const DATABASE_COLUMNS_MAX_COUNT = 30
const databaseColumnsDefault = []

// --- 接口字段映射（表单 <-> distribution）---
// 正向 mapSaveToApi / toDbMappingField（表单 -> 后端，保存用）
// 反向 toDatabaseColumn（后端 -> 表单，详情回填用）

/** EditableProTable 行唯一键；详情接口不回 columnName，需前端补齐否则删除会误删全部行 */
const formatColumnName = (index) => (index < 10 ? `column0${index}` : `column${index}`)

/** 为详情回填的映射行补全 columnName / id，供 rowKey 与单行删除使用 */
const normalizeDatabaseColumns = (columns = []) =>
  columns.map((item, index) => ({
    display: false,
    index: false,
    sensitive: false,
    newColumnSource: '',
    antiFraudColumnSource: '',
    displayName: '',
    ...item,
    columnName: item.columnName || formatColumnName(index + 1),
    id: item.id || `0${index + 1}`,
  }))

/** 详情响应 dbMappingFields 单项 -> 表单行 */
const toDatabaseColumn = ({ nseProperty, antiFraudPath, newColumnSource, antiFraudColumnSource, ...rest }) => ({
  ...rest,
  newColumnSource: nseProperty ?? newColumnSource,
  antiFraudColumnSource: antiFraudPath ?? antiFraudColumnSource,
})

/** 表单 databaseColumns 单项 -> 后端 dbMappingFields 单项（仅 3 个字段） */
const toDbMappingField = (item = {}) => ({
  displayName: item.displayName,
  antiFraudPath: item.antiFraudColumnSource ?? item.antiFraudPath ?? '',
  nseProperty: item.newColumnSource ?? item.nseProperty ?? '',
})

/** 表单值 -> create / createOrUpdate 请求体 */
const mapSaveToApi = (values = {}, { id, bloodLineNode } = {}) => {
  const { databaseColumns, enable, enabled, epNo, desc, useFCardBackup } = values

  const payload = {
    epNo,
    desc,
    enabled: enabled ?? enable ?? false,
    dbMappingFields: (databaseColumns || []).map(toDbMappingField),
  }

  if (id) {
    payload.id = id
  }
  if (useFCardBackup !== undefined) {
    payload.useFCardBackup = useFCardBackup
  }
  if (bloodLineNode) {
    payload.bloodLineNode = bloodLineNode
  }

  return payload
}

const Index = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const query = Object.fromEntries(useSearchParams()[0].entries())
  const [form] = Form.useForm()
  const epNo = Form.useWatch('epNo', form)
  const [loading, setLoading] = useState(true)
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [details, setDetails] = useState({})

  const onFinish = async () => {
    let values = await form.validateFields()
    const mappingFields = values.databaseColumns || []
    if (mappingFields.length > DATABASE_COLUMNS_MAX_COUNT) {
      message.warning(`数据库字段映射最多可配置${DATABASE_COLUMNS_MAX_COUNT}条`)
      return
    }
    const isEdit = Boolean(query?.id)
    const payload = mapSaveToApi(values, {
      id: query?.id,
      bloodLineNode: details?.bloodLineNode,
    })
    const saveRequest = isEdit ? createOrUpdate : create
    let res = await saveRequest(payload)
    if (res.code === '0') {
      message.success('保存成功')
      goto('/distributionPolicy/list')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  useAsyncEffect(async () => {
    if (query?.id) {
      let res = await getDetail({
        id: query?.id,
      })
      setLoading(false)
      if (res.code === '0') {
        const { dbMappingFields, enabled, enable, ...restBody } = res?.body ?? {}
        const detailValues = {
          ...restBody,
          enable: enabled ?? enable,
          // dbMappingFields -> databaseColumns，并补 columnName 供表格 rowKey
          databaseColumns: normalizeDatabaseColumns((dbMappingFields || []).map(toDatabaseColumn)),
        }
        setDetails(detailValues)
        // form.resetFields()
        form.setFieldsValue(detailValues)
      }
    } else {
      setLoading(false)
      setDetails({
        databaseColumns: databaseColumnsDefault,
      })
      // form.resetFields()
      form.setFieldsValue({
        databaseColumns: databaseColumnsDefault,
      })
    }
  }, [form])

  return (
    <div>
      <Card
        title={
          <>
            数据分发策略
            {!isTeant && (
              <span style={{ fontSize: 13, color: 'red', marginLeft: 10 }}>
                默认存储时间30天，如需修改请联系管理员
              </span>
            )}
          </>
        }>
        <Spin spinning={loading}>
          <Form
            form={form}
            // onFinish={onFinish}
            initialValues={{
              ...details,
            }}
            {...layout}>
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="接入点:"
                  name="epNo"
                  rules={[{ required: true, message: '请选择接入点' }]}>
                  <Select
                    placeholder="请选择接入点"
                    showSearch
                    style={{ width: '100%' }}
                    allowClear
                    // mode="multiple"
                    disabled={query?.id}>
                    {eventPointSelect?.map((v) => {
                      return (
                        <Option key={v.key} value={v.code}>
                          {v.desc}
                        </Option>
                      )
                    })}
                  </Select>
                </FormItem>
              </Col>
              {/* <Col span={24}>
              <FormItem label="分发条件">
                <SqlMap />
              </FormItem>
            </Col> */}
              <Col span={24}>
                <FormItem
                  label="数据库字段映射"
                  tooltip="持久化保存，不允许使用明文字段!"
                  name="databaseColumns"
                  {...layout2}>
                  <DistributeCondition
                    tenantId={details?.tenantId}
                    epNo={epNo}
                    form={form}
                    maxCount={DATABASE_COLUMNS_MAX_COUNT}
                  />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="策略描述" name="desc">
                  <TextArea placeholder="请输入" rows={4} />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="是否启用" name="enable" valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              {isTeant && (
                <>
                  <Col span={24}>
                    <FormItem
                      label="外卡备份（集群双写）"
                      name="useFCardBackup"
                      valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem
                      label="存储时间"
                      name="storageDays"
                      rules={[{ required: true, message: '请选择存储时间' }]}
                      wrapperCol={{ span: 4 }}
                      initialValue={30}>
                      <Select placeholder="请选择" disabled>
                        <Option value={3}>3天</Option>
                        <Option value={10}>10天</Option>
                        <Option value={30}>30天</Option>
                        <Option value={60}>60天</Option>
                        <Option value={90}>90天</Option>
                        <Option value={365}>120天</Option>
                        <Option value={180}>180天</Option>
                      </Select>
                    </FormItem>
                  </Col>
                </>
              )}
            </Row>
          </Form>
          <div className="details_footer">
            <Space size={'large'}>
              <Button type="primary" onClick={onFinish}>
                保存
              </Button>
              <Button
                onClick={() => {
                  goto('/distributionPolicy/list')
                }}>
                返回列表页
              </Button>
            </Space>
          </div>
        </Spin>
      </Card>
    </div>
  )
}
export default Index
