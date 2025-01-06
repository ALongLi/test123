import React, { useState, useCallback, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import {
  Form,
  Card,
  Row,
  Col,
  Select,
  Input,
  Space,
  Button,
  message,
  notification,
  TreeSelect,
  Modal,
} from 'antd'
const { TextArea } = Input
import { connect } from 'react-redux'
import { save } from '@/services/business-contract'
import styles from './index.module.scss'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { querystring } from '@ctrip/nfes-util'
import ProForm, { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
// import EditTableBus from '../../component/EditTableBus'
import { EditTableBus, History } from '../../component'

const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}

const Details = (props) => {
  const { query, goto } = props
  const type = query.type
  const [details, setDetail] = useState(props.details)
  const [param, setParam] = useState(() => {
    let tmp = { input: [], output: [] }
    if (type == 'edit') {
      details.fields?.forEach((item) => {
        if (item.validateType == 'REQUEST') {
          tmp.input.push(item)
        } else {
          tmp.output.push(item)
        }
      })
    }
    return tmp
  })
  const [form] = Form.useForm()
  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite)
  // 契约-入参信息
  const inputTableRef = useRef()
  // 契约-出参信息
  const outputTableRef = useRef()

  const submit = async (values) => {
    const inputCheck = await inputTableRef?.current?.checkForm()
    const outputCheck = await outputTableRef?.current?.checkForm()
    if (inputCheck.code == '-1' && outputCheck.code == '-1' && type=='add') {
      //新增契约时必须有字段
      Modal.error({
        title: '缺少保存项',
        content: '请先勾选需提交的入参和出参',
      })
      return
    }
    const inputRow = inputTableRef.current.getTableData() ||[]
    const outputRow = outputTableRef.current.getTableData() || []
    const param = {
      addOrUpdate: inputRow.concat(outputRow),
      ...values,
    }
    const result = await save(param,type) //test
    if (result.code == '0') {
      Modal.info({
        title: '保存结果',
        content: '保存成功',
        onOk:()=>{
          goto("/business-contract/contract-list")
        }
      })
    
    }
  
  }
  const del = async () => {
    const delInputRow = inputTableRef.current.getDelRow()
    const delOutputRow = outputTableRef.current.getDelRow()
    if (delInputRow.length == 0 && delOutputRow.length == 0) {
      return
    }
    const values = form.getFieldsValue()
    const param = {
      delete: delInputRow.concat(delOutputRow),
      ...values,
    }
    const result = await save(param)
    if (result.code == '0') {
      Modal.info({
        title: '删除结果',
        content: '删除成功',
      })
      inputTableRef.current.reset()
      outputTableRef.current.reset()
    }
  }

  return (
    <div className={styles.fmDetails}>
      <ProForm
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        form={form}
        {...layout}
        initialValues={{
          ...details,
        }}
        onFinish={submit}>
        <Card title="基础信息">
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
                  disabled={type == 'edit'}
                  >
                  {eventPointWrite?.writeList?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="业务契约描述:"
                name="desc"
                rules={[{ required: true, message: '请输入业务契约描述' }]}>
                <TextArea placeholder="请输入业务契约描述" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title={'契约入参'}>
          <EditTableBus
            tableRef={inputTableRef}
            validateType="REQUEST"
            query={query}
            fieldsData={param.input}
          />
        </Card>
        <Card title={'契约出参'}>
          <EditTableBus
            tableRef={outputTableRef}
            validateType="RESPONSE"
            query={query}
            fieldsData={param.output}
          />
        </Card>
        {type === 'edit' && (
          <>
            <History goto={goto} query={query} />
            <Card>
              <Row gutter={16}>
                <Col span={24}>
                  <FormItem
                    label="变更描述:"
                    name="comment"
                    rules={[{ required: true, message: '请输入变更描述' }]}>
                    <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                  </FormItem>
                </Col>
              </Row>
            </Card>
          </>
        )}

        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              批量保存
            </Button>
            <Button type="primary" onClick={del}>
              批量删除
            </Button>
            <Button
              type="primary"
              onClick={() => {
                goto('/business-contract/contract-list')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default Details
