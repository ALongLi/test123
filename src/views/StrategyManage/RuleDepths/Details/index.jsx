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
  Modal,
  Radio,
} from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { connect } from 'react-redux'
// import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { saveDeepRuleSet, queryEnableDeepRuleByDomain } from '@/services/strategy-manage/rule-depths'
import { checkQualified } from '@/utils/common'
import styles from './index.module.scss'
// import { useSetState } from 'ahooks'
const { confirm, warning } = Modal;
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
  const [visible, setVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [errorText, setErrorText] = useState('');
  const [selectedRules, setSelectedRules] = useState([]);
  /** 批量操作：add 导入至已选，remove 从已选中移除 */
  const [batchImportMode, setBatchImportMode] = useState('add');
  useEffect(() => {
    ; (async () => {
      let res = await queryEnableDeepRuleByDomain()
      if (res.code === '0') {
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
    let res = await saveDeepRuleSet({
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
    const selectedList = options.filter((item) => val.includes(item.value))
    setDataSource(selectedList)
  }
  const clearRule = () => {
    warning({
      title: '清空深度规则',
      icon: <ExclamationCircleOutlined />,
      content: '深度规则必选，清空后请重新选择',
    });
  }

  // 批量操作弹窗打开
  const handleImportClick = () => {
    setInputValue('')
    setErrorText('')
    setBatchImportMode('add')
    setVisible(true)
  }

  // 确认批量操作
  const handleModalOk = () => {
    const ruleNos = inputValue
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '')
    const uniqueRuleNos = [...new Set(ruleNos)]
    const currentRuleNoSet = new Set(dataSource.map((obj) => obj.ruleNo))

    if (batchImportMode === 'remove') {
      const notFound = uniqueRuleNos.filter(
        (ruleNo) => !options.some((option) => option.ruleNo === ruleNo)
      )
      const notInSelection = uniqueRuleNos.filter(
        (ruleNo) =>
          options.some((option) => option.ruleNo === ruleNo) &&
          !currentRuleNoSet.has(ruleNo)
      )
      if (notFound.length > 0 || notInSelection.length > 0) {
        const parts = []
        if (notFound.length > 0) {
          parts.push(`以下规则编号不存在: ${notFound.join(', ')}`)
        }
        if (notInSelection.length > 0) {
          parts.push(`以下规则未在已选列表中: ${notInSelection.join(', ')}`)
        }
        setErrorText(parts.join('；'))
        return
      }
      setErrorText('')
      const toRemove = new Set(uniqueRuleNos)
      const remaining = dataSource.filter((d) => !toRemove.has(d.ruleNo))
      setDataSource(remaining)
      form.setFieldsValue({
        deepRuleNos: remaining.map((item) => item.ruleNo),
      })
      setVisible(false)
      return
    }

    if (batchImportMode === 'add') {
      const validRuleNos = uniqueRuleNos.filter(
        (ruleNo) =>
          options.some((option) => option.ruleNo === ruleNo) &&
          !currentRuleNoSet.has(ruleNo)
      )

      const notFoundRuleNos = uniqueRuleNos.filter(
        (ruleNo) => !options.some((option) => option.ruleNo === ruleNo)
      )
      const ruleNoArray = dataSource.map((obj) => obj.ruleNo)

      if (notFoundRuleNos.length > 0) {
        setErrorText(`以下规则编号不存在: ${notFoundRuleNos.join(', ')}`)
        return
      }
      setErrorText('')
      const val = [...ruleNoArray, ...validRuleNos]
      const valUniq = [...new Set(val)]
      const selectedList = options.filter((item) => valUniq.includes(item.value))

      const soureListAll = [...selectedList]

      const soureList = [...new Set(soureListAll)]

      setDataSource(soureList)

      form.setFieldsValue({
        deepRuleNos: soureList?.map((item) => item.ruleNo),
      })
      setVisible(false)
      return
    }
  }
  return (
    <div className={styles.fmDetails}>
      <>
        <Form
          form={form}
          {...layout}
          onFinish={submit}
          initialValues={{
            ...details,
            comment: '',
          }}>
          <Card title="基础信息(深度规则集)">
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
                  <TextArea placeholder="请输入深度规则集中文名,如:规则" rows={4} maxLength={256} />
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
              <FormItem label="深度规则选择:">
                <FormItem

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
                    value={selectedRules}
                    style={{ maxHeight: '200px', overflowY: 'auto' }}
                    // onChange={(value) => setSelectedRules(value)}
                    onChange={handleChange}
                    onClear={clearRule}
                    allowClear></Select>
                </FormItem>
                <Button onClick={handleImportClick} type="primary">
                  批量操作
                </Button>
              </FormItem>
            </Col>
            <Col span={12}>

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
        <Modal
          open={visible}
          title="批量操作"
          onCancel={() => setVisible(false)}
          onOk={handleModalOk}>
          <div style={{ marginBottom: 12 }}>
            <Radio.Group
              value={batchImportMode}
              onChange={(e) => {
                setBatchImportMode(e.target.value)
                setErrorText('')
              }}>
              <Radio value="add">导入</Radio>
              <Radio value="remove">移除</Radio>
            </Radio.Group>
          </div>
          <TextArea
            placeholder={
              batchImportMode === 'remove'
                ? '请输入要从已选列表中移除的规则编号，多个编号换行分隔'
                : '请输入要导入的规则编号，多个编号换行分隔'
            }
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            rows={6}
          />
          <div style={{ color: 'red' }}>{errorText}</div>
        </Modal>
      </>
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
