/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-4
 * @LastEditors: zhenwangYang
 * @Description: 场景管理
 */
import { Expression } from '@/components/index'
import { fuzzyQueryAttribute, saveBasicInfo } from '@/services/cp-manager'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import {
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
} from 'antd'
import { useRef, useState } from 'react'
import { connect, useSelector } from 'react-redux'

import AuthWrapper from '@/components/AuthWrapper/index'
import { getAllDomains } from '@/services/userGroup'
import { useAsyncEffect } from 'ahooks'
import './index.scss'
import GraphView from '@/components/Graph2'
import { debounce } from 'lodash-es'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 2 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 22 },
    sm: { span: 22 },
  },
}
const { Option } = Select
const { TextArea } = Input

const Details = (props) => {
  const { details, eventPointWrite, type, goto, ruleNo, ruleVersion } = props
  const myGraphRef = useRef()

  const [teamRiskDomainSelect, setTeamRiskDomainSelect] = useState([])
  const webSite = useSelector(({ common }) => common.webSite)
  const [form] = Form.useForm()

  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        // type: 'BASIC',
        queryCategory: false,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }
  /**
   * 保存
   * @param {*} values
   */
  const submit = async (values) => {
    await handleSubmit(values)
  }
  const handleSubmit = async (values) => {
    const graphData = await myGraphRef.current.getGraphData()

    if (graphData?.code === '0') {
      let res = await saveBasicInfo({
        ...values,
        identifyCondition: convertExpressionToStr(values?.identifyCondition),
        id: details?.id,
        cacheConditionExpression: graphData?.graphJSON,
      })
      // Loading.hide()
      if (res.code === '0') {
        message.success('保存成功')
        goto('/cp-manager/scene-manage')
      }
      return res
    } else {
      Modal.warning({
        title: '配置信息错误',
        content: <div className={'notices'}>{graphData?.message.join('\n\r')}</div>,
      })
    }
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
  }

  useAsyncEffect(async () => {
    const { body } = await getAllDomains()
    setTeamRiskDomainSelect(body)
  }, [])
  return (
    <div>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          cacheKeys: details?.cacheKeys || [],
          riskDomain: details?.riskDomain || [],
          identifyCondition: convertStrToExpression(details?.identifyCondition),
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select
                  placeholder="只能搜索不能录入"
                  showSearch
                  disabled={type === 'view' || type === 'edit'}>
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
                label="场景中文名:"
                name="sceneName"
                rules={[{ required: true, message: '请输入场景中文名' }]}>
                <Input placeholder="请输入场景中文名" disabled={type === 'view'} />
              </FormItem>

              <FormItem label="场景版本:" name="sceneVersion" hidden>
                <Input placeholder="场景版本" hidden />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="场景英文名:"
                name="sceneCode"
                rules={[
                  { required: true, message: '请输入场景英文名' },
                  // { validator: checkQualified },
                ]}>
                <Input
                  placeholder="请输入场景英文名"
                  disabled={type === 'view' || type === 'edit'}
                />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="优先级:"
                name="priority"
                rules={[{ required: true, message: '请输入优先级' }]}>
                <InputNumber
                  placeholder="请输入优先级"
                  disabled={type === 'view'}
                  min={1}
                  max={1000}
                  precision={0}
                  style={{ width: '100%' }}
                  title="数字越小优先级越高，限制范围为1-1000"
                />
              </FormItem>
            </Col>
            <AuthWrapper auth="B00000158">
              <Col span={8}>
                <FormItem
                  label="站点:"
                  name="website"
                  // rules={[{ required: true, message: '请选择' }]}
                >
                  <Select
                    showSearch
                    placeholder="请选择"
                    // disabled={type === 'view' || type === 'edit'}
                    options={webSite.list}></Select>
                </FormItem>
              </Col>
            </AuthWrapper>
            <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomain"
                {...formItemLayout2}
                rules={[{ required: true, message: '请选择风险域!' }]}>
                <Checkbox.Group disabled={type === 'view'}>
                  {teamRiskDomainSelect.map((item, i) => {
                    if (item.domainVos?.length) {
                      return (
                        <div key={i} className="item_row">
                          <span className="item_lable">{item.teamName}:</span>
                          <Row gutter={16}>
                            {item.domainVos.map((item) => {
                              return (
                                <Col span={4} key={item.domainCode}>
                                  <Checkbox value={item.domainCode}>{item.domainName}</Checkbox>
                                </Col>
                              )
                            })}
                          </Row>
                        </div>
                      )
                    } else {
                      return null
                    }
                  })}
                </Checkbox.Group>
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem label="备注:" name="remark">
                <TextArea
                  placeholder="请输入"
                  disabled={type === 'view'}
                  rows={4}
                  maxLength={256}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="场景缓存">
          <FormItem
            label="缓存key:"
            name="cacheKeys"
            {...formItemLayout2}
            // rules={[{ required: true, message: '请选择' }]}
          >
            <Select
              showSearch
              onSearch={(val) => {
                debounce(handleSearch(val), 300)
              }}
              // onSelect={handleSelect}
              notFoundContent={null}
              filterOption={false}
              placeholder="请输入选择"
              allowClear
              mode="multiple">
              {optionsList.map((item) => (
                <Option
                  key={item.code}
                  className={
                    item.nodeType === 'CATEGORY' ? 'item_class' : ''
                  }>{`${item.code} | ${item?.name}`}</Option>
              ))}
            </Select>
          </FormItem>
          <FormItem
            label="缓存条件:"
            name="cacheConditionExpression"
            {...formItemLayout2}
            // rules={[{ required: true, message: '请选择' }]}
          >
            <GraphView
              ref={myGraphRef}
              graphRef={myGraphRef}
              id="graph-strategy"
              configNo={ruleNo}
              configVersion={ruleVersion}
              configType="sceneCache"
              graphData={details?.cacheConditionExpression || ''}
              highlightID={[]}
              isRuleFlag
            />
          </FormItem>
        </Card>
        <Card title="场景识别">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="identifyCondition" type={type} />
          </FormItem>
          {type === 'edit' && (
            <Row gutter={16}>
              <Col span={8}>
                <FormItem
                  label="变更描述"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          )}
        </Card>

        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              提交
            </Button>
            <Button
              onClick={() => {
                goto('/cp-manager/scene-manage')
              }}>
              关闭
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect }
}
export default connect(mapStateToProps)(Details)
