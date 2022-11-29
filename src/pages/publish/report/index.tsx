import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { getEnv, uniqueArr } from '@/utils'
import { querystring } from '@ctrip/nfes-util'
import { Button, Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import {
  SelectView,
  ModalView,
  ConfirmView,
  WarningView,
  ProTableView,
} from '@/components/antdView'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { reportColumns } from '@/model/report/table'
import { getCommonData } from '@/model/common'
import { renderGanntView } from '@/components/Chart/Gannt'
import ReactDiffViewer from 'react-diff-viewer'

import DiffStat from './components'
import { setPublish } from '@/store/stateSlice/publish'

import './index.less'
import './index.ctc.css'

@MyHocPage
export default class Index extends MyBasePage {
  // Initial Page
  static title = '发布单|风控决策引擎'
  static menuRule = ['rule_basic:view', 'rule_biz:view'] //菜单权限所用字段
  pageName = 'publish-list'
  pageId = '1111'
  MyModalRef = React.createRef()
  MyErrorEventRef = React.createRef()
  releaseTarNo = ''
  verifyStartTime = ''
  verifyEndTime = ''
  epNos = []
  associatedReleaseTars = []
  isRenderEchart=false
  state = {
    reportList: {},
  }
  constructor(props) {
    super(props)
  }
  // async getInitialState(ctx) {
  //   const { releaseTarNo } = ctx.query
  //   const isNSETarNO = /^RO\w+/.test(releaseTarNo) ? true : false //判断是否nse发布单,true为nse发布单
  //   const qconfigData = await this.getQConfig('home', ctx)
  //   const initData = await getCommonData(ctx.req)
  //   const rpColummns = reportColumns(ctx.req, isNSETarNO)

  //   return {
  //     qconfigData,
  //     title,
  //     initData,
  //     rpColummns,
  //     isNSETarNO,
  //   }
  // }
  initData() {
    const releaseTarNo = querystring('releaseTarNo', location.href)
    const rpColummns = reportColumns({}, true)
    return {
      releaseTarNo,
      rpColummns,
    }
  }

  componentDidMount = async () => {
    const { releaseTarNo, rpColummns } = this.initData()
    if (!releaseTarNo) {
      return
    }
    const reportList = await this.queryReport(releaseTarNo)
    this.setState({
      reportList,
      rpColummns,
    })
  }
  componentDidUpdate = () => {
    if (!this.isRenderEchart) {
      this.ganntView()
      this.isRenderEchart=true
    }
  }
  associatedList = (associated) => {}

  onRowClick = async (record, event) => {
    if (event.target.className == 'lookrow') {
      this.setState({
        diffItems: record.diffItems,
      })
      this.MyModalRef.current.show()
    } else if (event.target.className == 'errorEvent') {
      this.setState({
        expEventSamples: record.expEventSamples,
      })
      this.MyErrorEventRef.current.show()
    }
  }
  onRowLikeDiff = async (record, event) => {
    if (event.target.className != 'lookrow') {
      return
    }
    const param = {
      originEventId: record.orginEventId,
      bypassEventId: record.bypassEventId,
    }
    //Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    const result = await this.fetchData({
      url: `configs/diff/riskResultCompare?originEventId=${record.orginEventId}&bypassEventId=${record.bypassEventId}`,
      loading:true
    })
    if (result.code == '0') {
      this.setState({
        leftDiff: result.body.leftValue,
        rightDiff: result.body.rightValue,
      })
    }
    //Loading.hide()
  }

  renderModalView = () => {
    const { leftDiff, rightDiff } = this.state
    const { rpColummns, diffItems = [] } = this.state
    return (
      <ModalView
        title={'差异详情'}
        width={'60%'}
        isButtonShow={false}
        ref={this.MyModalRef}
        onModalClose={this.onModalClose}>
        <ProTableView
          columns={rpColummns?.detail}
          toolBarRender={false}
          dataSource={diffItems}
          pagination={{ pageSize: 5 }}
          onRowClick={this.onRowLikeDiff}
        />
        {leftDiff && rightDiff && (
          <div className="mt20 diffBorder ofa mah600">
            <ReactDiffViewer
              showDiffOnly={false}
              leftTitle={'生产版本'}
              rightTitle={'旁路版本'}
              oldValue={JSON.stringify(leftDiff, null, 4)}
              newValue={JSON.stringify(rightDiff, null, 4)}
            />
          </div>
        )}
      </ModalView>
    )
  }

  renderErrorEventModal = () => {
    const { rpColummns, diffItems = [], expEventSamples = [] } = this.state
    return (
      <ModalView
        title={'异常事件详情'}
        width={'40%'}
        isButtonShow={false}
        ref={this.MyErrorEventRef}
        onModalClose={() => this.MyErrorEventRef.current.hide()}>
        <ProTableView
          columns={rpColummns?.eventErrDetail}
          toolBarRender={false}
          dataSource={expEventSamples}
          pagination={{ pageSize: 10 }}
        />
      </ModalView>
    )
  }
  onModalClose = () => {
    this.setState({
      leftDiff: '',
      rightDiff: '',
    })
    this.MyModalRef.current.hide()
  }
  //合并数组单元格
  createNewArr = (data) => {
    const newdata = data
      .reduce((result, item) => {
        //首先将name字段作为新数组result取出
        if (result.indexOf(item.version) < 0) {
          result.push(item.version)
        }
        return result
      }, [])
      .reduce((result, version) => {
        //将name相同的数据作为新数组取出，并在其内部添加新字段**rowSpan**
        const children = data.filter((item) => item.version === version)
        result = result.concat(
          children.map((item, index) => ({
            ...item,
            rowSpan: index === 0 ? children.length : 0, //将第一行数据添加rowSpan字段
          }))
        )
        return result
      }, [])
    return newdata
  }

  search = async () => {
    if (!this['releaseTarNo']) {
      WarningView({
        title: '警告:请输入查询条件',
        content: <div className="mt20">发布单编号不能为空</div>,
      })
      return
    }
    const reportList = await this.queryReport(this['releaseTarNo'])
    this.setState({
      reportList,
    })
    this.ganntView()
  }
  queryReport = async (releaseTarNo) => {
    const { eventPoint } = this.props
    const reportList = await this.fetchData({
      url: 'configs/bypass/report/query/' + releaseTarNo,
      method: 'GET',
    })
    const newReportData = []
    if (reportList.code == '0' && reportList.body) {
      this.releaseTarNo = reportList.body.releaseTarNo
      this.verifyStartTime = reportList.body.verifyStartTime
      this.verifyEndTime = reportList.body.verifyEndTime
      this.associatedReleaseTars = reportList.body.associatedReleaseTars || []
      reportList.body.reportItems.forEach((item, index) => {
        item.epItems.forEach((epnoItem, epNoIndex) => {
          const {
            epNo,
            totalCount,
            diffCount,
            diffItems,
            expCount,
            expEventCount,
            expEventSamples,
            onlineRejectRate,
            bypassRejectRate,
          } = epnoItem
          diffItems.forEach((diffitem, diffindex) => {
            diffitem.key = `diff_${diffindex}`
          })
          this.epNos.push(epNo)
          const reportItem = {
            key: index + '_' + epNo,
            verifyTime: `${item.startReportTime} <b>至</b> ${item.endReportTime}`,
            version: item.version,
            epNo: `${epNo}-${eventPoint.map[epNo]}`,
            totalCount,
            diffCount,
            diffItems,
            expCount,
            expEventCount,
            expEventSamples,
            onlineRejectRate,
            bypassRejectRate,
          }
          newReportData.push(reportItem)
        })
      })
    }

    if (this.associatedReleaseTars.length > 0) {
      //把当前发布单存入数组，用于甘特图显示
      const { verifyStartTime, verifyEndTime, releaseTarNo, epNos } = this
      this.associatedReleaseTars.unshift({
        verifyStartTime,
        verifyEndTime,
        releaseTarNo,
        epNos: uniqueArr(epNos),
      })
    }
    return newReportData
  }
  onTextChange = (e, type) => {
    this[type] = e.target.value
  }
  //甘特图显示
  ganntView = () => {
    const { associatedReleaseTars } = this
    if (associatedReleaseTars.length < 1) return
    renderGanntView('container', associatedReleaseTars)
  }
  ganntHeight = () => {
    const { associatedReleaseTars } = this
    let height = '0px'
    if (associatedReleaseTars.length > 0 && associatedReleaseTars.length < 3) {
      height = '200px'
    } else if (associatedReleaseTars.length >= 3) {
      height = '300px'
    } else {
      height = '200px'
    }
    return height
  }
  renderAssoDesc = () => {
    const { rpColummns } = this.state
    const { associatedReleaseTars = [] } = this
  if (associatedReleaseTars.length < 1) return <></>
    associatedReleaseTars.forEach((item, index) => {
      // return <div className="mb10" key={`assodesc_`+index}>
      //             <label  className="mr10">{index==0?'当前发布单':'关联发布单'}：<span className="fwb">{item.releaseTarNo}</span></label>
      //             <label className="mr10">旁路验证时间：{item.verifyStartTime}至{item.verifyEndTime}</label>
      //             <label>CP点：<span className="fwb">{item.epNos.join(',')}</span></label>
      //     </div>
      item.key = item.releaseTarNo
    })
    return (
      <div className="df mb10">
        <div className="w50b" style={{ height: this.ganntHeight() }} id="container"></div>
        <div className="w50b h100b">
          {/* {assodesc} */}
          <ProTableView
            toolBarRender={false}
            columns={rpColummns?.ganntForDesc}
            dataSource={associatedReleaseTars}
            pagination={{ pageSize: 4 }}
          />
        </div>
      </div>
    )
  }

  render() {
    const { qconfigData, title, rpColummns, reportList } = this.state
    return (
      <div>
        {/* <span className="c697882 fs22 mb20">旁路验证报告</span> */}
        {/* <div className="p24 bgcfff search">
                    <div className="df mt30">
                        <div className="df aic searchItem w30b">
                            <label className="w20b tar">发布单编号</label>
                            <div className="w80b pl10 pr10"><Input onChange={(e)=>this.onTextChange(e,'releaseTarNo')} /></div>
                        </div>
                        <Button type="primary" icon={<SearchOutlined />} onClick={()=>this.search()}>搜索</Button>
                    </div>
                </div> */}
        {reportList && reportList.length > 0 && (
          <div className="content p24 bgcfff">
            <div className="mb10 fs16 fwb">旁路验证报告</div>
            <div className="mt10 mb20 df">
              <div className="mr100">
                <span className="fwb">发布单号：</span>
                <span>{this.releaseTarNo}</span>
              </div>
              <div className="mr100">
                <span className="fwb">验证开始时间：</span>
                <span>{this.verifyStartTime}</span>
              </div>
              <div className="">
                <span className="fwb">验证结束时间：</span>
                <span>{this.verifyEndTime}</span>
              </div>
            </div>
            {this.renderAssoDesc()}
              <ProTableView
                toolBarRender={false}
                columns={rpColummns?.list}
                dataSource={this.createNewArr(reportList)}
                onRowClick={this.onRowClick}
              />
          </div>
        )}

        {this.renderModalView()}
        {this.renderErrorEventModal()}
        <DiffStat></DiffStat>
      </div>
    )
  }
}
