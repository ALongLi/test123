import React from 'react'

import MyBasePage, { MyHocPage } from '@/components/MyBasePage'
;

import { Button, Input, DatePicker, Space, LocaleProvider } from 'antd';
import zh_CN from 'antd/lib/locale-provider/zh_CN';
import 'moment/locale/zh-cn';
import { SearchOutlined } from '@ant-design/icons';
import { TableView, ProTableView } from '@/components/index'

import { actionLogListColumns } from '@/model/basicconfig/actionLogTable'

import './actionlog.scss'
import './actionlog.ctc.css'

const { RangePicker } = DatePicker;

/**
 * @description EventPoints Action Logs of Home Page
 * @author ziqian.wang 
 * @since 2021/6/2
 */
@MyHocPage
export default class ActionLog extends MyBasePage {

    static menuRule = ["base_configs:view"]
    pageName = "event-point-action-logs"

    // the params of sreach
    searchParam = { startDate: '', endDate: '', updateUserName: '' }

    state = {
        actionLogColumns: [],
        actionLogList: []
    }

    constructor(props) {
        super(props);
    }

    // init
    async getInitialState(ctx) {
        const { actionLogColumns } = actionLogListColumns()
        return {
            title: "操作日志",
            actionLogColumns
        }
    }

    componentDidMount = async () => {
        const actionLogList = await this.getActionLogList()
        this.setState({
            actionLogList
        })
    }

    getActionLogList = async () => {
        let bizRoleGroup = await this.fetchData({ url: 'ep/getActionLogList', param: this.searchParam })
        if (bizRoleGroup.code == '0' && bizRoleGroup.body && bizRoleGroup.body.actionLogDetailEntityList) {
            bizRoleGroup.body.actionLogDetailEntityList.forEach((item, index) => {
                item.key = `actionLog_${index}`
            })
            return bizRoleGroup.body.actionLogDetailEntityList
        }
        return []
    }

    onDateChange = (value, dateString) => {
        if (dateString[0]) {
            this.searchParam.startDate = dateString[0] + " 00:00:00"
            this.searchParam.endDate = dateString[1] + " 24:00:00"
        } else {
            delete this.searchParam.startDate
            delete this.searchParam.endDate
        }

    }

    onSearchParamChange = (val, type) => {
        this.searchParam[type] = val
    }

    search = async () => {
        const actionLogList = await this.getActionLogList()
        this.setState({
            actionLogList
        })
    }

    render() {
        const { actionLogColumns, actionLogList } = this.state
        return (
            <div>
                <span className="c697882 fs22 mb20">操作日志</span>
                <div className="p24 bgcfff search">
                    <div className="df jcsb title">
                        <div className="fs16 fwb">查询条件</div>
                    </div>
                    <div className="df mt30">
                        <div className="df aic searchItem w30b">
                            <label className="w20b tar">操作时间 </label>
                            <div className="w80b  pl10 pr10">
                                <LocaleProvider locale={zh_CN}>
                                    <Space direction="vertical" size={12}>
                                        <RangePicker
                                            onChange={this.onDateChange}
                                            allowClear
                                        />
                                    </Space>
                                </LocaleProvider>
                            </div>
                        </div>
                        <div className="df aic searchItem w30b">
                            <label className="w20b tar">操作人 </label>
                            <div className="w80b  pl10 pr10"><Input onChange={e => this.onSearchParamChange(e.target.value, "updateUserName")} onPressEnter={this.search} /></div>
                        </div>
                    </div>
                    <div className="mt30 tac borderTSearch">
                        <Button type="primary" icon={<SearchOutlined />} onClick={this.search}>搜索</Button>
                    </div>
                </div>

                <div className="content bgcfff mt30">
                    <ProTableView columns={actionLogColumns} dataSource={actionLogList ? actionLogList : []} />
                </div>

            </div>
        )
    }
}
