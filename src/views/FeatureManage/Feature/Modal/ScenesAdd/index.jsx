/*
 * @Author: binbinyu
 * @Date: 2023-11-21
 * @LastEditTime: 2023-11-21
 * @LastEditors: binbinyu
 * @Description: 场景批量操作（批量添加场景/场景一键移除）
 */
import React, { useState, useMemo, useEffect, useRef } from 'react'
import { Form, Button, Modal, Input, Select, Descriptions, Space, Tag, Popover, Spin } from 'antd'

import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { connect } from 'react-redux'
import { getAllScenesForCPS } from '@/services/common'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import styles from './index.module.scss'
const FormItem = Form.Item

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
const { Option } = Select
const { TextArea } = Input
function CreateForm(props) {
  const { scenesAddVisible, setScenesAddVisible, eventPointSelect, onSubmit, onCancel } = props

  const [form] = Form.useForm()
  const [editableKeys, setEditableKeys] = useState([]) //可编辑table的key
  const [dataSourceDes, setDataSourceDes] = useState([])
  const [scenes, setScenes] = useState({ list: [], map: {} })
  const [operationType, setOperationType] = useState('add') // add: 批量添加场景, remove: 场景一键移除
  const [submitting, setSubmitting] = useState(false)
  // 详情页回显
  useEffect(() => {
    form.resetFields()
    // // 为每个描述对象添加 id
  }, [])
  /**
   * 提交
   */

  const submit = async () => {
    const fieldsValue = await form.validateFields()
    const { attributeCodes, ...values } = fieldsValue || {}
    if (operationType === 'add') {
      values.attributeCodes = attributeCodes.split(',') || []
    }
    try {
      setSubmitting(true)
      await onSubmit({
        ...values,
        operationType,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const renderContent = () => {
    return (
      <>
        <Form
          name="demandForm"
          form={form}
          preserve={false}
          // initialValues={{
          //   ...demandFormValues,
          // }}
          {...formLayout}>
          <FormItem
            label="操作类型:"
            name="operationType"
            initialValue={operationType}
            rules={[{ required: true, message: '请选择操作类型' }]}>
            <Select
              placeholder="请选择操作类型"
              onChange={async (val) => {
                setOperationType(val)
                form.resetFields(['targetScene', 'sourceScene', 'attributeCodes', 'scene'])
                const epNo = form.getFieldValue('epNo')
                if (epNo) {
                  if (val === 'add') {
                    const { list, map } = await getAllScenesForCPS({
                      epNos: [epNo],
                      ruleNo: '',
                      ruleType: '',
                    })
                    setScenes({ list, map })
                  } else if (val === 'remove') {
                    const res = await getAllScenesInCp({ epNo })
                    if (res?.code === '0') {
                      const body = res?.body || []
                      const list = (body || []).map((it) => ({
                        key: it.key,
                        value: it.key,
                        label: `${it.key}-${it.value}`,
                      }))
                      setScenes({ list, map: {} })
                    } else {
                      setScenes({ list: [], map: {} })
                    }
                  }
                }
              }}>
              <Select.Option value="add">批量添加场景</Select.Option>
              <Select.Option value="remove">场景一键移除</Select.Option>
            </Select>
          </FormItem>
          <FormItem label="CP点:" name="epNo" rules={[{ required: true, message: '请选择接入点' }]}>
            <Select
              placeholder="请选择接入点"
              showSearch
              style={{ width: '100%' }}
              allowClear
              onChange={async (value) => {
                // 切换 CP 点时清空下方场景选择
                if (operationType === 'add') {
                  form.resetFields(['targetScene', 'sourceScene', 'attributeCodes'])
                  if (value) {
                    const { list, map } = await getAllScenesForCPS({
                      epNos: [value],
                      ruleNo: '',
                      ruleType: '',
                    })
                    setScenes({ list, map })
                  } else {
                    setScenes({ list: [], map: {} })
                  }
                } else {
                  form.resetFields(['scene'])
                  if (value) {
                    const res = await getAllScenesInCp({ epNo: value })
                    if (res?.code === '0') {
                      const body = res?.body || []
                      const list = (body || []).map((it) => ({
                        key: it.key,
                        value: it.key,
                        label: `${it.key}-${it.value}`,
                      }))
                      setScenes({ list, map: {} })
                    } else {
                      setScenes({ list: [], map: {} })
                    }
                  } else {
                    setScenes({ list: [], map: {} })
                  }
                }
              }}>
              {eventPointSelect?.map((v) => {
                return (
                  <Option key={v.key} value={v.key}>
                    {v.desc}
                  </Option>
                )
              })}
            </Select>
          </FormItem>
          {operationType === 'add' && (
            <>
              <FormItem
                label="新增场景:"
                name="targetScene"
                rules={[{ required: true, message: '请选择新增场景' }]}>
                <Select
                  placeholder="请选择新增场景"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear>
                  {scenes?.list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
              <FormItem
                label="合入场景:"
                name="sourceScene"
                rules={[{ required: true, message: '请选择合入场景' }]}>
                <Select
                  placeholder="请选择合入场景"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear>
                  {scenes?.list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
              <FormItem
                name="attributeCodes"
                label="导入属性"
                rules={[{ required: true, message: '输入要添加的属性名，英文逗号分割' }]}>
                <TextArea placeholder="输入要添加的属性名,英文逗号分割" rows={4} />
              </FormItem>
            </>
          )}
          {operationType === 'remove' && (
            <>
              <FormItem
                label="选择场景:"
                name="scene"
                rules={[{ required: true, message: '请选择要移除的场景' }]}>
                <Select placeholder="请选择场景" showSearch style={{ width: '100%' }} allowClear>
                  {scenes?.list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </>
          )}
        </Form>
      </>
    )
  }
  const renderFooter = () => {
    return (
      <>
        <Button id="demandFormSubmit" type="primary" onClick={submit}>
          {operationType === 'remove' ? '确认并生成发布单' : '确认'}
        </Button>
        <Button
          id="demandFormCancel"
          onClick={() => {
            setScenesAddVisible(false)
          }}>
          关闭
        </Button>
      </>
    )
  }
  return (
    <Modal
      // forceRender
      centered={true}
      width={600}
      bodyStyle={{ padding: '10px 10px' }}
      destroyOnHidden={true}
      destroyOnClose={true}
      maskClosable={false}
      open={scenesAddVisible}
      wrapClassName={styles.createModal}
      title={'场景批量操作'}
      onCancel={() => {
        onCancel()
      }}
      afterClose={() => {
        onCancel()
      }}
      footer={renderFooter()}>
      <Spin
        spinning={submitting}
        tip={operationType === 'remove' ? '生成发布单中...' : '处理中...'}>
        {renderContent()}
      </Spin>
    </Modal>
  )
}

export default CreateForm
