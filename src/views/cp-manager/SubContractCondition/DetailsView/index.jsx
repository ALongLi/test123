/**
 * @Description: 子契约条件-查看页（只读）
 */
import React, { useState } from 'react'
import {
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
} from 'antd'
import { connect } from 'react-redux'
import { useAsyncEffect } from 'ahooks'
import { querySubContractOptions } from '@/services/cp-manager/sub-contract-condition'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'

const FormItem = Form.Item
const { TextArea } = Input
const { Option } = Select

const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}

const Details = (props) => {
  const { details, eventPointWrite, roles } = props
  const [form] = Form.useForm()
  const [subContractOptions, setSubContractOptions] = useState([])

  useAsyncEffect(async () => {
    if (details?.epNo) {
      let res = await querySubContractOptions({ epNo: details.epNo })
      if (res.code === '0') {
        setSubContractOptions(res.body || [])
      }
    }
  }, [details?.epNo])

  return (
    <div>
      <Form
        form={form}
        {...layout}
        initialValues={{
          ...details,
        }}
      >
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}
              >
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  disabled
                >
                  {eventPointWrite?.writeList?.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="关联子契约:"
                name="subContractNo"
                rules={[{ required: true, message: '请选择关联子契约' }]}
              >
                <Select
                  placeholder="请选择子契约"
                  showSearch
                  optionFilterProp="children"
                  disabled
                >
                  {subContractOptions.map((item) => {
                    return (
                      <Option key={item.configNo} value={item.configNo}>
                        {item.name || item.configNo}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="优先级:"
                name="priority"
                rules={[{ required: true, message: '请输入优先级' }]}
              >
                <InputNumber
                  placeholder="请输入优先级"
                  min={1}
                  max={1000}
                  precision={0}
                  style={{ width: '100%' }}
                  disabled
                  title="数字越小优先级越高，限制范围为1-1000"
                />
              </FormItem>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={16}>
              <FormItem
                label="条件表达式:"
                name="conditionExpression"
                labelCol={{ span: 4 }}
                wrapperCol={{ span: 20 }}
                rules={[{ required: true, message: '请输入条件表达式' }]}
              >
                <TextArea
                  placeholder="请输入条件表达式"
                  rows={4}
                  disabled
                />
              </FormItem>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <FormItem label="备注:" name="remark">
                <TextArea placeholder="请输入备注" rows={4} disabled />
              </FormItem>
            </Col>
          </Row>
        </Card>
      </Form>
      <div>
        <CommonHistoryList
          historyType="SUB_CONTRACT_CONDITION"
          ruleNo={details?.conditionNo}
          editAuth={isCanOption(roles, ['sub_contract_condition:edit'])}
        />
      </div>
    </div>
  )
}

function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect },
  } = state.common
  return { eventPointSelect }
}

export default connect(mapStateToProps)(Details)
