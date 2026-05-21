import { ModalView, ProTableView } from '@/components/antdView'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { getEnv, isTeant, platform, platformEnum, uniqueArr, generateUUID } from '@/utils'
import { releaseNoIsNew } from '@/utils/publish'
import { Button, Input, message, Popconfirm, Select, Table, Radio } from 'antd'
import ProTable from '@ant-design/pro-table'
import React from 'react'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { reportColumns } from '@/model/report/table'
import ReactDiffViewer from 'react-diff-viewer-esm'
const env = getEnv()

import DiffStat from './components'

import { getConfigInfosec } from '@/config'
import { byPassFeedBack } from '@/services/bypass'
import { getTenantsByReleaseNo, getWebSites } from '@/services/common'
import { FrownOutlined, SmileOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
import ByPassResWithChart from './components/ByPassResWithChart'
import SceneTable from './components/SceneTable'
import CurrreleaseTarDiff from './components/CurrreleaseTarDiff'
// import './index.ctc.css'
import './index.less'

@MyHocPage
class Index extends MyBasePage {
  // Initial Page
  static title = '发布单|风控决策引擎'
  pageName = 'publish-list'
  pageId = '1111'
  MyModalRef = React.createRef()
  MyErrorEventRef = React.createRef()
  MySceneModalRef = React.createRef()
  MyResultEventRef = React.createRef()
  releaseTarNo = this.props.query.releaseOrderNo
  verifyStartTime = ''
  verifyEndTime = ''
  epNos = []
  associatedReleaseTars = []
  isRenderEchart = false
  state = {
    feedback: '',
    reportData: {},
    radioValue: this.props?.webSite.list[0]?.value || 'TRIP',
    webSiteList: this.props?.webSite.list || [],
    divideRadioValue: 'TIME',
    relatedTenants: [],
    tenantId: this.props.query.tenantId,
    sceneData: {
      sceneCtripReportData: [],
      sceneCtripSummaryReport: [],
      sceneTripReportData: [],
      sceneTripSummaryReport: [],
      sceneTravixReportData: [],
      sceneTravixSummaryReport: [],
    },
  }
  constructor(props) {
    super(props)
  }
  initData() {
    const rpColummns = reportColumns({}, true)
    return {
      rpColummns,
    }
  }

  componentDidMount = async () => {
    this.initBackData()
  }

  initBackData = async () => {
    const { rpColummns } = this.initData()

    if (!this.releaseTarNo) {
      return
    }
    if (isTeant) {
      const { body } = await getTenantsByReleaseNo(this.releaseTarNo)
      // relatedTenants = body
      const { body: webSiteList } = await getWebSites(this.state.tenantId)
      this.setState({
        webSiteList,
        relatedTenants: body,
        radioValue: webSiteList[0]?.name || 'TRIP',
      })
    }

    let reportData = {}
    // const reportDataV1 = (await this.queryReport()) || {}
    const reportDataV2 = (await this.queryReportV2()) || {}

    reportData = {
      // ...reportDataV1,

      ...reportDataV2,
    }
    if (reportData.associatedReleaseTars?.length > 0) {
      //这段逻辑是甘特图显示的数据，除了关联发布单，还要把当前发布单信息也加到数组里
      let epNos = []
      const { associatedReleaseTars, verifyStartTime, verifyEndTime, releaseTarNo } = reportData
      associatedReleaseTars.forEach((item) => {
        epNos = epNos.concat(item.epNos)
      })
      associatedReleaseTars.unshift({
        verifyStartTime,
        verifyEndTime,
        releaseTarNo,
        epNos: uniqueArr(epNos),
      })
      reportData.associatedReleaseTars = associatedReleaseTars
    }
    reportData.associatedReleaseTars = reportData.associatedReleaseTars || []

    this.setState(
      {
        reportData,
        rpColummns,
      }
      // () => {}
    )
    await this.queryReportByScene()
  }
  componentDidUpdate = () => {
    this.isRenderEchart
    // if (!this.isRenderEchart) {
    //   this.isRenderEchart = true
    // }
  }
  onRowClick = async (record, event) => {
    if (event.target.className == 'lookrow') {
      this.setState({
        diffItems: record.diffItems,
      })
      this.MyModalRef.current.show()
    }
    // 查看按钮点击事件 旁路报告
    else if (event.target.className == 'errorEvent') {
      this.setState({
        expEventSamples: record.expEventSamples,
      })
      this.MyErrorEventRef.current.show()
    } else if (event.target.className == 'resultEvent') {
      this.setState({
        resultValidateSamples: record.resultValidateSamples,
      })
      this.MyResultEventRef.current.show()
    }
  }
  onErrorSampleClick = async (record, event) => {
    this.setState({
      expEventSamples: record.expEventSamples,
    })
    this.MyErrorEventRef.current.show()
  }
  onEventSampleClick = async (record, event) => {
    this.setState({
      resultValidateSamples: record.resultValidateSamples,
    })
    this.MyResultEventRef.current.show()
  }
  onSampleClick = async (record, event) => {
    this.setState({
      diffItems: record.diffItems,
    })
    this.MyModalRef.current.show()
  }
  onSceneSampleClick = async (record, event) => {
    this.setState({
      diffItems: record.sceneDiffSamples,
    })
    this.MySceneModalRef.current.show()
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
    let url = `bypass_monitor/configs/diff/riskResultCompare?originEventId=${record.orginEventId}&bypassEventId=${record.bypassEventId}`
    if (isTeant) {
      url = url + `&tenantId=${this.state.tenantId}`
    }
    const result = await this.fetchData({
      url,
      loading: true,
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
          <div className="mt20 diffBorder overflow-auto max-h600">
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
  renderResultEventModal = () => {
    const { rpColummns, diffItems = [], resultValidateSamples = [] } = this.state
    return (
      <ModalView
        title={'异常事件详情结果'}
        width={'40%'}
        isButtonShow={false}
        ref={this.MyResultEventRef}
        onModalClose={() => this.MyResultEventRef.current.hide()}>
        <ProTableView
          columns={rpColummns?.resultErrDetail}
          toolBarRender={false}
          dataSource={resultValidateSamples}
          pagination={{ pageSize: 10 }}
        />
      </ModalView>
    )
  }
  renderSceneEventModal = () => {
    const { leftDiff, rightDiff } = this.state
    const { rpColummns, diffItems = [] } = this.state
    return (
      <ModalView
        title={'场景差异详情'}
        width={'60%'}
        isButtonShow={false}
        ref={this.MySceneModalRef}
        onModalClose={() => this.MySceneModalRef.current.hide()}>
        <ProTableView
          columns={[
            {
              title: '抽样时间',
              dataIndex: 'requestTime',
            },
            {
              title: '生产事件ID',
              dataIndex: 'orginEventId',
              width: 150,
              render: (text, record) => {
                if (isTeant) {
                  return text
                }
                const url =
                  record.newEngine == false
                    ? `${getConfigInfosec(env)}/event/${text}`
                    : `/event-query/detailsView?eventId=${text}&actionKey=5`
                return (
                  <a href={url} target="_blank" rel="noreferrer">
                    {text}
                  </a>
                )
              },
            },
            {
              title: '旁路事件ID',
              dataIndex: 'bypassEventId',
              width: 150,
              render: (text, record) => {
                if (isTeant) {
                  return text
                }
                const url =
                  record.newEngine == false
                    ? `${getConfigInfosec(env)}/event/${text}`
                    : `/event-query/detailsView?eventId=${text}&actionKey=5`
                return (
                  <a href={url} target="_blank" rel="noreferrer">
                    {text}
                  </a>
                )
              },
            },
            {
              title: '场景(生产)',
              dataIndex: 'originScene',
            },
            {
              title: '场景(旁路)',
              dataIndex: 'bypassScene',
            },
            {
              title: '差异明细',
              dataIndex: '',
              render: (_, text) => {
                return (
                  <Button type="primary" size="small">
                    <a className="lookrow">查看</a>
                  </Button>
                )
              },
            },
          ]}
          toolBarRender={false}
          dataSource={diffItems}
          pagination={{ pageSize: 5 }}
          onRowClick={this.onRowLikeDiff}
        />
        {leftDiff && rightDiff && (
          <div className="mt20 diffBorder overflow-auto max-h600">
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
  queryReport = async () => {
    let result = {}
    // if (/^RO\w+/.test(this.releaseTarNo)) {
    let url =
      platformEnum.SC == platform
        ? 'configs/bypass/report/query/' + this.releaseTarNo
        : 'bypass_monitor/configs/bypass/report/query/' + this.releaseTarNo

    if (isTeant) {
      url = url + '/' + this.state.tenantId
    }
    result = await this.fetchData({
      url: url,
      method: 'GET',
      // urlType: urlTypeEnum.OLD,
    })
    // }
    // else {

    //   result = await this.fetchData({
    //     url: 'bypass_monitor/configs/bypass/report/query/' + this.releaseTarNo,
    //     method: 'GET',
    //     // urlType: urlTypeEnum.OLD,
    //   })
    // }
    if (result.code == '0') {
      return result.body
    }
    return {}
  }

  queryReportV2 = async () => {
    let result = {}
    // if (/^RO\w+/.test(this.releaseTarNo)) {
    let url =
      platformEnum.SC == platform
        ? 'configs/bypass/report/query/' + this.releaseTarNo
        : // : 'bypass_monitor/configs/bypass/report/query/' + this.releaseTarNo
          'bypass_monitor/configs/bypass/report/queryV2'

    let params = {
      includeDetail: true,
      releaseTarNo: this.releaseTarNo,
    }
    if (isTeant) {
      // url = url + '/' + this.state.tenantId
      params.tenantId = this.state.tenantId
    }
    result = await this.fetchData({
      url: url,
      method: 'GET',
      params,
      // urlType: urlTypeEnum.OLD,
    })
    // }
    // else {

    //   result = await this.fetchData({
    //     url: 'bypass_monitor/configs/bypass/report/query/' + this.releaseTarNo,
    //     method: 'GET',
    //     // urlType: urlTypeEnum.OLD,
    //   })
    // }
    if (result.code == '0') {
      return result.body
    }
    return {}
  }
  queryReportByScene = async () => {
    let url = 'bypass_monitor/configs/bypass/report/query_scene/' + this.releaseTarNo
    if (isTeant) {
      url = url + '/' + this.state.tenantId
    }
    const { body } = await this.fetchData({
      url: url,
      method: 'GET',
    })
    if (body) {
      this.genSceneTableData(body)
    }
    return {}
  }
  listFlat = (datalist) => {
    const { eventPoint } = this.props
    if (!datalist) return []
    const newReportData = []

    datalist.forEach((item, index) => {
      item.epItems.forEach((epnoItem, epNoIndex) => {
        const {
          epNo,
          totalCount,
          diffCount,
          diffItems,
          expCount,
          expEventCount,
          expEventSamples,
          resultValidateFailCount,
          resultValidateSamples,
          onlineRejectRate,
          bypassRejectRate,
        } = epnoItem
        diffItems.forEach((diffitem, diffindex) => {
          diffitem.key = `diff_${diffindex}`
        })
        this.epNos.push(epNo)
        const reportItem = {
          ...epnoItem,
          key: index + '_' + epNo,
          verifyTime: `${item.startReportTime} <b>至</b> ${item.endReportTime}`,
          startReportTime: item.startReportTime,
          endReportTime: item.endReportTime,
          //这个对像是用来标记，是否需要合并单元格， 表格中旁路验证时间段会有多个请求，要把时间段合并
          mergeFirstObj: {
            list: item.epItems.length,
            index: epNoIndex,
          },
          version: item.version,
          epNo: `${epNo}-${eventPoint.map[epNo]}`,
          totalCount,
          diffCount,
          diffItems,
          expCount,
          expEventCount,
          expEventSamples,
          resultValidateFailCount,
          resultValidateSamples,
          onlineRejectRate,
          bypassRejectRate,
        }
        newReportData.push(reportItem)
      })
    })
    return newReportData
  }
  genSceneTableData = (data) => {
    const { eventPoint } = this.props
    const {
      reportItems,
      summaryReportItems,
      tripReportItems,
      tripSummaryReportItems,
      travixReportItems,
      travixSummaryReportItems,
    } = data
    const sceneCtripReportData = this.listFlat(reportItems)
    const sceneCtripSummaryReport = this.listFlat([summaryReportItems].filter(Boolean))
    const sceneTripReportData = this.listFlat(tripReportItems)
    const sceneTripSummaryReport = this.listFlat([tripSummaryReportItems].filter(Boolean))
    const sceneTravixReportData = this.listFlat(travixReportItems)
    const sceneTravixSummaryReport = this.listFlat([travixSummaryReportItems].filter(Boolean))

    this.setState({
      sceneData: {
        sceneCtripReportData,
        sceneCtripSummaryReport,
        sceneTripReportData,
        sceneTripSummaryReport,
        sceneTravixReportData,
        sceneTravixSummaryReport,
      },
    })
  }
  genTableData = () => {
    const { eventPoint } = this.props
    const { radioValue, reportData } = this.state
    const isRiskLabelTenant = window.tenantAndDomain?.rsk_tenant_id === 'risklabel'
    // if (!reportData.reportItems) {
    //   return []
    // }
    const newReportData = [],
      subNewReportData = []
    //平台是CTRIP则取reportItems中数据，平台是TRIP取 tripReportItems数据
    let datalist = [],
      subDetailList = [],
      siteReport = []
    if (radioValue == 'CTRIP') {
      datalist = reportData?.shaSiteReport?.reportItems || []
      subDetailList = reportData?.shaSiteReport?.subReportItems || []
      siteReport = reportData?.shaSiteReport || []
    } else if (radioValue == 'TRIP') {
      datalist = reportData?.sgpSiteReport?.reportItems || []
      subDetailList = reportData?.sgpSiteReport?.subReportItems || []

      siteReport = reportData?.sgpSiteReport || {}
    } else if (radioValue == 'TRAVIX') {
      datalist = reportData.travixReportItems
    }
    datalist.forEach((item, index) => {
      item.epItems.forEach((epnoItem, epNoIndex) => {
        const {
          epNo,
          totalCount,
          diffCount,
          diffItems,
          expCount,
          expEventCount,
          expEventSamples,
          resultValidateFailCount,
          resultValidateSamples,
          onlineRejectRate,
          bypassRejectRate,
        } = epnoItem
        diffItems.forEach((diffitem, diffindex) => {
          diffitem.key = `diff_${diffindex}`
        })
        this.epNos.push(epNo)
        const reportItem = {
          ...epnoItem,
          key: index + '_' + epNo,
          verifyTime: `${item.startReportTime} <b>至</b> ${item.endReportTime}`,
          startReportTime: item.startReportTime,
          endReportTime: item.endReportTime,
          //这个对像是用来标记，是否需要合并单元格， 表格中旁路验证时间段会有多个请求，要把时间段合并
          mergeFirstObj: {
            list: item.epItems.length,
            index: epNoIndex,
          },
          version: item.version,
          epNo: isRiskLabelTenant ? `${epNo}` : `${epNo}-${eventPoint.map[epNo]}`,
          totalCount,
          diffCount,
          diffItems,
          expCount,
          expEventCount,
          expEventSamples,
          resultValidateFailCount,
          resultValidateSamples,
          onlineRejectRate,
          bypassRejectRate,
          key: generateUUID(),
        }
        newReportData.push(reportItem)
      })
    })

    subDetailList.forEach((item, index) => {
      item.epItems.forEach((epnoItem, epNoIndex) => {
        const {
          epNo,
          totalCount,
          diffCount,
          diffItems,
          expCount,
          expEventCount,
          expEventSamples,
          resultValidateFailCount,
          resultValidateSamples,
          onlineRejectRate,
          bypassRejectRate,
        } = epnoItem
        diffItems.forEach((diffitem, diffindex) => {
          diffitem.key = `diff_${diffindex}`
        })
        this.epNos.push(epNo)
        const reportItem = {
          ...epnoItem,
          key: index + '_' + epNo,
          verifyTime: `${item.startReportTime} <b>至</b> ${item.endReportTime}`,
          startReportTime: item.startReportTime,
          endReportTime: item.endReportTime,
          //这个对像是用来标记，是否需要合并单元格， 表格中旁路验证时间段会有多个请求，要把时间段合并
          mergeFirstObj: {
            list: item.epItems.length,
            index: epNoIndex,
          },
          version: item.version,
          epNo: `${epNo}-${eventPoint.map[epNo]}`,
          totalCount,
          diffCount,
          diffItems,
          expCount,
          expEventCount,
          expEventSamples,
          resultValidateFailCount,
          resultValidateSamples,
          onlineRejectRate,
          bypassRejectRate,
          key: generateUUID(),
        }
        subNewReportData.push(reportItem)
      })
    })

    // return newReportData

    return [newReportData, subNewReportData, siteReport]
  }

  radioChange = async (event) => {
    const radioValue = event.target.value
    this.setState({
      radioValue: radioValue,
    })
  }
  setRadio = (radioValue) => {
    this.setState({
      radioValue: radioValue,
    })
  }

  tenantChange = async (val) => {
    // const { body: webSiteList } = await getWebSites(val)
    // await this.queryReportByScene()

    this.setState(
      {
        // webSiteList,
        // radioValue: webSiteList[0]?.name || 'TRIP',
        tenantId: val,
      },
      async () => {
        await this.initBackData()
      }
    )
  }
  divideRadioChange = async (event) => {
    const radioValue = event.target.value
    this.setState({
      divideRadioValue: radioValue,
    })
  }
  renderShowDivide = (siteReport) => {
    const { divideRadioValue } = this.state
    const flag =
      siteReport?.summaryReport?.totalDiffCount == 0 &&
      siteReport?.summaryReport?.resultValidateFailCount == 0
    if (!releaseNoIsNew(this.releaseTarNo)) {
      //老引擎不展示
      return <></>
    }
    if (!flag) {
      return (
        <div className="mb10">
          <span className="font-size-16 mr10 c-#000000">划分依据:</span>
          <Radio.Group
            onChange={this.divideRadioChange}
            defaultValue={divideRadioValue}
            buttonStyle="solid">
            <Radio.Button value="TIME">时间</Radio.Button>
            <Radio.Button value="SCENE">场景</Radio.Button>
          </Radio.Group>
        </div>
      )
    }
  }
  renderContentByDivide = (reportList, subReportList, siteReport) => {
    const {
      divideRadioValue,
      rpColummns,
      radioValue,
      reportData,
      sceneData,
      relatedTenants,
      tenantId,
    } = this.state
    const flag =
      siteReport?.summaryReport?.totalDiffCount == 0 &&
      siteReport?.summaryReport?.resultValidateFailCount == 0
    if (divideRadioValue == 'TIME') {
      return (
        <>
          {!flag && (
            <>
              <div className="diff-item-title">旁路总差异</div>
              <ProTableView
                toolBarRender={false}
                bordered
                columns={rpColummns?.list}
                dataSource={reportList}
                onRowClick={this.onRowClick}
                pagination={{
                  showSizeChanger: false,
                  pageSize: 10,
                }}
                options={false}
                search={false}
              />
            </>
          )}
          {subReportList.length > 0 && (
            <>
              <div className="diff-item-title">变更详情统计拆分子事件</div>
              <ProTableView
                headerTitle="子单报告"
                toolBarRender={false}
                bordered
                columns={rpColummns?.subList}
                dataSource={subReportList}
                pagination={{
                  showSizeChanger: false,
                  pageSize: 10,
                }}
                onRowClick={this.onRowClick}
              />
            </>
          )}
        </>
      )
    }
    if (divideRadioValue == 'SCENE') {
      return (
        <SceneTable
          sceneData={sceneData}
          radioValue={radioValue}
          onErrorSampleClick={this.onErrorSampleClick}
          onSceneSampleClick={this.onSceneSampleClick}
          onEventSampleClick={this.onEventSampleClick}
          onSampleClick={this.onSampleClick}
          dataSource={reportData.sceneReportData}
        />
      )
    }
  }
  render() {
    const {
      rpColummns,
      radioValue,
      divideRadioValue,
      reportData,
      sceneData,
      relatedTenants,
      tenantId,
      webSiteList,
      feedback,
      leftDiff,
      rightDiff,
    } = this.state
    const ep = this.props.eventPoint.map
    const [reportList = [], subReportList = [], siteReport] = this.genTableData()
    const flag =
      siteReport?.summaryReport?.totalDiffCount == 0 &&
      siteReport?.summaryReport?.resultValidateFailCount == 0

    return (
      <div className="bg-#ffffff p24">
        <>
          {isTeant && (
            <div>
              <Select
                value={tenantId}
                style={{ width: 300 }}
                options={relatedTenants}
                fieldNames={{ label: 'name', value: 'code' }}
                onChange={this.tenantChange}></Select>
            </div>
          )}

          <div className="mb10 font-size-16 font-bold flex justify-between text-[#1890ff]">
            旁路验证报告
            <div className="flex  cursor-pointer  feedback-btn ">
              内容是否对您有用？
              <a
                className="ml-[20px]"
                onClick={async () => {
                  const res = await byPassFeedBack({
                    releaseTarNo: this.releaseTarNo,
                    feedback: '',
                    useful: true,
                  })

                  message.success(res.message)
                }}>
                <SmileOutlined />
                有用
              </a>
              <Popconfirm
                icon={false}
                title={
                  <>
                    <Input.TextArea
                      onChange={(e) => {
                        this.setState({ feedback: e.target.value })
                      }}
                      rows={4}
                      placeholder="请输入原因"
                    />
                  </>
                }
                onConfirm={async () => {
                  const { code, message: msg } = await byPassFeedBack({
                    releaseTarNo: this.releaseTarNo,
                    feedback,
                    useful: false,
                  })
                  message.success(msg)

                  console.log('onConfirm', feedback)
                }}>
                <a className="ml-[20px] cursor-pointer">
                  <FrownOutlined />
                  无用
                </a>
              </Popconfirm>
            </div>
          </div>
          <div className="mt10 mb20 flex">
            <div className="mr100">
              <span className="font-bold">发布单号：</span>
              <span>{reportData.releaseTarNo}</span>
            </div>
            <div className="mr100">
              <span className="font-bold">验证开始时间：</span>
              <span>{reportData.verifyStartTime}</span>
            </div>
            <div className="">
              <span className="font-bold">验证结束时间：</span>
              <span>{reportData.verifyEndTime}</span>
            </div>
          </div>

          {/* {this.renderAssoDesc()} */}
          {/* 甘特图之类的不再需要了 */}
        </>
        {this.renderModalView()}
        {this.renderErrorEventModal()}
        {this.renderSceneEventModal()}
        {this.renderResultEventModal()}
        <ByPassResWithChart
          webSiteList={webSiteList}
          setRadio={this.setRadio}
          reportData={reportData}
          eventPoint={ep}
          radioValue={radioValue}
        />

        <div className="">
          <CurrreleaseTarDiff
            siteReport={siteReport}
            leftDiff={leftDiff}
            rightDiff={rightDiff}
            onRowLikeDiff={this.onRowLikeDiff}></CurrreleaseTarDiff>
        </div>
        <div className="p10 diffBorder">
          {/* 有差异才展示划分依据 */}
          {this.renderShowDivide(siteReport)}
          {this.renderContentByDivide(reportList, subReportList, siteReport)}
          {<DiffStat platform={radioValue} tenantId={tenantId} />}
        </div>
      </div>
    )
  }
}

function mapStateToProps({ common }) {
  const { webSite = {} } = common || {}
  return { webSite }
}
export default connect(mapStateToProps)(Index)
