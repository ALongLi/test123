import React from 'react'

import MyBasePage, { MyHocPage } from '@/components/MyBasePage'

import { getEnv } from '@/util'
import { getFetchUrl } from '@/config'

import { Button, Input, message, Select, Checkbox } from 'antd';
import { SettingOutlined, PlusOutlined } from '@ant-design/icons';
import { SelectView, TableView, ModalView, ConfirmView, WarningView, ProTableView, CheckBoxView } from '@/components/index'

import { bizListColumns } from '@/model/basicconfig/bizTable'
import { isCanOption } from '@/util/member'

import './biz.scss'
import './biz.ctc.css'

const { TextArea } = Input;

/**
 * @description Biz Management of Home Page
 * @author ziqian.wang 
 * @since 2021/6/7
 */
@MyHocPage
export default class Biz extends MyBasePage {

    static menuRule = ["base_configs:view"]
    pageName = "biz"

    MyModalRef = React.createRef()

    saveBizParam = { bizName: '', bizNo: '', memo: '' }

    state = {
        modalViewType: 'add',
        bizColumns: [],
        bizList: [],
        basicConfigEditRule: false,
        basicConfigDeleteRule: false
    }

    constructor(props) {
        super(props);
    }

    // init
    async getInitialState(ctx) {
        let basicConfig = await this.getQConfig('basicConfig', ctx);
        const { bizColumns } = bizListColumns(false)
        const env = getEnv(ctx.req)
        return {
            title: "业务线",
            basicConfig,
            bizColumns,
            env
        }
    }

    componentDidMount = async () => {
        const { basicConfig, env } = this.state
        let bizList = await this.getBizList()
        let basicConfigEditRule = isCanOption(this.props.userInfo.roles, JSON.parse(basicConfig.basicConfigEditRule))
        let basicConfigDeleteRule = isCanOption(this.props.userInfo.roles, JSON.parse(basicConfig.basicConfigDeleteRule))
        const { bizColumns } = bizListColumns(basicConfigEditRule, basicConfigDeleteRule)
        this.setState({
            bizList,
            basicConfigEditRule,
            basicConfigDeleteRule,
            bizColumns
        })
    }

    getBizList = async () => {
        let bizRes = await this.fetchData({ url: 'biz/getBizList', method: 'GET' })
        bizRes.body.bizList.map(item => {
            item.key = item.bizNo
        })
        return bizRes.body.bizList
    }

    onAdd = async () => {
        this.setState({
            modalViewType: 'add',
        })
        this.MyModalRef.current.show()
    }

    onSaveBizParamChange = (val, type) => {
        this.saveBizParam[type] = val
    }

    refresh = async () => {
        this.saveBizParam = { bizName: '', bizNo: '', memo: '' }
        this.MyModalRef.current.hide()
        let bizList = await this.getBizList()
        this.setState({
            bizList
        })
    }

    onCreate = () => {
        const { bizNo, bizName } = this.saveBizParam
        let errTitle = []

        if (!bizNo || bizNo.trim().length > 20) {
            errTitle.push(<div>业务线数字编号长度不能超过20</div>)
        }
        if (!bizNo || bizNo.replace(/\s/g, '').length === 0) {
            errTitle.push(<div>业务线数字编号不能为空</div>)
        }
        if (!bizNo || bizName.trim().length > 20) {
            errTitle.push(<div>业务线名称长度不能超过20</div>)
        }
        if (!bizName || bizName.replace(/\s/g, '').length === 0) {
            errTitle.push(<div>业务线名称不能为空</div>)
        }
        if (bizNo && !/^[0-9]+$/.test(bizNo)) {
            errTitle.push(<div>业务线编号必须为数字</div>)
        }

        if (errTitle.length > 0) {
            WarningView({
                'title': '警告:缺少必填项',
                'content': <div className="mt20">
                    {errTitle}
                </div>
            })
            return;
        }
        this.saveBiz()
    }

    saveBiz = async () => {
        const { modalViewType } = this.state
        let addModel = this.saveBizParam
        let saveUrl = modalViewType === 'add' ? 'biz/addBiz' : 'biz/updateBiz'
        let title = modalViewType === 'add' ? '业务线添加' : '业务线修改'
        const result = await this.fetchData({ url: saveUrl, param: addModel })
        WarningView({
            'title': title,
            'content': <>
                <div dangerouslySetInnerHTML={{ __html: result.message }} />
            </>,
            afterClose: () => {
                if (result.code == '0') {
                    this.MyModalRef.current.hide()
                    this.refresh()
                }
            }
        })
    }

    onRowClick = async (record, event) => {
        let target = event.target
        if (target.className != 'lookrow') {
            return
        }

        if (target.name === 'edit') {
            Object.keys(this.saveBizParam).forEach(key => {
                this.saveBizParam[key] = record[key]
            })

            this.setState({
                modalViewType: target.name
            })

            this.MyModalRef.current.show()
        } else if (target.name === 'delete') {
            ConfirmView({
                'title': '删除',
                'content': <>
                    <div>确认删除当前业务线?</div>
                </>,
                'onOk': () => { this.deleteByBizNo(record.bizNo) }
            })
        }
    }

    deleteByBizNo = async (bizNo) => {
        let result = await this.fetchData({ url: `biz/delete/${bizNo}`, method: 'GET' })
        if (result.code == '0') {
            message.success("业务线已删除")
        } else {
            message.error(`${result.message}`)
        }
        this.refresh()
    }

    renderModalView = () => {
        const { modalViewType } = this.state
        let childElem
        if (modalViewType === 'add') {
            childElem = <ModalView title={'业务线添加'} width={'40%'} ref={this.MyModalRef} onOk={this.onCreate} >
                <div className="df mb20 aic">
                    <div className="fwb w20b fs15">业务线名称：</div>
                    <Input className="w78b" onChange={e => this.onSaveBizParamChange(e.target.value, "bizName")} />
                    <span className="ml5 cFF0000">*</span>
                </div>
                <div className="df mb20 aic">
                    <div className="fwb w20b fs15">业务线数字编号：</div>
                    <Input className="w78b" onChange={e => this.onSaveBizParamChange(e.target.value, "bizNo")} />
                    <span className="ml5 cFF0000">*</span>
                </div>
                <div className="df mb20 aic">
                    <div className="fwb w20b fs15">备注：</div>
                    <TextArea className="w78b" onChange={e => this.onSaveBizParamChange(e.target.value, "memo")} />
                </div>
            </ModalView>
        } else if (modalViewType === 'edit') {
            childElem = <ModalView title={'业务线修改'} width={'40%'} ref={this.MyModalRef} onOk={this.onCreate} >
                <div className="df mb20 aic">
                    <div className="fwb w20b fs15">业务线名称：</div>
                    <Input className="w78b" onChange={e => this.onSaveBizParamChange(e.target.value, "bizName")} defaultValue={this.saveBizParam.bizName} />
                    <span className="ml5 cFF0000">*</span>
                </div>
                <div className="df mb20 aic">
                    <div className="fwb w20b fs15">业务线数字编号：</div>
                    <Input className="w78b" defaultValue={this.saveBizParam.bizNo} disabled />
                </div>
                <div className="df mb20 aic">
                    <div className="fwb w20b fs15">备注：</div>
                    <TextArea className="w78b" onChange={e => this.onSaveBizParamChange(e.target.value, "memo")} defaultValue={this.saveBizParam.memo} />
                </div>
            </ModalView>
        }

        return childElem
    }

    render() {
        const { bizColumns, bizList, basicConfigEditRule } = this.state
        return (
            <div>
                <span className="c697882 fs22 mb20">业务线管理</span>
                <div className="p24 bgcfff search">
                    <div className="df jcsb title">
                        <div className="fs16 fwb"><SettingOutlined /> 业务线管理</div>
                    </div>
                    {basicConfigEditRule &&
                        <Button type="primary" className="mt20" onClick={this.onAdd} >新建业务线<PlusOutlined /></Button>
                    }
                    <ProTableView columns={bizColumns} dataSource={bizList} onRowClick={this.onRowClick} />
                </div>
                {this.renderModalView()}
            </div>
        )
    }
}