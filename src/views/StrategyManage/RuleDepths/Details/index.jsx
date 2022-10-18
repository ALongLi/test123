import React, { useState, useCallback, useEffect, useRef } from 'react'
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
  Table,
} from 'antd'
import { connect } from 'react-redux'
// import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { saveFastRule, queryEnableDeepRuleByDomain } from '@/services/strategy-manage/rule-depths'
import { checkQualified } from '@/utils/common'
import styles from './index.module.scss'
// import { useSetState } from 'ahooks'
const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 9 },
    lg: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    lg: { span: 10 },
  },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 9 },
    lg: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 24 },
    lg: { span: 18 },
  },
}
// const { Option } = Select
const { TextArea } = Input
const Details = (props) => {
  const { details, goto, type = 'add' } = props
  const [dataSource, setDataSource] = useState([])
  const [options, setOptions] = useState([])
  const [form] = Form.useForm()

  useEffect(() => {
    ;(async () => {
      let res = await queryEnableDeepRuleByDomain()
      if (res.code === '0') {
        console.log(res.body, 'res.body')

        setOptions(
          res.body.map((item) => ({
            ...item,
            label: item.ruleNo + '--' + item.ruleDesc,
            value: item.ruleNo,
          }))
        )
      }
      if (type !== 'add') {
        setDataSource(details?.deepRules)
        form.setFieldsValue({
          deepRuleNos: details?.deepRules.map((item) => item.ruleNo) || [],
        })
      }
    })()
  }, [])

  const columns = [
    {
      title: '深度规则名称',
      dataIndex: 'ruleNo',
    },
    {
      title: '深度规则描述',
      dataIndex: 'ruleDesc',
    },
    {
      title: '风险分',
      dataIndex: 'riskLevel',
    },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
      render: (_) => {
        return (
          <>
            {Array.isArray(_)
              ? _.map((item) => (
                  <div color="blue" key={item}>
                    {item}
                  </div>
                ))
              : _}
          </>
        )
      },
    },
    {
      title: '操作',
      key: 'option',
      width: 60,
      render: (_, record) => {
        return [
          <>
            <a
              key="edit"
              href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          </>,
        ]
      },
    },
  ]
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let res = await saveFastRule({
      ...values,
      id: type === 'edit' ? details?.id : null,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/rule-depths')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }

  // 规则被选中时
  const handleChange = (val) => {
    console.log(val)

    const selectedList = options.filter((item) => val.includes(item.value))
    console.log(selectedList, 'selectedList')

    setDataSource(selectedList)
  }
  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="深度规则集名称:"
                name="ruleSetNo"
                rules={[
                  { required: true, message: '请输入深度规则集名称' },
                  { validator: checkQualified },
                ]}>
                <Input placeholder="请输入深度规则集名称" disabled={type === 'edit'} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="深度规则集描述:"
                name="ruleSetDesc"
                rules={[{ required: true, message: '请输入深度规则集描述' }]}>
                <Input placeholder="请输入深度规则集中文名,如:规则" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="深度规则集备注:" name="remark">
                <TextArea placeholder="请输入深度规则集备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <Col span={24}>
            <FormItem
              label="深度规则选择:"
              name="deepRuleNos"
              // labelAlign={'left'}
              // labelCol={{}}
              rules={[{ required: true, message: '请选择规则' }]}>
              <Select
                mode="multiple"
                showArrow
                placeholder="请选择规则"
                optionFilterProp="label"
                options={options}
                onChange={handleChange}
                allowClear></Select>
            </FormItem>
          </Col>
          <Col span={24}>
            <FormItem label="已选列表:" {...formItemLayout}>
              <Table dataSource={dataSource} columns={columns}></Table>
            </FormItem>
          </Col>
        </Card>
        {type === 'edit' && (
          <Card>
            <Col span={24}>
              <FormItem
                labelCol={{}}
                label="变更描述:"
                name="comment"
                rules={[{ required: true, message: '请输入变更描述' }]}>
                <TextArea placeholder="请输入备注" rows={4} maxLength={2560} />
              </FormItem>
            </Col>
          </Card>
        )}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/strategy-manage/rule-depths')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    ruleCategoryList: { treeData },
    decisionCodeList: { treeData: treeDataDecision },
  } = state.common
  return { treeData, treeDataDecision }
}
export default connect(mapStateToProps)(Details)
