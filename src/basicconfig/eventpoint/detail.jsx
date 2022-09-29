import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/MyBasePage'
;
import { getEnv } from '@/util'
import { getFetchUrl } from '@/config'
import Loading from "@ctrip/nfes-ui/lib/components/Loading"

import { Button, Input, message, Select, Typography, Checkbox, Form, Row, Col, Divider, Modal } from 'antd';
import { SelectView, TableView, ModalView, ConfirmView, WarningView, ProTableView, CheckBoxView } from '@/components/index'

import { eventPointListColumns } from '@/model/basicconfig/eventPointTable'

import './detail.scss'
import './detail.ctc.css'

const { Option } = Select
const { TextArea } = Input;
const { Title } = Typography;

/**
 * @description EventPoints Management of Create Page
 * @author ziqian.wang 
 * @since 2021/6/2
 */
@MyHocPage
export default class CreateEventPoint extends MyBasePage {

    static menuRule = ["base_configs:edit"]
    pageName = "event-point"

    CreateEpModalRef = React.createRef()

    // the params of sreach
    // traceLogStatus: 0 - 启用, 1 - 启用10mins, 2 - 启用30mins, 3 - 启用1hour, 4 - 启用1天, 6 - 禁用
    eventPointParam = {epNo: '', epName: '', bizNo: '0001', memo: '', traceLogStatus: 0, ruleDeps: false,
    forbiddenOldRule: false, enabled: true, bizRoleList: [], forbiddenDataProxy: false, forbiddenPreRule: false, dataProxyWhiteList: '',
    forbiddenCreditIndex: true, forbiddenDES: true, forbiddenFactProperty: true}
    
    state={
        actionType: 'add',
        bizRoleGroupCheckBox: [],
        functionDisableCheckBox: [],
        oldEpNo: '',
        oldEventPoint: {},
        eventPointDeleteInfoTable: [],
        eventPointDeleteInfoList: [] // 接入点禁用失败提示信息列表
    }

    constructor(props) {
        super(props);
    }

    // init
    async getInitialState(ctx) {
        const { epColumns, functionDisableTable, eventPointDeleteInfoTable } = eventPointListColumns(ctx.req)
        const env = getEnv(ctx.req)
        const oldUrl = getFetchUrl(env, "eventPoint")
        const actionType = ctx.query.type
        const oldEpNo = ctx.query.epNo
        const oldEventPoint = await this.getEventPoint(ctx.query.epNo)
        let bizRoleGroupCheckBox = await this.getBizRoleGroupCheckBox(oldEventPoint)
        if (actionType === 'edit') {
            // 修改时，需要reset参数
            this.beforeEdit(oldEventPoint, functionDisableTable, bizRoleGroupCheckBox)
        }
        return {
            title:  '编辑接入点' ,
            epColumns,
            oldUrl,
            functionDisableCheckBox: functionDisableTable,
            actionType,
            oldEpNo,
            oldEventPoint,
            bizRoleGroupCheckBox,
            eventPointDeleteInfoTable
        }
    }

    componentDidMount = async () => {
        const { actionType, oldEpNo, oldEventPoint } = this.state
        let bizSelect = await this.getBizSelect()
        this.getCreateParamFromEventPoint(oldEventPoint, actionType)
        this.setState({
            bizSelect
        })
    }

    beforeEdit = (oldEventPoint, functionDisableTable, bizRoleGroupCheckBox) => {
        // 初始化功能禁用是否被选择
        functionDisableTable[0].defaultChecked = oldEventPoint.forbiddenDataProxy
        functionDisableTable[1].defaultChecked = oldEventPoint.forbiddenPreRule
        functionDisableTable[2].defaultChecked = oldEventPoint.forbiddenCreditIndex
        functionDisableTable[3].defaultChecked = oldEventPoint.forbiddenDES
        functionDisableTable[4].defaultChecked = oldEventPoint.forbiddenFactProperty
        functionDisableTable[5].defaultChecked = oldEventPoint.forbiddenVariablesPublisher

        // 初始化选择权限是否被选择
        const bizRuleW = oldEventPoint["bizRoleMap"]["bizRuleW"]
        if (bizRuleW && bizRuleW.length > 0) {
            bizRoleGroupCheckBox.forEach(item => {
                item.defaultChecked = bizRuleW.indexOf(item.value) != -1
            })
        }
    }

    getCreateParamFromEventPoint = (eventpoint, actionType) => {
        if (actionType === 'add') { return }
        Object.keys(this.eventPointParam).forEach(key => {
            if (eventpoint[key] != undefined) this.eventPointParam[key] = eventpoint[key]
        })
        if (eventpoint["bizRoleMap"] && eventpoint["bizRoleMap"]["bizRuleW"]) {
            this.eventPointParam["bizRoleList"] = eventpoint["bizRoleMap"]["bizRuleW"]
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

    getBizSelect = async () => {
        let bizList = await this.fetchData({ url: 'ep/getBizList', method: 'GET' })
        let bizSelect = []
        bizList.body.forEach(item => {
            bizSelect.push({ key: item.bizNo, value: item.bizNo, desc: `${item.bizNo}-${item.bizName}` })
        })

        return bizSelect
    }

    getBizRoleGroupCheckBox = async (oldEventPoint) => {
        let bizRoleGroup = await this.fetchData({ url: 'ep/getBizRoleGroup', method: 'GET' })
        if (bizRoleGroup.code != '0') {
            return []
        }
        let bizRoleGroupCheckBox = []
        bizRoleGroup.body.bizRoleGroup.forEach(item => {
            bizRoleGroupCheckBox.push({
                label: item.label,
                value: item.name,
                key: item.name,
            })
        })

        return bizRoleGroupCheckBox
    }

    onBizRoleListCheckBoxChange = (event, val) => {
        const index = this.eventPointParam.bizRoleList.indexOf(val)
        if (event.target.checked && index === -1) {
            this.eventPointParam.bizRoleList.push(val)
        } else if (!event.target.checked && index != -1) {
            this.eventPointParam.bizRoleList.splice(index, 1)
        }
    }

    onFunctionCheckBoxChange = (event, type) => {
        this.eventPointParam[type] = event.target.checked
    }

    onEventPointParamChange = (val, type) => {
        this.eventPointParam[type] = val
        if (type = 'bizNo') {
            this.setState({})
        }
    }

    onAdd = () => {
        const { actionType } = this.state
        const actionType_zh = actionType === 'add' ? '新建' : '更新'
        ConfirmView({
            'title': `${actionType_zh}接入点`,
            'content': <>
                <div>确认{actionType_zh}当前接入点?</div>
            </>,
            'onOk': () => { this.saveEp() }
        })
    }

    saveEp = async () => {
        const { actionType } = this.state
        const url = actionType === 'add' ? 'ep/saveEventPoint' : 'ep/updateEventPoint';
        Loading.show({ content: "正在处理", isShowCancel: false, needMask: true })
        const result = await this.fetchData({ url: url, param: this.eventPointParam })
        Loading.hide()
        if (result.code == '0') {
            message.success('保存成功！');
            location.href = "/basicconfig/eventpoint/eventpoint"
        } else {
            if (result.body) {
                let eventPointDeleteInfoList = result.body
                this.updateDisableInfoModal(eventPointDeleteInfoList, true)
            } else {
                WarningView({
                    'title': '添加失败',
                    'content': <>
                        <div>{`失败原因: ${result.message}`}</div>
                    </>
                })
            }
        }
    }

    updateDisableInfoModal = (eventPointDeleteInfoList, isInfoModalVisible) => {
        this.setState({
            eventPointDeleteInfoList,
            isInfoModalVisible: true
        })
    }

    closeDisableInfoModal = () => {
        this.setState({
            isInfoModalVisible: false
        })
    }

    renderModalView = () => {
        const { eventPointDeleteInfoTable, eventPointDeleteInfoList, isInfoModalVisible } = this.state
        let childElem =
            <Modal
                title="接入点下有启用的规则，不可禁用 ！"
                cancelText="关闭"
                okText="确定"
                visible={isInfoModalVisible}
                onOk={this.closeDisableInfoModal}
                onCancel={this.closeDisableInfoModal}
                width={1000}
            >
                <ProTableView columns={eventPointDeleteInfoTable} dataSource={eventPointDeleteInfoList} isShowHeaderTitle={false} toolBarRender={false} />
            </Modal>
        return childElem
    }

    render() {
        const { bizSelect, bizRoleGroupCheckBox, functionDisableCheckBox, actionType, oldEventPoint } = this.state
        return (
            <div>
                <span className="c697882 fs22">{actionType === 'add' ? '保存' : '更新'}接入点</span>
                <div className="p24 bgcfff mt20">
                    <Form
                        labelCol={{ span: 2 }}
                        wrapperCol={{ span: 22 }}
                        name="basic"
                    >
                        <Title level={5}>接入点管理</Title>
                        <Divider />

                        <div className="pl35 pr35">
                            <Form.Item
                                label="接入点编号："
                                name="epNo"
                                rules={[
                                    { required: true, whitespace: true, message: '请输入接入点编号!' },
                                    { pattern: /^[0-9]+$/, message: '接入点编号必须为数字！' }
                                ]}
                                initialValue={actionType === 'edit' ? oldEventPoint['epNo'] : ''}
                            >
                                <Input
                                    addonBefore={actionType === 'add' ? "CP" + this.eventPointParam.bizNo : ""}
                                    disabled={actionType === 'edit'}
                                    onChange={(e) => this.onEventPointParamChange(e.target.value, "epNo")}
                                />
                            </Form.Item>

                            <Form.Item
                                label="接入点名称："
                                name="epName"
                                rules={[{ required: true, whitespace: true, message: '请输入接入点名称!' }]}
                                initialValue={actionType === 'edit' ? oldEventPoint['epName'] : ''}
                            >
                                <Input onChange={(e) => this.onEventPointParamChange(e.target.value, "epName")} />
                            </Form.Item>

                            <Form.Item
                                label="所属业务线："
                                name="bizNo"
                                rules={[{ required: true }]}
                                initialValue={actionType === 'edit' ? `${oldEventPoint['bizNo']}-${oldEventPoint['biz'].bizName}` : '0001-支付'}
                                wrapperCol={{ span: 9 }}
                            >
                                <SelectView loading={bizSelect ? false : true} allowClear={false} option={bizSelect || []} onChange={(val) => this.onEventPointParamChange(val, "bizNo")} />
                            </Form.Item>

                            <Form.Item
                                label="备注："
                                name="memo"
                                initialValue={actionType === 'edit' ? oldEventPoint['memo'] : ''}
                            >
                                <TextArea rows={3} onChange={(e) => this.onEventPointParamChange(e.target.value, "memo")} />
                            </Form.Item>

                            <Form.Item
                                label="Trace Log："
                                name="traceLog"
                                wrapperCol={{ span: 9 }}
                                initialValue={actionType === 'edit' ? oldEventPoint['traceLogStatus'] : 0}
                            >
                                <Select className="w40b" onChange={(val) => this.onEventPointParamChange(val, "traceLogStatus")} >
                                    <Option key="traceLogStatus0" value={0}>启用</Option>
                                    <Option key="traceLogStatus1" value={1}>启用10分钟</Option>
                                    <Option key="traceLogStatus2" value={2}>启用30分钟</Option>
                                    <Option key="traceLogStatus3" value={3}>启用1小时</Option>
                                    <Option key="traceLogStatus4" value={4}>启用1天</Option>
                                    <Option key="traceLogStatus6" value={6}>禁用</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                label="支持依赖规则："
                                name="ruleDeps"
                                wrapperCol={{ span: 9 }}
                                initialValue={actionType === 'edit' ? oldEventPoint['ruleDeps'] : false}
                            >
                                <Select onChange={(val) => this.onEventPointParamChange(val, "ruleDeps")} >
                                    <Option key="ruleDepsEnable" value={true}>启用</Option>
                                    <Option key="ruleDepsDisable" value={false}>禁用</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                label="策略类型："
                                name="forbiddenOldRule"
                                wrapperCol={{ span: 9 }}
                                initialValue={actionType === 'edit' ? oldEventPoint['forbiddenOldRule'] : false}
                            >
                                <Select onChange={(val) => this.onEventPointParamChange(val, "forbiddenOldRule")} >
                                    <Option key="FRAUD" value={false}>反欺诈策略</Option>
                                    <Option key="CONSUMER_FINANCE" value={true}>消金策略流</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                label="是否启用："
                                name="enabled"
                                wrapperCol={{ span: 9 }}
                                initialValue={actionType === 'edit' ? oldEventPoint['enabled'] : true}
                            >
                                <Select onChange={(val) => this.onEventPointParamChange(val, "enabled")} >
                                    <Option key="enable" value={true}>启用</Option>
                                    <Option key="disable" value={false}>禁用</Option>
                                </Select>
                            </Form.Item>
                        </div>

                        <Title level={5} className="mt30">权限管理</Title>
                        <Divider />

                        <div className="pl35 pr35">
                            <Form.Item
                                label="关联团队："
                                name="bizRoleList"
                            >
                                <CheckBoxView options={bizRoleGroupCheckBox || []} cols={4} span={6} onChange={this.onBizRoleListCheckBoxChange.bind(this)} />
                            </Form.Item>

                            <Form.Item
                                label="功能禁用："
                                name="functionDisable"
                            >
                                <CheckBoxView options={functionDisableCheckBox || []} cols={4} span={6} onChange={this.onFunctionCheckBoxChange.bind(this)} />
                            </Form.Item>

                            <Form.Item
                                label="DataProxy白名单："
                                name="dataProxyWhiteList"
                                initialValue={actionType === 'edit' ? oldEventPoint['dataProxyWhiteList'] : ''}
                            >
                                <TextArea rows={4} onChange={(e) => this.onEventPointParamChange(e.target.value, "dataProxyWhiteList")} />
                            </Form.Item>

                            <Form.Item
                                className="mt50"
                                wrapperCol={{ offset: 10 }}
                            >
                                <Button href="/basicconfig/eventpoint/eventpoint">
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
