/*
 * @Author: ziqian.wang
 * @Date: 2021/6/2
 * @LastEditTime: 2022-10-13
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { getEnv } from '@/utils'
export { getConfigInfosec } from '@/config/website'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { Button, message, Select, Modal, Spin } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { SelectBox, ConfirmView, ProTableView } from '@/components/index'

import { eventPointListColumns } from '@/model/basicconfig/eventPointTable'
import { isCanOption } from '@/utils/member'
import { getFetchUrlOld } from '@/config/serviceUrl'

import './eventpoint.scss'
const { Option } = Select
@MyHocPage
class EventPoint extends MyBasePage {
  static menuRule = ['base_configs:view']
  pageName = 'event-point'

  CreateEpModalRef = React.createRef()

  // the params of sreach
  searchParam = { epNo: '', engineRoute: '', enabled: true }

  state = {
    epColumns: [],
    eventPointList: [],
    eventPointDeleteInfoTable: [],
    eventPointDeleteInfoList: [], // 接入点禁用失败提示信息列表
    // bizList: [],
    engineRoute: {},
    bizSelect: [],
    eventPointSelect: [],
    // engineRouteSelect: [],
    oldUrl: '',
    env: 'dev',
    basicConfigEditRule: false,
    isInfoModalVisible: false,
    basicConfig: {},
    ctxQueryEpNo: '',
    loading: true,
  }

  // init
  getInitialState = async () => {
    const { searchParams } = this.props
    // let ctxQueryEpNo = ctx?.query?.epNo
    let ctxQueryEpNo = searchParams.get('epNo')
    let initSearch = ctxQueryEpNo ? { epNo: ctxQueryEpNo } : { enabled: true }
    let eventPointList = await this.getEventPointList(initSearch)
    this.setState({
      eventPointList,
      ctxQueryEpNo,
    })
  }
  componentDidMount = async () => {
    await this.getInitialState()
    const env = getEnv()
    const oldUrl = getFetchUrlOld(env)
    let { basicConfig } = await this.getQConfig('basicConfig')
    // let bizSelect = await this.getBizSelect()
    // let engineRouteSelect = await this.getEngineRouteSelect()
    let eventPointSelect = this.getEventPointSelect()
    let basicConfigEditRule = isCanOption(
      this.props.userInfo.roles,
      basicConfig.basicConfigEditRule
    )
    const { epColumns, eventPointDeleteInfoTable } = eventPointListColumns(
      env,
      basicConfigEditRule,
      this.props.userInfo.roles
    )
    this.setState({
      // bizSelect,
      // engineRouteSelect,
      eventPointSelect,
      basicConfigEditRule,
      epColumns,
      eventPointDeleteInfoTable,
      basicConfig,
      env,
      oldUrl,
    })
  }

  getEventPointList = async (param = {}) => {
    // 只展示规则依赖和日志记录为true的项
    this.setState({
      loading: true,
    })
    let eventPointRes = await this.fetchData({
      url: 'ep/getEventPointList',
      param: {
        ...param,
        pageSize: 1000,
      },
    })
    this.setState({
      loading: false,
    })
    if (eventPointRes.code != '0') {
      return []
    }
    eventPointRes.body?.data?.forEach((item) => {
      item.key = item.epNo
      if (!item.enabled) {
        item.rowColor = true
      }
    })
    return eventPointRes.body?.data || []
  }

  getEventPointSelect = () => {
    return this.props.eventPoint.list
  }

  // getBizSelect = async () => {
  //   let bizList = await this.fetchData({ url: 'ep/getBizList', method: 'GET' })
  //   let bizSelect = []
  //   bizList.body.forEach((item) => {
  //     bizSelect.push({
  //       key: `Biz_${item.bizNo}`,
  //       value: item.bizNo,
  //       desc: `${item.bizNo}-${item.bizName}`,
  //     })
  //   })

  //   return bizSelect
  // }

  // getEngineRouteSelect = async () => {
  //   let engineRouteList = await this.fetchData({ url: 'ep/getEngineRouteList', method: 'GET' })
  //   let engineRouteSelect = []
  //   engineRouteList.body.forEach((item) => {
  //     engineRouteSelect.push({ key: item.uname, value: item.uname, desc: `${item.label}` })
  //   })

  //   return engineRouteSelect
  // }

  onSearchParamChange = (value, type) => {
    this.searchParam[type] = value
  }

  search = async () => {
    let eventPointList = await this.getEventPointList(this.searchParam)
    this.setState({
      eventPointList,
      // loading: false,
    })
  }

  onRowClick = async (record, event) => {
    let target = event.target
    if (target.className != 'lookrow') {
      return
    }

    const { epNo } = record
    if (target.name === 'delete') {
      ConfirmView({
        title: '禁用',
        content: (
          <>
            <div>确认禁用当前记录?</div>
          </>
        ),
        onOk: () => {
          this.deleteByEpNo(epNo)
        },
      })
    }
  }

  deleteByEpNo = async (epNo) => {
    // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    let result = await this.fetchData({
      url: `ep/deleteEventPoint/${epNo}`,
      method: 'GET',
      loading: true,
    })
    // Loading.hide()
    if (result.code === '0') {
      message.success('接入点已禁用')
      this.refreshEventPointTable()
    } else if (result.body) {
      let eventPointDeleteInfoList = result.body
      this.updateDisableInfoModal(eventPointDeleteInfoList, true)
    } else {
      message.error(`接入点不可禁用!`)
      this.refreshEventPointTable()
    }
  }

  refreshEventPointTable = async () => {
    let eventPointList = await this.getEventPointList(this.searchParam)
    this.setState({
      eventPointList,
    })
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
    const {
      epColumns,
      eventPointList,
      // bizSelect,
      // engineRouteSelect,
      eventPointSelect,
      // oldUrl,
      basicConfigEditRule,
      ctxQueryEpNo,
      loading,
    } = this.state
    return (
      <div>
        {/* <span className="c697882 fs22 mb20">接入点管理</span> */}
        <div className="p24 bg-#fff search">
          <div className="flex justify-between title">
            <div className="font-size-16 font-bold">查询条件</div>
            {
              <div>
                <Button
                  type="primary"
                  className="mr10 bg-#F1C40F border-#F1C40F"
                  onClick={() => {
                    this.props.goto('/basicconfig/actionlog')
                  }}>
                  查询日志
                </Button>
                {basicConfigEditRule && (
                  <Button
                    type="primary"
                    onClick={() => {
                      this.props.goto('/basicconfig/detail?type=add')
                    }}>
                    新建接入点
                  </Button>
                )}
              </div>
            }
          </div>
          <div className="flex mt30">
            {/* <div className="flex items-center searchItem w30b">
              <label className="w20b tar">业务线 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={bizSelect || []}
                  onChange={(val) => this.onSearchParamChange(val, 'bizNo')}
                />
              </div>
            </div> */}
            <div className="flex items-center searchItem w30%">
              <label className="w20b tar">接入点编号 </label>
              <SelectBox
                defaultValue={ctxQueryEpNo}
                options={eventPointSelect || []}
                onChange={(val) => this.onSearchParamChange(val, 'epNo')}
              />
            </div>
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">状态 </label>
              <div className="w80% pl10 pr10">
                <Select
                  style={{ width: '100%' }}
                  defaultValue={ctxQueryEpNo ? '' : true}
                  onChange={(value) => {
                    this.onSearchParamChange(value, 'enabled')
                  }}
                  allowClear={true}>
                  <Option value={true} key="valid_status">
                    启用
                  </Option>
                  <Option value={false} key="invalid_status">
                    禁用
                  </Option>
                </Select>
              </div>
            </div>
          </div>
          {/* <div className="flex mt20">
            <div className="flex aic searchItem w30b">
              <label className="w20b tar">引擎分组 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={engineRouteSelect || []}
                  onChange={(val) => this.onSearchParamChange(val, 'engineRoute')}
                />
              </div>
            </div>
          </div> */}
          <div className="mt30 text-center borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search.bind(this)}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bg-#fff mt30">
          <Spin spinning={loading}>
            <ProTableView
              scroll={{ x: 2500 }}
              columns={epColumns}
              dataSource={eventPointList ? eventPointList : []}
              onRowClick={this.onRowClick}
            />
          </Spin>
        </div>
        {this.renderModalView()}
      </div>
    )
  }
}
export default EventPoint
