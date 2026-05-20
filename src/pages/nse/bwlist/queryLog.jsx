import MyBasePage, { MyHocPage } from '@/components/BasePage'
import React from 'react'

import { SelectView, WarningView } from '@/components/antdView'
import { logType } from '@/config/bwconfig'
import { bwLog } from '@/model/bwlist/queryLog'
import { urlTypeEnum } from '@/utils'
import { SearchOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, DatePicker } from 'antd'
const { RangePicker } = DatePicker

// import './queryLog.ctc.css'
import './queryLog.scss'

@MyHocPage
export default class QueryLog extends MyBasePage {
  // Initial Page
  pageName = ['query-Scene']
  static menuRule = ['list_library:view']
  pageId = '1111'
  ProTableRef = React.createRef()
  selectParam = {}
  constructor(props) {
    super(props)
  }
  componentDidMount = async () => {
    const bwListconfig = await this.getQConfig('bwList')
    this.setState({
      bwListconfig,
    })
  }

  onEnumChange = (value, type) => {
    if (value) {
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
    const param = {}
    if (!this.selectParam['logType']) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">查询类型不可为空</div>,
      })
      return
    }
    const result = await this.fetchData({
      url: 'rsk-bwlist/bw/queryLog',
      param: this.selectParam,
    })
    if (result.code == '0' && result.body) {
      result.body.forEach((item) => {
        item.key = item.id
      })
      const logColumn = bwLog(this.selectParam['logType'])
      this.setState({
        columns: logColumn,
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
        {/* <span className="c697882 fs22 mb20">日志查询</span> */}
        <div className="p24 bg-#fff search">
          <div className="flex mt20">
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">查询类型</label>
              <div className="w80% pl10 pr10">
                <SelectView
                  option={logType}
                  onChange={(val) => this.onEnumChange(val, 'logType')}
                />
              </div>
            </div>
            {/* <div className="flex items-center searchItem w30%">
                            <label className="w20% text-right">操作类型</label>
                            <div className="w80% pl10 pr10"><SelectView option={optType} onChange={(val)=>this.onEnumChange(val,'opType')} /></div>
                        </div> */}
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">操作时间</label>
              <div className="w80% pl10 pr10">
                <RangePicker onChange={(date, dateString) => this.onTimeChange(date, dateString)} />
              </div>
            </div>
          </div>
          {/* <div className="flex mt20">
                        <div className="flex items-center searchItem w30%">
                            <label className="w30% text-right">名单库编号/场景编号</label>
                            <div className="w70b pl10 pr10"><Input onChange={(e)=>this.onEnumChange(e.target.value,'relationId')} /></div>
                        </div>
                    </div> */}
          <div className="mt30 text-center borderTSearch">
            <Button
              type="primary"
              className="ml100"
              icon={<SearchOutlined />}
              onClick={() => this.search()}>
              搜索
            </Button>
          </div>
        </div>
        <div className="content bg-#fff mt30">
          {columns && logData && (
            <ProTable
              scroll={{
                x: 1500,
              }}
              search={false}
              rowKey="id"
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
