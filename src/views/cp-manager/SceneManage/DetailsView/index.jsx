/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 场景管理
 */
import AuthWrapper from '@/components/AuthWrapper/index'
import CommonHistoryList from '@/components/CommonHistoryList'
import { Expression } from '@/components/index'
import { getAllDomains } from '@/services/userGroup'
import { convertStrToExpression } from '@/utils/expression'
import { isCanOption } from '@/utils/member'
import { useAsyncEffect } from 'ahooks'
import { Card, Checkbox, Col, Form, Input, InputNumber, Row, Select } from 'antd'
import { useRef, useState } from 'react'
import { connect, useSelector } from 'react-redux'
import './index.scss'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { debounce } from 'lodash-es'
import GraphView from '@/components/Graph2'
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
  const { details, eventPointWrite, type = 'view', roles, ruleNo, ruleVersion } = props
  const myGraphRef = useRef()

  const webSite = useSelector(({ common }) => common.webSite)
  const [teamRiskDomainSelect, setTeamRiskDomainSelect] = useState([])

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
  useAsyncEffect(async () => {
    const { body } = await getAllDomains()
    setTeamRiskDomainSelect(body)
  }, [])
  const [form] = Form.useForm()
  return (
    <div>
      <Form
        form={form}
        {...layout}
        initialValues={{
          ...details,
          riskDomain: details?.riskDomain || [],
          cacheKeys: details?.cacheKeys || [],
          identifyCondition: convertStrToExpression(details?.identifyCondition),
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select placeholder="只能搜索不能录入" showSearch disabled={type === 'view'}>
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
                  // { validator: checkQualifiedCp },
                ]}>
                <Input placeholder="请输入场景英文名" disabled={type === 'view'} />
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
                    disabled={type === 'view' || type === 'edit'}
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
                  placeholder="请输入备注"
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
              disabled={type === 'view'}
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
              mode="view"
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
            <Expression title="" name="identifyCondition" type={'view'} />
          </FormItem>
        </Card>
      </Form>
      <div>
        <CommonHistoryList
          historyType="SCENE_CONTRACT"
          ruleNo={details?.sceneCode}
          editAuth={isCanOption(roles, ['scene_contract:edit', 'B00000012'])}
        />
      </div>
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
