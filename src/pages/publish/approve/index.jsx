import React from 'react'

import {
  ModalView,
  PageQueryProTableView,
  ProTableView,
  SelectView,
  UploadBatch,
  WarningView,
} from '@/components/antdView'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import FeishuReportLink from '@/components/FeishuReportLink'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import { dataSourceSelectArr, publishTypeOpt, isAutoCreatedOptions } from '@/config/bypass'
import { getFetchUrl, getFetchUrlOld } from '@/config/serviceUrl'
import { approvelistColumn, detailColumn, detailForNSEColumn } from '@/model/approve/table'
import { filterRuleGroup } from '@/model/common'
import { reportColumns } from '@/model/report/table'
import { setPublishEnum } from '@/store/stateSlice/publish'
import { getEnv, isTeant, urlTypeEnum } from '@/utils'
import { isCanOption } from '@/utils/member'
import { getPublishUrl, getReleaseOrderEvent, releaseNoIsNew } from '@/utils/publish'
import { SearchOutlined } from '@ant-design/icons'
import { querystring } from '@ctrip/nfes-util'
import { Button, Card, Input, Select, Spin, Table } from 'antd'
import ReactDiffViewer from 'react-diff-viewer-esm'
import { connect } from 'react-redux'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { getQConfig } from '@/services/common'
const { TextArea } = Input
import MarkDown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
import customClog, * as clogging from '@/utils/clogging'
import './index.less'
import ByPassRes from '../report/components/ByPassRes'
import { getPuhlishEvent, getPuhlishEventForOld } from '../utils'
import DiffViewer from '../list/components/DiffViewer'
import DiffCompare from '../list/components/DiffCompare'

@MyHocPage
class Index extends MyBasePage {
  // Initial Page
  static title = '发布单审核|风控决策引擎'
  pageName = 'publish-list'
  pageId = '1111'
  MyModalRef = React.createRef()
  selectParam = {
    epNo: '',
    platform: '',
    releaseTarNam: '',
    releaseTarNo: '',
    team: '',
    status: [],
    isAutoCreated: '',
  }
  env = getEnv()
  clickIndex = 0
  comment = ''
  remark = ''
  selectedRows = []
  state = {
    selectedBypPass: '3',
    pub: {},
    dataPP: {},
    remark: '',
    modalViewType: 'add',
    shoppingCart: [],
    releaseTar: {},
    searchType: '',
    newRuleGroup: [],
    columnsStateMap: {
      teamdesc: {
        show: false,
      },
    },
    loading: false,
    // 和分页查询有关
    current: 1,
    pageSize: 10,
    totalCount: 0,
    lastParam: {}, //保存上一次
    releaseLimitData: {
      diffRateByPassAndOnline: '0.1', // 规则1
      divisionRateByPassAndOnline: '2', // 规则2
      diffCountRate: '0.1', // 规则3
    },
    recordClickState: {}, //记录旁路验证任务详情中的list项 是否点击过
  }
  constructor(props) {
    super(props)
  }
  initData() {
    let approve = this.getQConfig('publish', 'publish_approve')
    let qconfigCommon = this.getQConfig('common')
    const reptColumns = reportColumns()
    return {
      qconfigData: {
        approve,
        common: qconfigCommon,
      },
      reptColumns,
    }
  }
  async getCommEnum() {
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      await dispatch(setPublishEnum(publishRedux.publishType))
    }
  }
  async getQConfigLimitData() {
    const { code: limitCode, data: limitData } = await getQConfig('logLimit')
    return limitData
  }
  getReleaseTarList = async (selectParam, cur = 1, pageSize = 10) => {
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType, commEnum },
    } = this.props
    const searchParam = selectParam || this.selectParam
    let param = {}
    const releaseTarNo = querystring('releaseOrderNo', location.href)
    Object.keys(searchParam).forEach((key) => {
      if (searchParam[key]) {
        param[key] = searchParam[key]
      }
    })

    if (releaseTarNo) {
      param['releaseTarNo'] = releaseTarNo
    }
    if (param.status.length == 0) {
      param.status = ['PENDING', 'SECOND_PENDING']
    }
    //防止以下情况：点击搜索，切换搜索条件但不点击搜索，点击页码时把搜索条件带入;
    if (!(Object.keys(searchParam).length == 1 && searchParam?.releaseTarNo)) {
      //releaseTarNo特殊，点击查看时也会调用同一接口
      this.setState({ lastParam: { ...param } })
    }

    let releaseTar = {}
    let totalCount = 0
    if (publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/queryPage',
        param: {
          ...param,
          source: 'approve',
          pageNo: cur,
          pageSize,
          epNos: param?.epNos ? [param.epNos] : [],
        },
        urlType: urlTypeEnum.OLD,
      })
      releaseTar.body = list?.body?.data
      totalCount = list?.body?.totalCount
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/listAll',
        param: {
          ...param,
          source: 'approve',
          pageNo: cur,
          pageSize,
          epNos: param?.epNos ? [param.epNos] : [],
        },
      })
      releaseTar.body = list?.body?.data
      totalCount = list?.body?.totalCount
    }
    if (releaseTar.body) {
      releaseTar.body.map((item, index) => {
        const status = item.status
        item.key = item.releaseTarNo //表格渲染时每行数据都要有个key
        let epNosDesc = []
        item.epNos?.forEach((epno, index) => {
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          epNosDesc.push(epnodesc)
        })
        item['epNosDesc'] = epNosDesc
        item.statusDesc = commEnum.MapObj.releaseStatusMap[item.status]
        item.teamdesc = item.team ? commEnum.MapObj.ruleGroupMap[item.team] : ''
      })
    }
    return { releaseTar, totalCount }
  }
  componentDidMount = async () => {
    let { newRuleGroup } = this.state
    const { qconfigData, reptColumns } = this.initData()
    await this.getCommEnum()
    const releaseLimitData = await this.getQConfigLimitData()

    console.log('releaseLimitData-----', releaseLimitData)

    const { releaseTar, totalCount } = await this.getReleaseTarList()
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
    } catch (e) {
      clogging.custom({
        type: 'error',
        title: 'publish.approve页面componentDidMount方法出错',
        message: e.message,
      })
      console.log(e)
    }
    this.setState({
      releaseTar,
      newRuleGroup,
      qconfigData,
      reptColumns,
      totalCount,
      releaseLimitData,
    })
  }
  onAudit = async (status, type) => {
    this.setState({
      loading: true,
    })
    const {
      selectedRowKeys,
      currentTar: {
        releaseTarNo,
        releaseVerifyRemark,
        canSkipSecondAudit,
        canSecondAudit,
        reportFiles = [],
      },
      reportData,
    } = this.state

    const { publishRedux } = this.props
    const releaseOrderEvent = getReleaseOrderEvent(status)
    let puhlishEvent = releaseOrderEvent
    // // puhlishEvent = 'FIRST_PASSED'

    // // 判断是否需要二次审批
    // if (
    //   getPuhlishEvent(reportData) &&
    //   'PENDING' == this.state.currentTar.status &&
    //   !canSkipSecondAudit
    // ) {
    //   puhlishEvent = 'FIRST_PASSED'
    // }
    // if (canSecondAudit) {
    //   // 能跳过二审，则直接通过
    //   puhlishEvent = releaseOrderEvent
    // }
    // if (status == 'REJECTED') {
    //   // 拒绝时，还用旧的逻辑
    //   puhlishEvent = releaseOrderEvent
    // }
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const that = this

    let fileObj = { reportFiles }
    console.log('fileObj', fileObj)
    let result = {}
    const params = {
      releaseTarNo,
      releaseVerifyRemark: releaseVerifyRemark,
      currentStatus: this.state.currentTar.status,
      event: puhlishEvent,
      ...fileObj,
    }
    console.log('params审核', params)
    console.log('publishRedux---', publishRedux)
    if (publishRedux.publishType == '1') {
      result = await this.fetchData({
        url: 'configs/rule/release-tar/apply',
        param: params,
        urlType: urlTypeEnum.OLD,
        showMsg: false,
      })
    } else {
      result = await this.fetchData({
        url: 'configs/rule/release_order/apply',
        param: params,
        showMsg: false,
      })
    }

    let title = '审核通过'
    this.setState({
      loading: false,
    })
    const isSecond = releaseNoIsNew(releaseTarNo)
      ? getPuhlishEvent(reportData)
      : getPuhlishEventForOld(reportData)
    if (isSecond && !canSkipSecondAudit) {
      if (status == 'FIRST_PASSED') {
        title = '初审通过'
      }
      if (status == 'PASSED') {
        title = '复审通过'
      }
      if (status == 'REJECTED') {
        title = '审核拒绝，发布流程终止'
      }
    } else {
      if (status == 'PASSED') {
        title = '审核通过，进入发布流程'
      }
      if (status == 'REJECTED') {
        title = '审核拒绝，发布流程终止'
      }
    }
    WarningView({
      title: '审核结果',
      content: (
        <>
          <div>{result.code == '0' ? title : result.message}</div>
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          if (type != 'batch') {
            that.MyModalRef.current.hide()
          }
          that.destroy()
        }
      },
    })
  }
  destroy = async () => {
    const param = {}
    Object.keys(this.selectParam).forEach((key) => {
      if (this.selectParam[key]) {
        param[key] = this.selectParam[key]
      }
    })
    const { releaseTar, totalCount } = await this.getReleaseTarList(
      this.selectParam,
      1,
      this.state.pageSize
    )
    this.selectedRows = []
    this.setState({
      releaseTar,
      selectedRowKeys: [],
      totalCount,
      current: 1, //关闭后重新请求，页码更新
    })
  }

  queryReportV2 = async (releaseTarNo) => {
    let result = {}
    let url = 'bypass_monitor/configs/bypass/report/queryV2'

    let params = {
      includeDetail: true,
      releaseTarNo: releaseTarNo,
    }
    if (isTeant) {
      params.tenantId = this.state.tenantId
    }
    result = await this.fetchData({
      url: url,
      method: 'GET',
      params,
    })

    if (result.code == '0') {
      return result.body
    }
    return {}
  }
  onRowClick = async (record, event) => {
    const { releaseTarNo, status } = record
    const { publishRedux } = this.props
    if (event.target.className != 'lookrow') {
      return
    }

    let result = {},
      reportData = {},
      reportDataV2 = {}
    if (publishRedux.publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/list',
        param: { releaseTarNo, source: 'approve', status: [status] },
        urlType: urlTypeEnum.OLD,
      })
      try {
        reportDataV2 = (await this.queryReportV2(releaseTarNo)) || {}
      } catch (error) {
        customClog({
          type: 'error',
          title: 'report_exist接口服务报错',
          message: error.message,
        })
      }

      result.body = list.body
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/detail',
        param: { releaseTarNo, source: 'approve', status: [status] },
      })
      try {
        reportDataV2 = (await this.queryReportV2(releaseTarNo)) || {}
      } catch (error) {
        customClog({
          type: 'error',
          title: 'report_exist接口服务报错',
          message: error.message,
        })
      }

      result.body = list.body.data
    }

    reportData = {
      ...reportDataV2,
    }
    this.setState(
      {
        currentTar: result.body[0],
        modalViewType: 'edit',
        reportData,
        recordClickState: {},
      },
      () => {
        this.MyModalRef.current.show()
      }
    )
  }
  setColumnsStateMap = (val) => {
    this.setState({
      columnsStateMap: val,
    })
  }
  onRuleDiff = async (record, event) => {
    const { recordClickState } = this.state
    const { common } = this.state.qconfigData
    const { publishRedux } = this.props
    const diffDesc = common.diffDesc
    let diffList = []
    if (event.target.className != 'rowdiff') {
      return
    }
    const { ruleNo, ruleVersion, ruleCartType } = record
    const param = {
      ruleNo,
      ruleVersion,
      type: ruleCartType,
    }
    this.setState({
      loading: true,
    })
    let result = {}
    if (publishRedux.publishType == '0') {
      result = await this.fetchData({ url: `configs/diff/ruleVersionCompare`, param })
    } else {
      result = await this.fetchData({
        url: `configs/diff/ruleVersionCompare`,
        param,
        urlType: urlTypeEnum.OLD,
      })
    }

    const newClickState = { ...recordClickState }
    newClickState[record?.key || record?.id] = true
    this.setState({
      loading: false,
      recordClickState: newClickState, //设置规则差异被点击过
    })
    if (result.code == '0') {
      const { code, message, body } = result
      const { leftGraphJson, rightGraphJson } = body || {}
      let { rightValue, leftValue, scenesScriptDiff } = result.body
      leftValue = leftValue || {}
      for (let key in rightValue) {
        if (['ruleContent', 'content', 'valueScript', 'scriptBody'].includes(key)) {
          //scriptBody要走codeEdit组件
          diffList.push(
            <DiffEditor original={leftValue[key]} modified={rightValue[key]}></DiffEditor>
          )
          break
        }
        let past = ''
        let current =
          typeof rightValue[key] == 'object'
            ? JSON.stringify(rightValue[key], null, 4)
            : String(rightValue[key])
        if (typeof leftValue[key] == 'object') {
          past = JSON.stringify(leftValue[key], null, 4)
        } else if (leftValue[key] != undefined) {
          past = String(leftValue[key])
        }
        diffList.push(
          <div className="mb20 diffBorder overflow-auto max-h500">
            <ReactDiffViewer
              leftTitle={`${diffDesc[key] || key}(线上)`}
              rightTitle={`${diffDesc[key] || key}(旁路)`}
              oldValue={past}
              newValue={current}
            />
          </div>
        )
      }
      if (scenesScriptDiff && scenesScriptDiff.length > 0) {
        //只有场景下有多个脚本框，庆安搞出来的玩意，V1.8
        const colums = [
          {
            title: 'sceneCodes',
            dataIndex: 'sceneCodes',
          },
          {
            title: 'value',
            dataIndex: 'age',
            render: (value, record) => {
              return (
                <ReactDiffViewer
                  leftTitle={`left`}
                  rightTitle={`right`}
                  oldValue={record.left || ''}
                  newValue={record.right || ''}
                />
              )
            },
          },
        ]
        const table = (
          <div className="mt20">
            <Table columns={colums} dataSource={scenesScriptDiff} bordered pagination={false} />
          </div>
        )
        diffList.push(table)
      }
      if (leftGraphJson) {
        ModalView.show({
          title: '版本差异详情（左生产，右旁路）',
          width: '100%',
          isButtonShow: false,
          content: (
            <div>
              <DiffCompare
                details={body}
                ruleNo={ruleNo}
                ruleVersion={ruleVersion}
                ruleCartType={ruleCartType}
              />
            </div>
          ),
        })
      } else {
        ModalView.show({
          title: '版本差异详情',
          width: '80%',
          isButtonShow: false,
          // content: diffList,
          content: (
            <div>
              <DiffViewer
                details={body}
                diffDesc={diffDesc}
                isNewEgnine={publishRedux.publishType == '0'}
              />
            </div>
          ),
        })
      }
    } else {
      WarningView({
        title: '差异结果',
        content: <div className="mt20">{result.message}</div>,
      })
    }
  }
  renderTitle() {
    const { currentTar } = this.state
    const {
      publishRedux: {
        commEnum: { MapObj },
      },
    } = this.props
    try {
      return MapObj.releaseStatusMap[currentTar.status]
    } catch (e) {
      clogging.custom({
        type: 'error',
        title: 'publish.approve页面renderTitle方法出错',
        message: e.message,
      })
      console.warn(e)
    }
  }
  getPublishDetail = () => {
    const { currentTar, qconfigData } = this.state
    console.log('回显getPublishDetail--', currentTar)
    const {
      publishRedux: {
        commEnum: { MapObj },
      },
      env,
    } = this.props
    const { platform, team, epNos } = currentTar
    let data = []
    const ruleRootUrl = qconfigData.common.ruleRootPublishUrl
    const urlForLink = qconfigData.common.urlForLink
    currentTar.histories.forEach((item, index) => {
      const { ruleNo, createUserName, createAt, ruleVersion } = item
      const ruleCartType = item.historyId.type
      const isLink = urlForLink.includes(ruleCartType)
      const linkUrl = getPublishUrl(ruleRootUrl, { ...item, ruleCartType, epNos }, isLink)
      data.push({
        ...item,
        key: ruleNo,
        ruleNo,
        ruleCartTypeDesc: MapObj.historyTypeMap[ruleCartType],
        ruleCartType,
        platform,
        teamdesc: team ? MapObj.ruleGroupMap[team] : '',
        createUserName,
        createAt,
        ruleVersion,
        linkUrl,
        importType: item.type,
        enable: item.enable ? '启用' : '禁用',
      })
    })
    return data
  }
  getReportData = () => {
    const { releaseTarNo, verifyEndTime, verifyStartTime, summaryReport } =
      this.state.reportData || {}
    const { totalCount, totalDiffCount } = summaryReport || {}
    return [
      {
        ...this.state.reportData,
        diffCount: totalDiffCount,
        releaseTarNo,
        totalCount,
        verifyEndTime,
        verifyStartTime,
        key: releaseTarNo,
      },
    ]
  }
  renderBtn() {
    const { currentTar } = this.state
    if (!currentTar.verifyStartTime) {
      //跳过旁路
      return (
        <div className="mt10 ">
          <span className="inline-block font-bold w100">旁路验证结果：</span>
          <span className="c-#00710D font-bold">跳过旁路</span>
        </div>
      )
    }
    if (currentTar.status == 'PENDING') {
      return (
        <div className="mt10 ">
          <span className="inline-block font-bold w100">旁路验证结果：</span>
          <span className="c-#00710D font-bold">旁路验证通过</span>
        </div>
      )
    } else if (currentTar.status == 'CANCELED') {
      return (
        <div className="mt10">
          <span className="inline-block font-bold w100">旁路验证结果：</span>
          <span className="c-#FF0000 font-bold">旁路验证失败</span>
        </div>
      )
    }
  }
  renderRemark() {
    const { currentTar } = this.state
    console.log('renderRemark详情回显--', currentTar)
    const {
      publishRedux: { publishType },
    } = this.props
    return (
      <>
        <div className="flex mt10">
          <div className="font-bold w100">旁路验证总结：</div>
          <TextArea
            style={{ height: 50, width: '90%' }}
            value={currentTar.releaseVerifyRemark}
            disabled={true}
          />
        </div>
        {currentTar?.reportFiles &&
          currentTar?.reportFiles?.length > 0 &&
          isCanOption(this.props.userInfo.roles, ['B00000078', 'FP31954']) && (
            <div className="flex mt10">
              <div className="font-bold w100">上线申请报告：</div>
              <div>
                <UploadBatch
                  showUploadButton={false}
                  showRemoveIcon={false}
                  publishType={publishType}
                  defaultFileList={currentTar?.reportFiles
                    ?.filter((item) => item.type !== 'FEISHU_DOC')
                    ?.map((item) => {
                      return {
                        key: item.fileId,
                        uid: item.fileId,
                        name: item.fileName,
                        status: 'done',
                        downloadUrl:
                          publishType == '0'
                            ? getFetchUrl(`configs/rule/release_order/downloadReport/${item.fileId}`)
                            : getFetchUrlOld(
                                this.env,
                                `configs/rule/release-tar/downloadReport/${item.fileId}`
                              ),
                      }
                    })}
                />
                {currentTar?.reportFiles
                  ?.filter((item) => item.type === 'FEISHU_DOC')
                  ?.map((item) => (
                    <FeishuReportLink key={item.url} url={item.url} showApproveTip />
                  ))}
              </div>
            </div>
          )}
      </>
    )
  }
  renderModalView = () => {
    const {
      modalViewType,
      currentTar = {},
      reptColumns,
      reportData,
      releaseLimitData,
      recordClickState, //记录点击过的
    } = this.state
    const { publishRedux } = this.props

    const { canSkipSecondAudit, releaseTarNo } = currentTar
    if (modalViewType != 'edit') {
      return
    }
    let okText = '审核通过',
      cancelText = '审核拒绝',
      eventStatus = 'PASSED'
    // if (currentTar.canSecondAudit) {
    // if (getPuhlishEvent(reportData) && !canSkipSecondAudit) {
    const isSecond = releaseNoIsNew(releaseTarNo)
      ? getPuhlishEvent(reportData)
      : getPuhlishEventForOld(reportData)
    if (isSecond && !canSkipSecondAudit) {
      //需要复审的
      if (currentTar.status == 'PENDING') {
        okText = '初审通过'
        cancelText = '初审拒绝'
        eventStatus = 'FIRST_PASSED'
      }
      if (currentTar.status == 'SECOND_PENDING') {
        okText = '复审通过'
        cancelText = '复审拒绝'
        eventStatus = 'PASSED'
      }
    }
    let isDiffCountRate
    let limitDiffRate = releaseLimitData.diffCountRate
    if (reportData) {
      const { diffCount, totalCount, tripDiffCount, tripTotalCount } = reportData

      const diffCountRate = Math.abs(parseFloat(diffCount) / parseFloat(totalCount))
      const tripDiffCountRate = Math.abs(parseFloat(tripDiffCount) / parseFloat(tripTotalCount))
      if (diffCountRate > limitDiffRate || tripDiffCountRate > limitDiffRate) {
        isDiffCountRate = true
      }
    }
    const childElem = (
      <ModalView
        title={'发布单详情'}
        width={'60%'}
        ref={this.MyModalRef}
        isButtonShow
        okText={okText}
        cancelText={cancelText}
        onOk={() => this.onAudit(eventStatus)}
        onClose={() => this.onAudit('REJECTED')}>
        <ProTableView
          columns={
            publishRedux.publishType == '0' ? detailForNSEColumn(recordClickState) : detailColumn
          }
          toolBarRender={false}
          dataSource={this.getPublishDetail()}
          pagination={{ hideOnSinglePage: true }}
          onRowClick={this.onRuleDiff}
        />
        {currentTar.verifyStartTime && currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
          <div className="mt20 mb20">
            <ProTableView
              columns={reptColumns?.detailForTarNo}
              toolBarRender={false}
              pagination={{ hideOnSinglePage: true }}
              dataSource={this.getReportData()}
            />
          </div>
        )}

        {reportData?.summaryReport?.totalCount > 0 && (
          <>
            {/* <ByPassRes reportData={reportData} radioValue={'CTRIP'} />

            <ByPassRes reportData={reportData} radioValue={'TRIP'} /> */}

            <Card className="card-wrap bypass-res-card mb-[10px] border-revert">
              <MarkDown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                {reportData.shaSiteReport.richText}
              </MarkDown>
            </Card>
            <Card className="card-wrap bypass-res-card mb-[10px] border-revert">
              <MarkDown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                {reportData.sgpSiteReport.richText}
              </MarkDown>
            </Card>
          </>
        )}

        <div className="mb10">
          {/* 待审核表单 */}
          <span className="font-bold font-size-15 w100 inline-block">数据来源：</span>
          {/* {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'} */}
          {dataSourceSelectArr.filter((item) => item?.value === currentTar.dataSource)?.[0]?.desc ||
            '-'}
        </div>
        <div className="mb10">
          <span className="font-bold w100 font-size-15 inline-block">发布单名称：</span>
          {currentTar.releaseTarName}
        </div>
        <div className="mb10">
          <span className="font-bold w100 font-size-15 inline-block">发布单描述：</span>
          {currentTar.releaseDesc}
        </div>
        <div className="font-bold mb10">
          <span className="inline-block font-bold w100 font-size-15">发布单状态：</span>
          <span className="cFF0000">{this.renderTitle()}</span>
        </div>
        <div className="mb10">
          <span className="font-bold font-size-15 w100 inline-block">旁路时间：</span>
          {currentTar.verifyStartTime ? (
            <>
              {currentTar.verifyStartTime}
              <span className="font-bold"> 至 </span>
              {currentTar.verifyEndTime}
            </>
          ) : (
            '跳过旁路'
          )}
        </div>
        {this.renderBtn()}
        {this.renderRemark()}
        {/* 旁路报告结论显示出来了，这个不需要了 */}
        {/* {isDiffCountRate && (
          <div className="mb10 cFF0000 font-bold mt10">旁路验证差异量较大，请谨慎发布！！！</div>
        )} */}
      </ModalView>
    )
    return childElem
  }
  onEnumChange = (value, type) => {
    if (type == 'status') {
      let index = -1
      this.selectParam.status = value
      return
    }
    this.selectParam[type] = value
  }
  search = async (param = this.selectParam, newCur = 1, newPageSize = 10) => {
    const { releaseTar, totalCount } = await this.getReleaseTarList(param, newCur, newPageSize)
    this.setState({
      releaseTar,
      searchType: 'search',
      totalCount,
    })
  }

  //处理当前页数
  handlePageStatus = async (newCur, newPageSize) => {
    this.setState({ current: newCur, pageSize: newPageSize })
    // 切换后重新请求
    await this.search(this.state.lastParam, newCur, newPageSize)
  }

  //点击搜索按钮时--需要把currentPage变为1
  handleSearch = async () => {
    this.setState({ current: 1 })
    await this.search(this.selectParam, 1, this.state.pageSize)
  }

  globalSearch = (val) => {
    const { releaseTar } = this.state
    if (!releaseTar.body || releaseTar.body.length < 1) {
      return
    }
    if (!val) {
      this.setState({
        globalSearchRelease: releaseTar,
        selectedRowKeys: [],
        searchType: 'global',
      })
      return
    }
    let releaseList = releaseTar.body.filter((item, index) => {
      let isCheck = false
      try {
        if (
          item.createUserName.indexOf(val) > -1 ||
          item.epNos.join(',').indexOf(val) > -1 ||
          item.releaseTarNo.indexOf(val) > -1 ||
          item.releaseTarName.indexOf(val) > -1
        ) {
          isCheck = true
        }
      } catch (e) {
        clogging.custom({
          type: 'error',
          title: 'publish.approve页面globalSearch方法出错',
          message: e.message,
        })
        console.log(e)
      }
      return isCheck
    })
    this.setState({
      globalSearchRelease: { body: releaseList },
      selectedRowKeys: [],
      searchType: 'global',
    })
  }
  onPublishTypChange = async (value) => {
    const { dispatch } = this.props
    await dispatch(setPublishEnum(value))
    let { releaseTar, totalCount } = await this.getReleaseTarList(
      this.selectParam,
      1,
      this.state.pageSize
    )
    this.setState({
      releaseTar,
      totalCount,
      current: 1,
    })
  }
  renderDOM() {
    const {
      selectedRowKeys,
      qconfigData,
      title,
      releaseTar,
      globalSearchRelease,
      searchType,
      newRuleGroup,
      current,
      pageSize,
      totalCount,
    } = this.state
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType, commEnum },
      tenantDomain: { domainList },
    } = this.props
    return (
      <>
        <div className="p24 bg-#fff search">
          {window.tenantAndDomain?.rsk_tenant_id == 'finance' && (
            <div className="flex">
              <div className="flex items-center searchItem w30%">
                <label className="w20% text-right">发布类型</label>
                <div className="w80% pl10 pr10">
                  <SelectView
                    option={publishTypeOpt}
                    defaultValue={publishType}
                    onChange={(val) => this.onPublishTypChange(val)}
                  />
                </div>
              </div>
            </div>
          )}
          <div className="flex " style={{ flexWrap: 'wrap' }}>
            {!isTeant && (
              <div className="flex items-center searchItem w30% mt-[20px]">
                <label className="w20% text-right">接入点</label>
                <div className="w80% pl10 pr10">
                  <SelectView
                    option={eventPointRead?.readList}
                    onChange={(val) => this.onEnumChange(val, 'epNos')}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center searchItem w30% mt-[20px]">
              <label className="w20% text-right">发布单名称 </label>
              <div className="w80% pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarName')} />
              </div>
            </div>
            {!isTeant &&
              (publishType == '0' ? (
                <>
                  <div className="flex items-center searchItem w30% mt-[20px]">
                    <label className="w20% text-right">所属风险域 </label>
                    <div className="w80% pl10 pr10">
                      <Select
                        style={{ width: '100%' }}
                        // value={riskDomain}
                        allowClear
                        showSearch
                        options={domainList}
                        fieldNames={{ label: 'domainName', value: 'domainId' }}
                        onChange={(val) => this.onEnumChange(val, 'riskDomain')}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center searchItem w30% mt-[20px]">
                    <label className="w20% text-right">所属团队 </label>
                    <div className="w80% pl10 pr10">
                      <Select
                        style={{ width: '100%' }}
                        // value={team}
                        allowClear
                        showSearch
                        options={newRuleGroup}
                        fieldNames={{ label: 'desc', value: 'name' }}
                        onChange={(val) => this.onEnumChange(val, 'team')}
                      />
                    </div>
                  </div>
                </>
              ))}

            <div className="flex items-center searchItem w30% mt-[20px]">
              <label className="w20% text-right">发布单编号 </label>
              <div className="w80% pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarNo')} />
              </div>
            </div>
            <div className="flex items-center searchItem w30% mt-[20px]">
              <label className="w20% text-right">发布单状态 </label>
              <div className="w80% pl10 pr10">
                <SelectView
                  mode={'multiple'}
                  option={[
                    {
                      key: 'PENDING',
                      code: 'PENDING',
                      desc: `待审核`,
                    },
                    {
                      key: 'SECOND_PENDING',
                      code: 'SECOND_PENDING',
                      desc: `待复审`,
                    },
                  ]}
                  onChange={(val) => this.onEnumChange(val, 'status')}
                />
              </div>
            </div>
            <div className="flex items-center searchItem w30% mt-[20px]">
            <label className="w20% text-right">是否自动创建</label>
              <div className="w80% pl10 pr10">
                <SelectView
                  option={isAutoCreatedOptions}
                  onChange={(val) => this.onEnumChange(val, 'isAutoCreated')}
                />
              </div>
            </div>
          </div>
          <div className="mt30 text-center borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={() => this.handleSearch()}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bg-#fff mt30">
          <PageQueryProTableView
            columns={approvelistColumn(publishType)}
            dataSource={releaseTar.body || []}
            columnsState={{
              value: this.state.columnsStateMap,
              onChange: this.setColumnsStateMap,
            }}
            onRowClick={this.onRowClick}
            current={current}
            pageSize={pageSize}
            handlePageStatus={this.handlePageStatus}
            totalCount={totalCount}
            pagination={{
              showSizeChanger: true,
            }}
          />
        </div>
      </>
    )
  }

  render() {
    const { loading } = this.state
    const { eventPoint, publishRedux, eventPointRead, eventPointWrite } = this.props

    return (
      <div>
        <Spin spinning={loading}>
          {this.renderDOM()}
          {this.renderModalView()}
        </Spin>
      </div>
    )
  }
}

function mapStateToProps(state) {
  const { publishRedux = {} } = state
  return { publishRedux }
}
export default connect(mapStateToProps)(Index)
