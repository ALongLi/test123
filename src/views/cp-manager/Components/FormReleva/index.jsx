import React, { useEffect, useRef, useState } from 'react'
import { Card, Form, Select, InputNumber, Col, Row, Button, Modal, message, Space } from 'antd'
import NewAndOr from '@/components/NewAndOr'
import { formatAndOrLeft, handleCopyInfo } from '@/utils/expression'
import ModalBathAdd from '../ModalBathAdd'
import {
  batchAddCachedFields,
  saveNseMergeDataRelatedAction,
} from '@/services/cp-manager/data-merge'
import './index.scss'
import { ModalForm, ProFormText } from '@ant-design/pro-form'

const FormItem = Form.Item
export const relatedActionList = [
  {
    value: '0',
    label: '登录',
  },
  {
    value: '1',
    label: '下单',
  },
  {
    value: '2',
    label: '支付',
  },
  {
    value: '3',
    label: '支付完成',
  },
]

const layout = {
  labelCol: {
    flex: '80px',
  },
  wrapperCol: {
    span: 18,
  },
}

function Index(props) {
  const {
    title,
    inputDataSource: { fields = [], scenes = [], relatedActions = [] },
    andOrRef,
    details: { mergeDataNo = '', conditionExpression = '' },
    goto,
    type,
    ruleNo,
    ruleVersion,
    form,
    getSaveSelectOptionFun,
  } = props
  const isView = type === 'view'
  const formRef = useRef()
  // 批量添加缓存字段
  const [addModalVisible, setAddModalVisible] = useState(false)
  const [leftSource, setLeftSource] = useState({})
  const [relatedActionChecked, setRelatedActionChecked] = useState('')
  useEffect(() => {
    let relevaData = formatAndOrLeft(fields)
    if(relevaData.list?.length>0){
      //把目录加粗下
      relevaData.list[0]['title']=<b style={{ color: '#003DD8' }}>属性</b>
    }
    setLeftSource(relevaData)
  }, [fields])
  useEffect(() => {
    const { relatedAction } = props.details
    setRelatedActionChecked(relatedAction)
  }, [props.details])
  /**
   * 批量添加缓存字段
   * @param {*} vals
   */
  const handleBathAdd = async (vals) => {
    let res = await batchAddCachedFields({
      ...vals,
      mergeDataNo,
    })
    if (res.code === '0') {
      let { failList, successList, latestVersion } = res?.body || {}
      const searchParams = new URL(location.href).searchParams
      const ruleVersion = searchParams.get('ruleVersion') || ''
      const errInfo = failList?.join(',')
      Modal.info({
        title: '批量添加结果明细',
        content: (
          <div>
            <p>添加成功{successList.length}个</p>
            <p>
              添加失败{failList.length}个,{errInfo}
            </p>
          </div>
        ),
        zIndex: 1002,
        onOk: () => {
          if (successList?.length > 0) {
            if (String(ruleVersion) === String(latestVersion)) {
              location.reload()
            } else {
              goto(
                `/cp-manager/data-merge/details?ruleNo=${mergeDataNo}&ruleVersion=${latestVersion}&type=edit`
              )
            }
          }
        },
      })
    }
  }
  const relatedActionSelect = (value) => {
    // const { label } = option  || {}
    setRelatedActionChecked(value)
  }
  // 清空下拉选择时的回调
  const relatedActionClear = () => {
    setRelatedActionChecked('')
  }
  // 复制关联行为选中的字段
  const copyRelatedAction = () => {
    if (relatedActionChecked && relatedActionChecked != '') {
      handleCopyInfo(relatedActionChecked)
    } else {
      message.destroy()
      message.warning('请选择关联行为')
    }
  }
  return (
    <Card title={title}>
      <Row gutter={24}>
        <Col span={24}>
          <FormItem label="场景英文名" name="sceneCodes">
            <Select
              disabled={isView}
              placeholder="本CP点下所有场景,支持多选"
              mode="multiple"
              showSearch
              options={scenes}></Select>
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem
            label="关联字段"
            name="relatedFields"
            rules={[
              {
                required: true,
                message: '请选择',
              },
            ]}>
            <Select
              placeholder="从属性中检索"
              mode="multiple"
              showSearch
              options={fields}
              disabled={isView}></Select>
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem label="关联行为">
            <FormItem
              name="relatedAction"
              rules={[
                {
                  required: true,
                  message: '请选择关联行为',
                },
              ]}>
              <Select
                disabled={isView || type === 'edit'}
                style={{ width: 400 }}
                allowClear
                placeholder="请选择关联行为"
                showSearch
                optionFilterProp="label"
                options={relatedActions}
                onSelect={relatedActionSelect}
                onClear={relatedActionClear}></Select>
            </FormItem>
            <Space>
              <Button type="primary" onClick={copyRelatedAction}>
                复制
              </Button>

              <ModalForm
                title={'新增关联行为'}
                width="700px"
                formRef={formRef}
                trigger={<Button type="primary"> 新增关联行为</Button>}
                onFinish={async (val) => {
                  const { code } = await saveNseMergeDataRelatedAction(val)
                  if (code === '0') {
                    const { epNo } = form.getFieldsValue(['epNo'])
                    if (epNo) {
                      getSaveSelectOptionFun(epNo)
                    }
                  }
                  return true
                }}
                modalProps={{
                  onCancel: () => {
                    formRef.current.resetFields()
                  },
                }}
                {...layout}
                layout="horizontal"
                labelAlign="left">
                <ProFormText
                  label="英文名称"
                  name="code"
                  rules={[
                    { required: true, message: '请输入' },
                    {
                      validator: (rule, value) => {
                        // 只能输入中文
                        const pattern = /^[a-z_]+$/
                        if (!pattern.test(value)) {
                          return Promise.reject('只能输入小写英文和下划线')
                        }
                        return Promise.resolve()
                      },
                    },
                  ]}
                />
                <ProFormText
                  label="中文名称"
                  name="desc"
                  rules={[
                    { required: true, message: '请输入' },
                    {
                      validator: (rule, value) => {
                        // 只能输入中文
                        const pattern = /^[\u4e00-\u9fa5]+$/
                        if (!pattern.test(value)) {
                          return Promise.reject('请输入中文')
                        }
                        return Promise.resolve()
                      },
                    },
                  ]}
                />
              </ModalForm>
              {/* <Button type="primary" onClick={copyRelatedAction}>
              </Button> */}
            </Space>
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem label="缓存字段">
            <FormItem
              // label="缓存字段"
              name="cachedFields"
              // noStyle
              rules={[
                {
                  required: true,
                  message: '请选择缓存字段',
                },
              ]}>
              <Select
                disabled={isView}
                placeholder="从属性中检索"
                mode="multiple"
                showSearch
                options={fields}></Select>
            </FormItem>
            {type === 'edit' && (
              <Button
                type="primary"
                onClick={() => {
                  setAddModalVisible(true)
                }}>
                批量添加
              </Button>
            )}
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem
            label="有效期(天)"
            name="validTime"
            rules={[
              {
                required: true,
                message: '请输入',
              },
            ]}>
            <InputNumber min={1} style={{ width: 200 }} disabled={isView} />
          </FormItem>
        </Col>
        <Col span={24}>
          <Card title="前置条件" style={{ marginBottom: 20 }} type="inner">
            {leftSource.list?.length > 0 && (
              <NewAndOr
                andOrRef={andOrRef}
                data={conditionExpression}
                configNo={ruleNo}
                configVersion={ruleVersion}
                configType="mergeData"
                highlightID={[]}
                attrFeature={leftSource}
                mode={type}
              />
            )}
          </Card>
        </Col>
      </Row>
      {/* 批量添加缓存字段 */}
      <ModalBathAdd
        addModalVisible={addModalVisible}
        setAddModalVisible={setAddModalVisible}
        onSubmit={handleBathAdd}
      />
    </Card>
  )
}
export default Index
