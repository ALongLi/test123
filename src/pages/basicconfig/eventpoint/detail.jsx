/*
 * @Author: ziqian.wang
 * @Date: 2021/6/2
 * @LastEditTime: 2022-10-21
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'

import { getEnv } from '@/utils'
import { getFetchUrl } from '@/config/serviceUrl'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'

import {
  Button,
  Input,
  message,
  Select,
  Typography,
  Form,
  Divider,
  Modal,
  Checkbox,
  Row,
  Col,
} from 'antd'
import {
  // SelectView,
  ConfirmView,
  WarningView,
  ProTableView,
  CheckBoxView,
  SelectView,
} from '@/components/index'

import { eventPointListColumns } from '@/model/basicconfig/eventPointTable'
import { getCpPre } from '@/config/cpConfig'

import './detail.scss'
import AuthWrapper from '@/components/AuthWrapper/index'
import { getAllRiskDomains } from '@/services/common'

const { Option } = Select
const { TextArea } = Input
const { Title } = Typography

@MyHocPage
export default class CreateEventPoint extends MyBasePage {
  static menuRule = ['base_configs:edit']
  pageName = 'event-point'
  formRef = React.createRef()

  // the params of sreach
  // traceLogStatus: 0 - 启用, 1 - 启用10mins, 2 - 启用30mins, 3 - 启用1hour, 4 - 启用1天, 6 - 禁用
  eventPointParam = {
    epNo: '',
    epName: '',
    bizNo: '',
    memo: '',
    traceLogStatus: 0,
    ruleDeps: false,
    forbiddenOldRule: false,
    enabled: true,
    bizRoleList: [],
    forbiddenDataProxy: false,
    forbiddenPreRule: false,
    dataProxyWhiteList: '',
    forbiddenCreditIndex: true,
    forbiddenDES: true,
    forbiddenFactProperty: true,
    tripBackflow: true,
  }
  cpPrefix = getCpPre()
  state = {
    actionType: 'add',
    bizRoleGroupCheckBox: [],
    functionDisableCheckBox: [],
    oldEpNo: '',
    oldEventPoint: {},
    domainList: [],
    eventPointDeleteInfoTable: [],
    eventPointDeleteInfoList: [], // 接入点禁用失败提示信息列表
  }
  async componentDidMount() {
    const { searchParams } = this.props
    const actionType = searchParams.get('type')
    const oldEpNo = searchParams.get('epNo')
    const env = getEnv()
    const { epColumns, functionDisableTable, eventPointDeleteInfoTable } = eventPointListColumns(
      env,
      false,
      this.props.userInfo.roles
    )
    console.log('epColumns--', epColumns, eventPointDeleteInfoTable)
    const oldEventPoint = actionType === 'edit' ? await this.getEventPoint(oldEpNo) : {}
    const oldUrl = getFetchUrl('eventPoint')
    this.getCreateParamFromEventPoint(oldEventPoint, actionType)
    let bizSelect = await this.getBizSelect()
    if (actionType === 'edit') {
      // 修改时，需要reset参数
      this.beforeEdit(oldEventPoint, functionDisableTable)
    }
    this.formRef?.current?.setFieldsValue({
      ...oldEventPoint,
      bizRoleList: oldEventPoint.bizRoleMap?.riskDomainW || [],
      // 存量数据没有该字段时按默认启用展示
      tripBackflow: oldEventPoint.tripBackflow ?? true,
    })
    const { body } = await getAllRiskDomains()
    this.setState({
      bizSelect,
      actionType,
      oldEpNo,
      oldEventPoint,
      epColumns,
      oldUrl,
      domainList: body,
      functionDisableCheckBox: functionDisableTable,
      eventPointDeleteInfoTable,
    })
  }

  beforeEdit = (oldEventPoint, functionDisableTable) => {
    // 初始化功能禁用是否被选择
    functionDisableTable[0].defaultChecked = oldEventPoint.forbiddenDataProxy
    functionDisableTable[1].defaultChecked = oldEventPoint.forbiddenPreRule
    functionDisableTable[2].defaultChecked = oldEventPoint.forbiddenCreditIndex
    functionDisableTable[3].defaultChecked = oldEventPoint.forbiddenDES
    functionDisableTable[4].defaultChecked = oldEventPoint.forbiddenFactProperty
    functionDisableTable[5].defaultChecked = oldEventPoint.forbiddenVariablesPublisher
  }

  getCreateParamFromEventPoint = (eventpoint, actionType) => {
    if (actionType === 'add') {
      return
    }
    Object.keys(this.eventPointParam).forEach((key) => {
      if (eventpoint[key] != undefined) {
        this.eventPointParam[key] = eventpoint[key]
      }
    })
    if (eventpoint['bizRoleMap'] && eventpoint['bizRoleMap']['riskDomainW']) {
      this.eventPointParam['bizRoleList'] = eventpoint['bizRoleMap']['riskDomainW']
    }
    return this.eventPointParam
  }

  getEventPoint = async (epNo) => {
    let eventPointRes = await this.fetchData({ url: 'ep/getEventPoint/' + epNo, method: 'GET' })
    if (eventPointRes.code != '0') {
      return {}
    }
    return eventPointRes.body
  }
  //  围栏京东部署去掉业务线
  getBizSelect = async () => {
    let bizList = await this.fetchData({ url: 'ep/getBizList', method: 'GET' })
    let bizSelect = []
    bizList.body.forEach((item) => {
      bizSelect.push({ key: item.bizNo, value: item.bizNo, desc: `${item.bizNo}-${item.bizName}` })
    })

    return bizSelect
  }

  onBizRoleListCheckBoxChange = (val) => {
    this.eventPointParam.bizRoleList = val || []
    // debugger
    // const index = this.eventPointParam.bizRoleList
    // if (event.target.checked && index === -1) {
    //   this.eventPointParam.bizRoleList.push(val)
    // } else if (!event.target.checked && index != -1) {
    //   this.eventPointParam.bizRoleList.splice(index, 1)
    // }
  }

  onFunctionCheckBoxChange = (event, type) => {
    this.eventPointParam[type] = event.target.checked
  }

  onEventPointParamChange = (val, type) => {
    this.eventPointParam[type] = val
    if (type == 'bizNo') {
      this.setState({})
    }
  }

  onAdd = () => {
    const { actionType } = this.state
    const actionType_zh = actionType === 'add' ? '新建' : '更新'
    ConfirmView({
      title: `${actionType_zh}接入点`,
      content: (
        <>
          <div>确认{actionType_zh}当前接入点?</div>
        </>
      ),
      onOk: () => {
        this.saveEp()
      },
    })
  }

  saveEp = async () => {
    const { actionType } = this.state
    const url = actionType === 'add' ? 'ep/saveEventPoint' : 'ep/updateEventPoint'
    // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    const result = await this.fetchData({ url: url, param: this.eventPointParam, loading: true })
    // Loading.hide()
    if (result.code == '0') {
      message.success('保存成功！')
      // location.href = '/basicconfig/eventpoint/eventpoint'
      this.props.goto('/basicconfig/eventpoint')
    } else {
      if (result.body) {
        let eventPointDeleteInfoList = result.body
        this.updateDisableInfoModal(eventPointDeleteInfoList, true)
      } else {
        WarningView({
          title: '添加失败',
          content: (
            <>
              <div>{`失败原因: ${result.message}`}</div>
            </>
          ),
        })
      }
    }
  }

  updateDisableInfoModal = (eventPointDeleteInfoList, isInfoModalVisible) => {
    this.setState({
      eventPointDeleteInfoList,
      isInfoModalVisible: true,
    })
  }

  closeDisableInfoModal = () => {
    this.setState({
      isInfoModalVisible: false,
    })
  }

  renderModalView = () => {
    const { eventPointDeleteInfoTable, eventPointDeleteInfoList, isInfoModalVisible } = this.state
    let childElem = (
      <Modal
        title="接入点下有启用的规则，不可禁用 ！"
        cancelText="关闭"
        okText="确定"
        open={isInfoModalVisible}
        onOk={this.closeDisableInfoModal}
        onCancel={this.closeDisableInfoModal}
        width={1000}>
        <ProTableView
          columns={eventPointDeleteInfoTable}
          dataSource={eventPointDeleteInfoList}
          isShowHeaderTitle={false}
          toolBarRender={false}
        />
      </Modal>
    )
    return childElem
  }

  render() {
    const { functionDisableCheckBox, actionType, oldEventPoint, bizSelect, domainList } = this.state

    return (
      <div>
        {/* <span className="c697882 fs22">{actionType === 'add' ? '保存' : '更新'}接入点</span> */}
        <div className="p24 bg-#fff mt20">
          <Form labelCol={{ span: 2 }} wrapperCol={{ span: 22 }} name="basic" ref={this.formRef}>
            <Title level={5}>接入点管理</Title>
            <Divider />

            <div className="pl35 pr35">
              <Form.Item
                label="接入点编号："
                name="epNo"
                rules={[
                  { required: true, whitespace: true, message: '请输入接入点编号!' },
                  { pattern: /^[0-9]{0,10}$/, message: '接入点编号长度不能超过10位，只能是数字！' },
                ]}
                initialValue={actionType === 'edit' ? oldEventPoint['epNo'] : ''}>
                <Input
                  addonBefore={
                    actionType === 'add'
                      ? window.tenantAndDomain?.rsk_tenant_id == 'finance'
                        ? 'CP' + this.eventPointParam.bizNo
                        : '' + this.eventPointParam.bizNo
                      : ''
                  }
                  disabled={actionType === 'edit'}
                  onChange={(e) => this.onEventPointParamChange(e.target.value, 'epNo')}
                />
              </Form.Item>

              <Form.Item
                label="接入点名称："
                name="epName"
                rules={[{ required: true, whitespace: true, message: '请输入接入点名称!' }]}
                initialValue={actionType === 'edit' ? oldEventPoint['epName'] : ''}>
                <Input onChange={(e) => this.onEventPointParamChange(e.target.value, 'epName')} />
              </Form.Item>

              <Form.Item
                label="所属业务线："
                name="bizNo"
                rules={[{ required: true }]}
                disabled={actionType === 'edit'}
                initialValue={
                  actionType === 'edit'
                    ? `${oldEventPoint['bizNo']}-${oldEventPoint['biz']?.bizName}`
                    : ''
                }
                wrapperCol={{ span: 9 }}>
                <SelectView
                  loading={bizSelect ? false : true}
                  allowClear={false}
                  option={bizSelect || []}
                  onChange={(val) => this.onEventPointParamChange(val, 'bizNo')}
                />
              </Form.Item>

              <Form.Item
                label="备注："
                name="memo"
                initialValue={actionType === 'edit' ? oldEventPoint['memo'] : ''}>
                <TextArea
                  rows={3}
                  onChange={(e) => this.onEventPointParamChange(e.target.value, 'memo')}
                />
              </Form.Item>

              {/* 去掉 */}
              {/* <Form.Item
                label="Trace Log："
                name="traceLogStatus"
                wrapperCol={{ span: 9 }}
                initialValue={actionType === 'edit' ? oldEventPoint['traceLogStatus'] : 0}>
                <Select
                  className="w40b"
                  onChange={(val) => this.onEventPointParamChange(val, 'traceLogStatus')}>
                  <Option key="traceLogStatus0" value={0}>
                    启用
                  </Option>
                  <Option key="traceLogStatus1" value={1}>
                    启用10分钟
                  </Option>
                  <Option key="traceLogStatus2" value={2}>
                    启用30分钟
                  </Option>
                  <Option key="traceLogStatus3" value={3}>
                    启用1小时
                  </Option>
                  <Option key="traceLogStatus4" value={4}>
                    启用1天
                  </Option>
                  <Option key="traceLogStatus6" value={6}>
                    禁用
                  </Option>
                </Select>
              </Form.Item>

              <AuthWrapper auth="B00000142">
                <Form.Item
                  label="支持依赖规则："
                  name="ruleDeps"
                  wrapperCol={{ span: 9 }}
                  initialValue={actionType === 'edit' ? oldEventPoint['ruleDeps'] : false}>
                  <Select onChange={(val) => this.onEventPointParamChange(val, 'ruleDeps')}>
                    <Option key="ruleDepsEnable" value={true}>
                      启用
                    </Option>
                    <Option key="ruleDepsDisable" value={false}>
                      禁用
                    </Option>
                  </Select>
                </Form.Item>
              </AuthWrapper>

              <Form.Item
                label="策略类型："
                name="forbiddenOldRule"
                wrapperCol={{ span: 9 }}
                initialValue={actionType === 'edit' ? oldEventPoint['forbiddenOldRule'] : false}>
                <Select onChange={(val) => this.onEventPointParamChange(val, 'forbiddenOldRule')}>
                  <Option key="FRAUD" value={false}>
                    反欺诈策略
                  </Option>
                  <Option key="CONSUMER_FINANCE" value={true}>
                    消金策略流
                  </Option>
                </Select>
              </Form.Item> */}

              <Form.Item
                label="是否启用："
                name="enabled"
                wrapperCol={{ span: 9 }}
                initialValue={actionType === 'edit' ? oldEventPoint['enabled'] : true}>
                <Select onChange={(val) => this.onEventPointParamChange(val, 'enabled')}>
                  <Option key="enable" value={true}>
                    启用
                  </Option>
                  <Option key="disable" value={false}>
                    禁用
                  </Option>
                </Select>
              </Form.Item>

              {this.props.tenantDomain?.rsk_tenant_id === 'finance' && (
                <Form.Item
                  label="Trip验证回流："
                  name="tripBackflow"
                  wrapperCol={{ span: 9 }}
                  tooltip="控制该接入点的 trip 流量是否回流验证，默认启用"
                  initialValue={actionType === 'edit' ? oldEventPoint['tripBackflow'] : true}>
                  <Select onChange={(val) => this.onEventPointParamChange(val, 'tripBackflow')}>
                    <Option key="tripBackflowEnable" value={true}>
                      启用
                    </Option>
                    <Option key="tripBackflowDisable" value={false}>
                      不启用
                    </Option>
                  </Select>
                </Form.Item>
              )}
            </div>

            <Title level={5} className="mt30">
              权限管理
            </Title>
            <Divider />

            <div className="pl35 pr35">
              <Form.Item label="关联风险域：" name="bizRoleList">
                <Checkbox.Group
                  style={{ width: '100%' }}
                  onChange={this.onBizRoleListCheckBoxChange.bind(this)}>
                  <Row>
                    {domainList?.map(({ key, value }) => {
                      return (
                        <Col span={6} key={key}>
                          <Checkbox value={key}>{value}</Checkbox>
                        </Col>
                      )
                    })}
                  </Row>
                </Checkbox.Group>
              </Form.Item>

              {/* <AuthWrapper auth="B00000250">
                <Form.Item label="功能禁用：" name="functionDisable">
                  <CheckBoxView
                    options={functionDisableCheckBox || []}
                    cols={4}
                    span={6}
                    onChange={this.onFunctionCheckBoxChange.bind(this)}
                  />
                </Form.Item>
                <Form.Item
                  label="DataProxy白名单："
                  name="dataProxyWhiteList"
                  initialValue={actionType === 'edit' ? oldEventPoint['dataProxyWhiteList'] : ''}>
                  <TextArea
                    rows={4}
                    onChange={(e) =>
                      this.onEventPointParamChange(e.target.value, 'dataProxyWhiteList')
                    }
                  />
                </Form.Item>
              </AuthWrapper> */}

              <Form.Item className="mt50" wrapperCol={{ offset: 10 }}>
                <Button
                  onClick={() => {
                    this.props.goto('/basicconfig/eventpoint')
                  }}>
                  返回列表页
                </Button>
                <Button type="primary" className="ml20" onClick={this.onAdd}>
                  {actionType === 'add' ? '保存' : '更新'}接入点
                </Button>
              </Form.Item>
            </div>
          </Form>
          {this.renderModalView()}
        </div>
      </div>
    )
  }
}
