/*
 * @Author: ziqian.wang
 * @Date: 2021/6/2
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { Button, Input, DatePicker, Space, Spin } from 'antd'
// import zh_CN from 'antd/lib/locale-provider/zh_CN'
import { SearchOutlined } from '@ant-design/icons'
import { ProTableView } from '@/components/index'

import { actionLogListColumns } from '@/model/basicconfig/actionLogTable'

import './actionlog.scss'

const { RangePicker } = DatePicker
@MyHocPage
export default class ActionLog extends MyBasePage {
  static menuRule = ['base_configs:view']
  pageName = 'event-point-action-logs'

  // the params of sreach
  searchParam = { startDate: '', endDate: '', updateUserName: '' }

  state = {
    actionLogColumns: [],
    actionLogList: [],
    loading: true,
  }

  // init
  getInitialState = async () => {
    const { actionLogColumns } = actionLogListColumns()
    this.setState({
      title: '操作日志',
      actionLogColumns,
    })
  }

  componentDidMount = async () => {
    await this.getInitialState()
    const actionLogList = await this.getActionLogList()
    this.setState({
      actionLogList,
    })
  }

  getActionLogList = async () => {
    this.setState({
      loading: true,
    })
    let bizRoleGroup = await this.fetchData({
      url: 'ep/getActionLogList',
      param: { ...this.searchParam },
      pageSize: 1000,
    })
    this.setState({
      loading: false,
    })
    if (bizRoleGroup.code === '0' && bizRoleGroup.body?.data) {
      bizRoleGroup.body?.data?.forEach((item, index) => {
        item.key = `actionLog_${index}`
      })
      return bizRoleGroup.body.data
    }
    return []
  }

  onDateChange = (value, dateString) => {
    if (dateString[0]) {
      this.searchParam.startDate = dateString[0] + ' 00:00:00'
      this.searchParam.endDate = dateString[1] + ' 24:00:00'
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
      actionLogList,
    })
  }

  render() {
    const { actionLogColumns, actionLogList, loading } = this.state
    return (
      <div>
        {/* <span className="c697882 fs22 mb20">操作日志</span> */}
        <div className="p24 bg-#fff search">
          <div className="flex justify-between title">
            <div className="font-size-16 font-bold">查询条件</div>
          </div>
          <div className="flex mt30">
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">操作时间 </label>
              <div className="w80%  pl10 pr10">
                {/* <LocaleProvider locale={zh_CN}> */}
                <Space direction="vertical" size={12}>
                  <RangePicker onChange={this.onDateChange} allowClear />
                </Space>
                {/* </LocaleProvider> */}
              </div>
            </div>
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">操作人 </label>
              <div className="w80%  pl10 pr10">
                <Input
                  onChange={(e) => this.onSearchParamChange(e.target.value, 'updateUserName')}
                  onPressEnter={this.search}
                />
              </div>
            </div>
          </div>
          <div className="mt30 text-center borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bg-#fff mt30">
          <Spin spinning={loading}>
            <ProTableView
              columns={actionLogColumns}
              dataSource={actionLogList ? actionLogList : []}
            />
          </Spin>
        </div>
      </div>
    )
  }
}
