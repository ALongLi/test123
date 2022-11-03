import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'

import { Button, Input, message, Checkbox, Spin, DatePicker } from 'antd'
const { RangePicker } = DatePicker
import { SearchOutlined } from '@ant-design/icons'
import { SelectView, ModalView, ConfirmView, WarningView, ProTableView } from '@/components/antdView'

import { logType } from '@/config/bwconfig'
import { bwLog } from '@/model/bwlist/queryLog'

import './queryLog.scss'
import './queryLog.ctc.css'

class QueryLog extends MyBasePage {
  // Initial Page
  pageName = ['query-Scene']
  static menuRule = ['list_library:view']
  pageId = '1111'
  ProTableRef = React.createRef()
  selectParam = {}
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    let bwListconfig = await this.getQConfig('bwList')
    const logColumn = bwLog()
    this.setState({
      bwListconfig,
      logColumn,
    })
  }
  componentDidMount = async () => {
    await this.getInitialState()
  }

  onEnumChange = (value, type) => {
    if (!!value) {
      this.selectParam[type] = value
    } else {
      delete this.selectParam[type]
    }
  }
  onTimeChange = (date, dateString) => {
    if (dateString && dateString[0] && dateString[1]) {
      this.selectParam['opStartTime'] = dateString[0]
      this.selectParam['opEndTime'] = dateString[1]
    } else {
      delete this.selectParam['opStartTime']
      delete this.selectParam['opEndTime']
    }
  }
  search = async () => {
    const { logColumn } = this.state
    let param = {}
    if (!this.selectParam['logType']) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">查询类型不可为空</div>,
      })
      return
    }
    let result = await this.fetchData({ url: 'bw/queryLog', param: this.selectParam })
    if (result.code == '0' && result.body) {
      result.body.forEach((item) => {
        item.key = item.id
      })
      this.setState({
        columns: this.selectParam['logType'] == '0' ? logColumn.bwListLog : logColumn.scenesLog,
        logData: result.body,
      })
    }
    // this.setState({
    //     scenesList,
    //     searchType:''
    // })
  }

  render() {
    const { columns, logData } = this.state
    return (
      <div>
        <span className="c697882 fs22 mb20">日志查询</span>
        <div className="p24 bgcfff search">
          <div className="df mt20">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">查询类型</label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={logType}
                  onChange={(val) => this.onEnumChange(val, 'logType')}
                />
              </div>
            </div>
            {/* <div className="df aic searchItem w30b">
                            <label className="w20b tar">操作类型</label>
                            <div className="w80b pl10 pr10"><SelectView option={optType} onChange={(val)=>this.onEnumChange(val,'opType')} /></div>
                        </div> */}
            <div className="df aic searchItem w30b">
              <label className="w20b tar">操作时间</label>
              <div className="w80b pl10 pr10">
                <RangePicker onChange={(date, dateString) => this.onTimeChange(date, dateString)} />
              </div>
            </div>
          </div>
          {/* <div className="df mt20">
                        <div className="df aic searchItem w30b">
                            <label className="w30b tar">名单库编号/场景编号</label>
                            <div className="w70b pl10 pr10"><Input onChange={(e)=>this.onEnumChange(e.target.value,'relationId')} /></div>
                        </div>
                    </div> */}
          <div className="mt30 tac borderTSearch">
            <Button
              type="primary"
              className="ml100"
              icon={<SearchOutlined />}
              onClick={() => this.search()}>
              搜索
            </Button>
          </div>
        </div>
        <div className="content bgcfff mt30">
          {columns && logData && (
            <ProTableView
              scroll={{
                x: 1500,
              }}
              columns={columns}
              ref={this.ProTableRef}
              dataSource={logData}
            />
          )}
        </div>
      </div>
    )
  }
}
export default MyHocPage(QueryLog)