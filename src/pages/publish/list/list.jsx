import React from 'react'
// import Head from '@ctrip/nfes-next/head'
import {
  ConfirmView,
  InfoView,
  ModalView,
  PageQueryProTableView,
  ProTableView,
  SelectBox,
  SelectView,
  UploadBatch,
  WarningView,
} from '@/components/antdView'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import FeishuReportLink from '@/components/FeishuReportLink'
import { getQConfig } from '@/services/common'
import {
  formatArrToObj,
  getEnv,
  isTeant,
  platformEnum,
  platform as siteType,
  uniqueArr,
  urlTypeEnum,
} from '@/utils'
import { batchUploadFile } from '@/utils/file'
import { SearchOutlined } from '@ant-design/icons'
import { querystring } from '@ctrip/nfes-util'
import { Button, Card, Input, Radio, Select, Spin, Table } from 'antd'
const { TextArea } = Input
import MarkDown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
import AuthWrapper from '@/components/AuthWrapper'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import { byPassConfig, byPassConfigMap, dataSourceSelectArr, publishTypeOpt, isAutoCreatedOptions } from '@/config/bypass'
import { getFetchUrl, getFetchUrlOld } from '@/config/serviceUrl'
import { filterRuleGroup } from '@/model/common'
import { publishColumns } from '@/model/publish/table'
import { publishColumns as shoppingColumns } from '@/model/shoppingCart/table'
import { setPublishEnum, setPublishType, setRelatedTenants } from '@/store/stateSlice/publish'
import customClog from '@/utils/clogging'
import { getPublishUrl, getReleaseOrderEvent, getStatusByPage } from '@/utils/publish'
import { extractFeishuUrl, parseFeishuLink, FEISHU_LINK_ERROR_TEXT } from '@/utils/feishuLink'
import ReactDiffViewer from 'react-diff-viewer-esm'
import { connect } from 'react-redux'
// import './list.ctc.css'
import './list.less'
import ByPassResWithChart from '../report/components/ByPassResWithChart'
import ByPassRes from '../report/components/ByPassRes'
import DiffCompare from './components/DiffCompare'
import DiffViewer from './components/DiffViewer'

//是否从发布管理进来的

@MyHocPage
class List extends MyBasePage {
  pageName = 'publish-list'
  pageId = '1111'
  isByPassList = location.pathname.indexOf('bypass/list') > -1 ? true : false
  pageTitle = '旁路验证任务'
  MyModalRef = React.createRef()
  ProTableRef = React.createRef()
  clickIndex = 0
  releaseTarName = ''
  releaseDesc = ''
  releaseVerifyRemark = ''
  isCanFetch = true //防抖功能用
  env = getEnv()
  state = {
    selectedBypPass: '3',
    pub: {},
    dataPP: {},
    desc: '',
    modalViewType: 'add',
    shoppingCart: [],
    releaseTar: {},
    searchType: '',
    newRuleGroup: [],
    selectedBypDataSource: 'REALTIME_FLOW',
    columnsStateMap: {
      relatedEpNosDesc: {
        show: isTeant ? true : false,
      },
      teamdesc: {
        show: false,
      },
    },
    loading: false,
    releaseTarNo: '',
    selectParam: {
      epNo: '',
      platform: '',
      releaseTarName: '',
      releaseTarNo: '',
      team: '',
      status: [],
      onlyCareMine: 'false',
      isAutoCreated: '',
    },
    reportFile: {},
    reportMode: 'file',
    reportLink: '',
    isNoopFlow: false,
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
    isDiffRateByPassAndOnline: false, // 规则1：∣旁路拒绝率−生产拒绝率∣>10%
    isDivisionRateByPassAndOnline: false, //规则2：旁路拒绝率/生产拒绝率​>2
    isDiffCountRate: false, //规则3：差异量>10%
    isDiffTime: false, // 旁路耗时过短
    recordClickState: {}, //记录旁路验证任务详情中的list项 是否点击过

    reportData: {},
    radioValue: this.props?.webSite.list[0]?.value || 'CTRIP',
    webSiteList: this.props?.webSite.list || [],
  }
  constructor(props) {
    super(props)
  }
  initData() {
    const releaseOrderNo = querystring('releaseOrderNo', location.href)
    let qconfigList = this.getQConfig('publish', 'publish_list')
    let qconfigCommon = this.getQConfig('common')

    return {
      qconfigData: {
        list: qconfigList,
        common: qconfigCommon,
      },
      publishColummns: publishColumns,
      selectParam: {
        ...this.state.selectParam,
        releaseTarNo: releaseOrderNo,
      },
    }
  }
  async getCommEnum() {
    const releaseOrderNo = querystring('releaseOrderNo', location.href)
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      await dispatch(setPublishEnum(publishRedux.publishType))
    }
    if (releaseOrderNo) {
      if (/^RT\d+/.test(releaseOrderNo)) {
        //带了参数，RT发布单，类型改为决策引擎
        await dispatch(setPublishType('1'))
      } else {
        //带了参数，RO发布单，类型改为新决策引擎(nse)
        await dispatch(setPublishType('0'))
      }
    }
  }
  async getQConfigLimitData() {
    const { code: limitCode, data: limitData } = await getQConfig('logLimit')
    return limitData
  }
  componentDidMount = async () => {
    let { newRuleGroup } = this.state
    const { qconfigData, publishColummns, selectParam } = this.initData()
    await this.getCommEnum()
    const releaseLimitData = await this.getQConfigLimitData()
    const { releaseTar, totalCount } = await this.getReleaseTarList(selectParam)
    const statusForSearch = getStatusByPage(
      this.isByPassList ? 'bypassList' : 'bypassTask',
      this.props.publishRedux.commEnum.releaseTarStatus
    )
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
    } catch (e) {
      customClog({
        type: 'error',
        title: 'publish.list页面componentDidMount方法出错',
        message: e.message,
      })
      console.log(e)
    }
    this.setState({
      releaseTar,
      newRuleGroup,
      qconfigData,
      publishColummns,
      selectParam,
      statusForSearch,
      totalCount,
      releaseLimitData,
    })
  }
  getReleaseTarList = async (selectParam, cur = 1, pageSize = 10) => {
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType, commEnum },
    } = this.props
    const searchParam = selectParam || this.state.selectParam

    let param = {}
    Object.keys(searchParam).forEach((key) => {
      if (searchParam[key]) {
        param[key] = searchParam[key]
      }
    })
    if (!this.isByPassList && searchParam['status']?.length == 0) {
      //从旁路验证任务进入的，默认只查验证中、旁路验证完成、旁路验证取消、离线验证中、离线验证完成五种状态
      param['status'] = [
        'VERIFYING',
        'VERIFIED',
        'VERIFY_CANCEL',
        'OFFLINE_VERIFYING',
        'OFFLINE_VERIFIED',
      ]
    }

    //防止以下情况：点击搜索，切换搜索条件但不点击搜索，点击页码时把搜索条件带入;
    if (!(Object.keys(searchParam).length == 1 && searchParam?.releaseTarNo)) {
      //releaseTarNo特殊，点击查看时也会调用同一接口
      this.setState({ lastParam: { ...param } })
    }

    let releaseTar = {}
    let totalCount = 0
    // 老引擎
    if (publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/queryPage',
        param: {
          ...param,
          source: 'list',
          pageNo: cur,
          pageSize,
          epNos: param?.epNos ? [param.epNos] : [],
        },
        urlType: urlTypeEnum.OLD,
      })
      releaseTar.body = list?.body?.data
      totalCount = list?.body?.totalCount
    } else if (param?.releaseTarNo) {
      // 新引擎，releaseTarNo存在,请求detail
      const list = await this.fetchData({
        url: 'configs/rule/release_order/detail',
        param: {
          ...param,
          source: 'list',
          pageNo: cur,
          pageSize,
          epNos: param?.epNos ? [param.epNos] : [],
        },
      })
      releaseTar.body = list.body.data
      totalCount = list.body.totalCount
    } else {
      const list = await this.fetchData({
        // 新引擎，releaseTarNo不存在,请求listAll
        url: 'configs/rule/release_order/listAll',
        param: {
          ...param,
          source: 'list',
          pageNo: cur,
          pageSize,
          epNos: param?.epNos ? [param.epNos] : [],
        },
      })
      releaseTar.body = list.body.data
      totalCount = list.body.totalCount
    }
    commEnum.MapObj.ruleGroupMap
    if (releaseTar.body) {
      releaseTar.body.map((item, index) => {
        item.key = item.releaseTarNo //表格渲染时每行数据都要有个key
        let epNosDesc = [],
          relatedEpNosDesc = []
        item.epNos?.forEach((epno, index) => {
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          epNosDesc.push(epnodesc)
        })
        item.relatedEpNos?.forEach((epno, index) => {
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          relatedEpNosDesc.push(epnodesc)
        })
        item['epNosDesc'] = epNosDesc
        item['relatedEpNosDesc'] = relatedEpNosDesc
        item['statusDesc'] = commEnum.MapObj.releaseStatusMap[item.status]
        item['teamdesc'] = item.team ? commEnum.MapObj.ruleGroupMap[item.team] : ''
      })
    }
    return { releaseTar, totalCount }
  }
  onAdd = async () => {
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { commEnum, publishType },
    } = this.props
    const { cartTypeMap, ruleGroupMap } = commEnum.MapObj
    const { qconfigData } = this.state
    const ruleRootUrl = qconfigData.common.ruleRootUrl
    const urlForLink = qconfigData.common.urlForLink
    this['releaseVerifyRemark'] = this['releaseDesc'] = this['releaseTarName'] = ''
    let shoppingCart = {}
    if (publishType == '1') {
      const cart = await this.fetchData({
        url: 'configs/rule/shopping-cart/query',
        param: {},
        urlType: urlTypeEnum.OLD,
      })
      shoppingCart.body = cart.body
    } else {
      const cart = await this.fetchData({
        url: 'configs/rule/shopping-cart/query',
        param: {},
      })
      shoppingCart.body = cart.body.data
    }

    if (shoppingCart.body) {
      shoppingCart.body.map((item, index) => {
        const { ruleCartType, team } = item
        item.key = item.id //表格渲染时每行数据都要有个key
        let epNosDesc = []
        item.epNos?.forEach((epno, index) => {
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          epNosDesc.push(epnodesc)
        })
        item['epNosDesc'] = epNosDesc
        item['ruleCartTypeDesc'] = cartTypeMap[ruleCartType]
        item['teamdesc'] = item.team ? ruleGroupMap[team] : ''
        item.importType = item.type
        const isLink = urlForLink.includes(ruleCartType)
        item['linkUrl'] = getPublishUrl(ruleRootUrl, item, isLink)
      })
    }
    const newShoppingColumns = this.setColumnFilter(shoppingCart)
    this.setState({
      shoppingCart: shoppingCart.body || [],
      modalViewType: 'add',
      shoppingColumns: newShoppingColumns,
      reportFile: {},
      reportMode: 'file',
      reportLink: '',
    })
    this.MyModalRef.current.show()
  }
  setColumnFilter = (cartList) => {
    const { publishRedux } = this.props
    if (!cartList.body) {
      return shoppingColumns
    }
    let columns = publishRedux.publishType == '1' ? shoppingColumns.old : shoppingColumns.nse
    let userNameArr = [],
      ruleNoArr = [],
      epNoArr = []
    for (let item of cartList.body) {
      userNameArr.push(item.createUserName)
      ruleNoArr.push(item.ruleNo)
      item.epNos?.forEach((epno) => {
        epNoArr.push(epno)
      })
    }
    for (let columnsItem of columns) {
      if (columnsItem.dataIndex == 'ruleNo') {
        Object.assign(
          columnsItem,
          { filters: true, onFilter: true },
          { valueEnum: { ...formatArrToObj(uniqueArr(ruleNoArr)) } }
        )
      }
      if (columnsItem.dataIndex == 'epNos') {
        Object.assign(
          columnsItem,
          { filters: true, onFilter: true },
          { valueEnum: { ...formatArrToObj(uniqueArr(epNoArr)) } }
        )
      }
      if (columnsItem.dataIndex == 'createUserName') {
        Object.assign(
          columnsItem,
          { filters: true, onFilter: true },
          { valueEnum: { ...formatArrToObj(uniqueArr(userNameArr)) } }
        )
      }
    }
    return shoppingColumns
  }
  onDescChange = (e, type) => {
    const { modalViewType } = this.state
    this[type] = e.target.value.trim()
  }
  onByPassChange = (val) => {
    this.setState({
      selectedBypPass: val,
    })
    //旁路配置切换时清空下旁路验证小结
    this['releaseVerifyRemark'] = this['desc'] = ''
  }
  onDataSourceChange = (val) => {
    this.setState({
      selectedBypDataSource: val,
    })
    //数据来源切换时清空下旁路验证小结
    this['releaseVerifyRemark'] = this['desc'] = ''
  }
  onOk = (e) => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, modalViewType, reportMode, reportLink } = this.state
    const { releaseTarName, releaseDesc, releaseVerifyRemark } = this
    let errTitle = []
    if (this.checkPlatform() == false) {
      return
    }
    if (selectedRowKeys.length < 1) {
      errTitle.push(<div>没有选中任何项</div>)
    }
    if (releaseTarName == '') {
      errTitle.push(<div>{this.pageTitle}名称不能为空</div>)
    } else if (releaseTarName.length < 2) {
      errTitle.push(<div>{this.pageTitle}名称不能少于2位</div>)
    } else if (releaseTarName.length > 20) {
      errTitle.push(<div>{this.pageTitle}名称不能大于20位`</div>)
    }

    if (releaseDesc == '') {
      errTitle.push(<div>{this.pageTitle}描述不能为空</div>)
    } else if (releaseDesc.length < 2) {
      errTitle.push(<div>{this.pageTitle}描述不能少于2位</div>)
    } else if (releaseDesc.length > 50) {
      errTitle.push(<div>{this.pageTitle}描述不能大于50位</div>)
    }

    if (!selectedBypPass) {
      errTitle.push(<div>旁路配置不能为空</div>)
    }
    if (selectedBypPass == '5' && modalViewType == 'add' && releaseVerifyRemark == '') {
      errTitle.push(<div>旁路验证小结不能为空</div>)
    }
    if (modalViewType == 'edit' && releaseVerifyRemark == '') {
      errTitle.push(<div>旁路验证小结不能为空</div>)
    }
    if (releaseVerifyRemark && releaseVerifyRemark.length < 10) {
      errTitle.push(<div>旁路验证小结不能小于10位</div>)
    }
    // 是否填写由后端校验，前端只校验已填写链接的格式；老引擎不支持飞书链接
    if (this.props.publishRedux.publishType != '1' && reportMode === 'link' && reportLink.trim()) {
      const parsedLink = parseFeishuLink(reportLink)
      if (!parsedLink.valid) {
        errTitle.push(<div>{FEISHU_LINK_ERROR_TEXT[parsedLink.errorType]}</div>)
      }
    }

    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }

    this.savePublish()
  }
  checkPlatform() {
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, shoppingCart, isNoopFlow } = this.state
    const {
      publishRedux: { publishType },
    } = this.props
    const rowkeys = selectedRowKeys.join(',')
    let isctrip = false,
      isqunar = false,
      isSync = false,
      teamList = []
    let title = []
    let haveComputeRule = false
    shoppingCart.forEach((item, index) => {
      if (rowkeys.indexOf(item.id) > -1) {
        if (item.platform && item.platform.toUpperCase() == 'CTRIP') {
          isctrip = true
        }
        if (item.platform && item.platform.toUpperCase() == 'QUNAR') {
          isqunar = true
        }
        if (item.isSync == null || item.isSync == true) {
          //只要有一条是同步规则(isSync=null || isSync=true), 标识设为true
          isSync = true
        }
        if (item.ruleAction === 'COMPUTE') {
          haveComputeRule = true
        }

        teamList.push(item.team || 'BASE')
      }
    })

    //通用条件判断
    if (isctrip && isqunar) {
      title.push(`一个${this.pageTitle}只允许发布一个平台的策略，不允许跨平台`)
    } else if (isctrip == false && isqunar && selectedBypPass != '5') {
      title.push('只有Q端策略,请选择跳过旁路')
    } else if (uniqueArr(teamList).length > 1) {
      title.push(`一个${this.pageTitle}只允许发布同一团队的规则，不允许跨团队`)
    }

    //C端特有判断（决策引擎保留，NSE 使用 canSkipBypass 接口校验不需要）
    if (publishType == '1' && isctrip) {
      if (isSync == false && selectedBypPass != '5' && !haveComputeRule) {
        //异步规则必须跳过旁路(计算规则除外)
        title.push('观察规则，请选择跳过旁路')
      }
      if (isSync == true && selectedBypPass == '5' && !isNoopFlow) {
        title.push('正式规则，不可跳过旁路')
      }
      if (haveComputeRule && selectedBypPass == '5') {
        title.push('计算规则，不可跳过旁路')
      }
    }

    if (title.length > 0) {
      WarningView({
        title: '警告:验证提醒',
        content: <div className="mt20 whitespace-break-spaces">{title.join('\n\r')}</div>,
      })
      return false
    }
    return true
  }
  addFileId = async (reportFile, addModel) => {
    const {
      publishRedux: { publishType },
    } = this.props
    let fileId
    let reportList = []
    console.log('reportFile----', reportFile)
    if (publishType == '0') {
      //  fileId = await uploadFileWithUrl('configs/rule/release_order/uploadReport', reportFile, {})
      fileId = await batchUploadFile('configs/rule/release_order/batchUploadReport', reportFile, {})
    } else {
      fileId = await batchUploadFile('configs/rule/release-tar/batchUploadReport', reportFile, {
        urlType: urlTypeEnum.OLD,
      })
    }

    if (!fileId) {
      return false
    } else {
      reportList = fileId?.map((fileId, index) => ({
        fileId,
        fileName: reportFile[index].name,
      }))
      console.log('批量上传reportList---', reportList)
      addModel.reportFiles = reportList
    }
    return true
  }
  savePublish = async () => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, selectedBypDataSource, reportFile, reportMode, reportLink } = this.state
    const { publishRedux } = this.props
    const { releaseTarName, releaseDesc, releaseVerifyRemark, isCanFetch } = this
    let time = 120
    if (selectedBypDataSource != 'AUTONOMOUS_PUSH') {
      time = byPassConfigMap[selectedBypPass]
    }
    const addModel = {
      releaseTarName,
      releaseDesc,
      releaseVerifyRemark,
      ids: selectedRowKeys,
      time,
      dataSource: selectedBypDataSource,
    }
    if (publishRedux.publishType != '1' && reportMode === 'link' && reportLink.trim()) {
      addModel.reportFiles = [{ type: 'FEISHU_DOC', url: reportLink.trim() }]
    } else if (Object.keys(reportFile).length > 0) {
      let success = await this.addFileId(reportFile, addModel)
      if (!success) {
        InfoView('文件上传失败，请重试', 'error')
        return
      }
    }
    if (!isCanFetch) {
      return
    }
    this.isCanFetch = false
    let result = {}
    if (publishRedux.publishType == '0') {
      result = await this.fetchData({
        url: 'configs/rule/release_order/create',
        param: addModel,
        showMsg: false,
      })
    } else {
      result = await this.fetchData({
        url: 'configs/rule/release-tar/create',
        param: addModel,
        urlType: urlTypeEnum.OLD,
        showMsg: false,
      })
    }
    this.isCanFetch = true
    //const result={}
    WarningView({
      title: `创建${this.pageTitle}`,
      content: (
        <>
          <div dangerouslySetInnerHTML={{ __html: result.message }} />
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.MyModalRef.current.hide()
          this.destroy()
        }
      },
    })
  }
  destroy = async () => {
    this['releaseVerifyRemark'] = this['desc'] = ''
    const { releaseTar, totalCount } = await this.getReleaseTarList(
      this.state.selectParam,
      1,
      this.state.pageSize
    )
    this.setState({
      selectedBypPass: '3',
      desc: '',
      releaseTar,
      reportFile: {},
      reportMode: 'file',
      reportLink: '',
      selectedBypDataSource: 'REALTIME_FLOW',
      totalCount,
      current: 1, //关闭后重新请求，页码更新
    })
  }
  // 判断旁路耗时是否不足十分钟
  checkTimeDifference(startTime, endTime) {
    const start = new Date(startTime)
    const end = new Date(endTime)
    const diff = end - start // 时间差毫秒数
    const minutes = Math.round((diff / (1000 * 60)) * 10) / 10 // 转换为分钟
    return minutes < 10 // 小于10分钟返回true，否则false
  }

  queryReportV2 = async (releaseTarNo) => {
    let result = {}
    let url = 'bypass_monitor/configs/bypass/report/queryV2'

    let params = {
      includeDetail: false,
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
    console.log('onRowClick---', record)
    console.log('onRowClickState---', this.state)
    const { releaseTarNo, createUserId, epNos, verifyStartTime, verifyEndTime } = record
    const bypassDiffTime = this.checkTimeDifference(verifyStartTime, verifyEndTime)
    const {
      userInfo: { account },
      publishRedux,
      dispatch,
    } = this.props

    const isUserName = account === createUserId
    const { className } = event.target

    let { releaseTar, totalCount } = await this.getReleaseTarList({ releaseTarNo })
    if (className == 'lookrow') {
      let isDiffRateByPassAndOnline = false // 规则1：∣旁路拒绝率−生产拒绝率∣>10%
      let isDivisionRateByPassAndOnline = false //规则2：旁路拒绝率/生产拒绝率​>2
      let isDiffCountRate = false //规则3：差异量>10%
      let isDiffTime = false,
        report = {},
        reportContent = {}

      let reportData = {}

      const url =
        platformEnum.SC == siteType
          ? `configs/bypass/report/report_exist/${releaseTarNo}`
          : `bypass_monitor/configs/bypass/report/report_exist/${releaseTarNo}`

      try {
        report = await this.fetchData({
          url: url,
          method: 'GET',
        })
        // reportContent = await this.fetchData({
        //   url: `bypass_monitor/configs/bypass/report/query/${releaseTarNo}`,
        //   method: 'GET',
        // })
        const reportDataV2 = (await this.queryReportV2(releaseTarNo)) || {}

        reportData = {
          // ...reportContent.body,

          ...reportDataV2,
        }
        // if (reportContent?.code == '0' && reportContent?.body) {
        //   const {
        //     bypassRejectRate,
        //     onlineRejectRate,
        //     diffCount,
        //     totalCount,
        //     tripBypassRejectRate,
        //     tripOnlineRejectRate,
        //     tripDiffCount,
        //     tripTotalCount,
        //   } = reportContent.body || {}

        //   //  const  diffRateByPassAndOnline = Math.abs(
        //   //     parseFloat(bypassRejectRate) - parseFloat(onlineRejectRate)
        //   //   )
        //   let diffRateByPassAndOnline =
        //     Math.abs(
        //       parseFloat(bypassRejectRate.replace('%', '')) -
        //         parseFloat(onlineRejectRate.replace('%', ''))
        //     ) / 100
        //   // 保留1位小数（数值类型）
        //   diffRateByPassAndOnline = Math.round(diffRateByPassAndOnline * 10) / 10
        //   const divisionRateByPassAndOnline =
        //     parseFloat(onlineRejectRate) && parseFloat(onlineRejectRate) != 0
        //       ? Math.abs(parseFloat(bypassRejectRate) / parseFloat(onlineRejectRate))
        //       : 0
        //   const diffCountRate = Math.abs(parseFloat(diffCount) / parseFloat(totalCount))

        //   const tripDiffRateByPassAndOnline =
        //     Math.abs(
        //       parseFloat(tripBypassRejectRate.replace('%', '')) -
        //         parseFloat(tripOnlineRejectRate.replace('%', ''))
        //     ) / 100
        //   const tripDivisionRateByPassAndOnline =
        //     parseFloat(tripOnlineRejectRate) && parseFloat(tripOnlineRejectRate) != 0
        //       ? Math.abs(parseFloat(tripBypassRejectRate) / parseFloat(tripOnlineRejectRate))
        //       : 0
        //   const tripDiffCountRate = Math.abs(parseFloat(tripDiffCount) / parseFloat(tripTotalCount))
        //   //满足规则1
        //   if (
        //     diffRateByPassAndOnline > this.state.releaseLimitData?.diffRateByPassAndOnline ||
        //     tripDiffRateByPassAndOnline > this.state.releaseLimitData?.diffRateByPassAndOnline
        //   ) {
        //     isDiffRateByPassAndOnline = true
        //   }

        //   // 满足规则2
        //   if (
        //     divisionRateByPassAndOnline >
        //       this.state.releaseLimitData?.divisionRateByPassAndOnline ||
        //     tripDivisionRateByPassAndOnline >
        //       this.state.releaseLimitData?.divisionRateByPassAndOnline
        //   ) {
        //     isDivisionRateByPassAndOnline = true
        //   }

        //   // 满足规则3
        //   if (
        //     diffCountRate > this.state.releaseLimitData?.diffCountRate ||
        //     tripDiffCountRate > this.state.releaseLimitData?.diffCountRate
        //   ) {
        //     isDiffCountRate = true
        //   }
        // } else {
        //   if (epNos && epNos?.length > 0 && bypassDiffTime) {
        //     isDiffTime = true
        //   }
        // }
        if (epNos && epNos?.length > 0 && bypassDiffTime) {
          isDiffTime = true
        }
      } catch (error) {
        customClog({
          type: 'error',
          title: 'report_exist接口服务报错',
          message: error.message,
        })
      }
      await dispatch(setRelatedTenants(releaseTar.body[0]?.relatedTenants))

      this.setState(
        {
          currentTar: releaseTar.body[0],
          modalViewType: 'edit',
          report: report.body,
          reportContent: reportData,
          isDiffRateByPassAndOnline: isDiffRateByPassAndOnline, // 规则1：∣旁路拒绝率−生产拒绝率∣>10%
          isDivisionRateByPassAndOnline: isDivisionRateByPassAndOnline, //规则2：旁路拒绝率/生产拒绝率​>2
          isDiffCountRate: isDiffCountRate, //规则3：差异量>10%
          isDiffTime: isDiffTime,
          recordClickState: {},
          reportFile: {},
          reportMode: 'file',
          reportLink: '',
        },
        () => {
          this.MyModalRef.current && this.MyModalRef.current.show()
        }
      )

      return
    }
    if (className == 'updaterow') {
      this.setState(
        {
          currentTar: releaseTar.body[0],
        },
        () => {
          ConfirmView({
            title: '操作提示',
            content: isUserName ? (
              '确定要继续操作吗?'
            ) : (
              <>
                <span className="info-waring">当前操作人和{this.pageTitle}创建人不一致,</span>
                确定要继续操作吗?
              </>
            ),
            onOk: async () => await this.updateReleaseStatus(releaseTarNo),
          })
        }
      )
    }
    // cancelAudit 取消审核
    if (className == 'cancelAudit') {
      this.setState(
        {
          currentTar: releaseTar.body[0],
        },
        () => {
          ConfirmView({
            title: '确定取消审核吗',
            onOk: () => this.onByPass('CANCELED'),
          })
        }
      )
    }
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
    debugger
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
    const { code, message, body } = result
    const { leftGraphVersion, rightGraphJson } = body || {}
    if (result.code == '0') {
      let { rightValue, leftValue, scenesScriptDiff } = result.body
      leftValue = leftValue || {}
      for (let key in rightValue) {
        if (['ruleContent', 'content', 'valueScript', 'scriptBody'].includes(key)) {
          //scriptBody要走codeEdit组件
          diffList.push(
            <DiffEditor original={leftValue[key]} modified={rightValue[key]}></DiffEditor>
          )
          // break
        } else {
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

          //current='A:eventBody.outBillNo等于<b>XC0049c7</b>\r\nB:<b>eventBody.platform</b>等于<b>android</b>\r\n逻辑：A||B'
          //past='A:eventBody.outBillNo等于<b>XC0049c7</b>\r\nB:<b>eventBody.platform</b>等于<b>android</b>\r\n逻辑：A||B'
          diffList.push(
            <div className="mb20 diffBorder overflow-auto max-h500">
              <ReactDiffViewer
                leftTitle={`${diffDesc[key] || key}(线上)`}
                rightTitle={`${diffDesc[key] || key}(旁路)`}
                showDiffOnly={false}
                oldValue={past}
                newValue={current}
              />
            </div>
          )
        }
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
      debugger
      if (leftGraphVersion) {
        ModalView.show({
          title: '版本差异详情（左生产，右旁路）',
          width: '100%',
          height: '100%',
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
          width: '90%',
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
  updateReleaseStatus = async (releaseTarNo) => {
    const result = await this.updateApply('CHECK_PASSED')
    if (result.code == '0') {
      WarningView({
        title: '状态更新',
        content: <div className="mt20">验收通过</div>,
      })
      const { releaseTar, totalCount } = await this.getReleaseTarList(
        this.state.selectParam,
        1,
        this.state.pageSize
      )
      this.setState({
        releaseTar,
        totalCount,
        current: 1, //刷新页码,
      })
    }
  }
  renderTitle() {
    const { currentTar } = this.state
    const {
      publishRedux: { commEnum },
    } = this.props
    let title = ''
    commEnum.releaseTarStatus.forEach((item, index) => {
      if (item.name == currentTar.status) {
        title = item.desc
        return
      }
    })
    return title
  }
  getPublishDetail = () => {
    const { currentTar, qconfigData } = this.state
    const {
      publishRedux: {
        commEnum: { MapObj },
      },
      env,
    } = this.props
    const { platform, team, epNos } = currentTar
    const ruleRootUrl = qconfigData.common.ruleRootPublishUrl
    const urlForLink = qconfigData.common.urlForLink
    let data = []
    const teamdesc = currentTar.team ? MapObj.ruleGroupMap[currentTar.team] : ''
    currentTar.histories.forEach((item, index) => {
      const { ruleNo, createUserName, createAt, ruleVersion } = item
      const ruleCartType = item.historyId.type

      const isLink = urlForLink.includes(ruleCartType)
      const linkUrl = getPublishUrl(ruleRootUrl, { ...item, ruleCartType, epNos }, isLink)
      data.push({
        ...item,
        key: 'histories_' + index,
        ruleNo,
        teamdesc,
        ruleCartTypeDesc: MapObj.historyTypeMap[ruleCartType],
        ruleCartType,
        platform,
        team,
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
  renderBtn() {
    const {
      publishRedux: { publishType },
    } = this.props
    const { currentTar } = this.state
    if (currentTar.status == 'OFFLINE_VERIFYING') {
      return (
        <div className="mt20 text-right">
          {/*验证中的发布单 如验证验证失败NSE用VERIFY_FAIL,老的发布单用CANCELED */}
          <Button type="primary" onClick={() => this.onByPass('OFFLINE_FAIL')}>
            终止离线验证
          </Button>
          <Button type="primary" onClick={() => this.onByPass('OFFLINE_SUCCESS')} className="ml10">
            离线验证完成
          </Button>
        </div>
      )
    }
    if (currentTar.status == 'OFFLINE_VERIFIED') {
      return (
        <div className="mt20 text-right">
          {/*验证中的发布单 如验证验证失败NSE用VERIFY_FAIL,老的发布单用CANCELED */}
          <Button type="primary" onClick={() => this.onByPass('DISCARDED')}>
            终止发布
          </Button>
          <Button type="primary" onClick={() => this.onByPass('START_BYPASS')} className="ml10">
            开始旁路验证
          </Button>
        </div>
      )
    }
    if (currentTar.status == 'VERIFYING' && currentTar.verifyStartTime) {
      return (
        <div className="mt20 text-right">
          {/*验证中的发布单 如验证验证失败NSE用VERIFY_FAIL,老的发布单用CANCELED */}
          <Button type="primary" onClick={() => this.onByPass('VERIFY_FAIL')}>
            终止{this.pageTitle}
          </Button>
          <Button type="primary" onClick={() => this.onByPass('VERIFIED')} className="ml10">
            {this.pageTitle}通过
          </Button>
        </div>
      )
    }
    if (currentTar.status == 'VERIFIED') {
      return (
        <div className="mt20 text-right">
          <Button type="primary" onClick={() => this.onByPass('BYPASS_STOP')}>
            终止{this.pageTitle}
          </Button>
          <Button type="primary" onClick={() => this.onByPass('PENDING')} className="ml10">
            申请{this.pageTitle}上线
          </Button>
        </div>
      )
    }
  }
  renderByPassResult() {
    const { currentTar } = this.state
    if (!currentTar.verifyStartTime) {
      //跳过旁路不显示文案
      return
    }
    if (currentTar.status == 'PENDING') {
      return (
        <div className="mb10  font-size-15">
          <span className="font-bold  w140 inline-block">旁路结果：</span>
          <span className="font-bold c-#008243">旁路验证通过</span>
        </div>
      )
    } else if (currentTar.status == 'CANCELED') {
      return (
        <div className="mb10 font-size-15">
          <span className="font-bold w140 inline-block">旁路结果：</span>
          <span className="font-bold c-#E21225">旁路验证失败</span>
        </div>
      )
    }
  }
  // 发布单旁路验证流程中，【验证通过】【终止发布】【验证失败】【申请上线】【发布】增加二次弹框提示
  // 发布按钮点击
  onByPass = async (status) => {
    // const that = this
    const {
      userInfo: { account },
    } = this.props
    const {
      currentTar: { createUserId, releaseTarNo },
      report, // boolean值 是否有报告
      reportContent, // 报告内容
      isDiffRateByPassAndOnline,
      isDivisionRateByPassAndOnline,
      isDiffCountRate,
      isDiffTime,
      reportMode,
      reportLink,
    } = this.state
    const isUserName = account === createUserId
    const releaseVerifyRemark = this['releaseVerifyRemark']
    console.log('this.statecurrentTar', this.state?.currentTar, createUserId)
    let title = ''
    if (status == 'PENDING') {
      if (!releaseVerifyRemark) title = '旁路验证小结不能为空'
      if (!!releaseVerifyRemark && releaseVerifyRemark.length < 10)
        title = '旁路验证小结不能小于10位'
    }
    if (
      status == 'PENDING' &&
      this.props.publishRedux.publishType != '1' &&
      reportMode === 'link' &&
      reportLink.trim()
    ) {
      const parsedLink = parseFeishuLink(reportLink)
      if (!parsedLink.valid) title = FEISHU_LINK_ERROR_TEXT[parsedLink.errorType]
    }
    if (title) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{title}</div>,
      })
      return
    }
    let content = ''
    if (status == 'PENDING' || (status == 'START_BYPASS' && this.state.selectedBypPass == '5')) {
      content = '确认后发布单将流转至待审核状态。'
    } else {
      content = '确定要继续操作吗?'
    }
    const verStatus = this.state?.currentTar?.status
    console.log('verStatus---', verStatus)
    if (report && reportContent && status !== 'BYPASS_STOP') {
      if (isDiffRateByPassAndOnline || isDivisionRateByPassAndOnline) {
        if (verStatus == 'VERIFYING') {
          ConfirmView({
            title: '操作提示',
            content: (
              <div className="mt20 c-#FF0000">旁路拒绝率和生产拒绝率差异较大，不允许发布</div>
            ),
            okText: '终止旁路验证任务',
            onOk: async () => await this.onByPassOk('VERIFY_FAIL'),
          })
        } else if (verStatus == 'VERIFIED') {
          // 判断旁路时间是否小于10分钟
          ConfirmView({
            title: '操作提示',
            content: (
              <div className="mt20 c-#FF0000">旁路拒绝率和生产拒绝率差异较大，不允许发布</div>
            ),
            okText: '终止旁路验证任务',
            onOk: async () => await this.onByPassOk('BYPASS_STOP'),
          })
        } else if (verStatus == 'OFFLINE_VERIFYING') {
          ConfirmView({
            title: '操作提示',
            content: (
              <div className="mt20 c-#FF0000">旁路拒绝率和生产拒绝率差异较大，不允许发布</div>
            ),
            okText: '终止离线验证',
            onOk: async () => await this.onByPassOk('OFFLINE_FAIL'),
          })
        } else if (verStatus == 'OFFLINE_VERIFIED') {
          ConfirmView({
            title: '操作提示',
            content: (
              <div className="mt20 c-#FF0000">旁路拒绝率和生产拒绝率差异较大，不允许发布</div>
            ),
            okText: '终止发布',
            onOk: async () => await this.onByPassOk('DISCARDED'),
          })
        }
        return
      }
      if (isDiffCountRate) {
        content = (
          <>
            <div className="info-waring c-#FF0000">旁路与生产差异量较大, 请谨慎发布！！</div>
            {'确认后发布单将流转至待审核状态。'}
          </>
        )
      }
    }

    if (isDiffTime) {
      content = (
        <>
          <div className="info-waring c-#FF0000">
            旁路时间不足十分钟,需要增加复审流程,确认后发布单将流转至待审核状态。
          </div>
          {'确认后发布单将流转至待审核状态。'}
        </>
      )
    }

    ConfirmView({
      title: '操作提示',
      content: isUserName ? (
        content
      ) : (
        <>
          <div className="info-waring">当前操作人和{this.pageTitle}创建人不一致,</div>
          {content}
        </>
      ),
      onOk: async () => await this.onByPassOk(status),
    })
  }
  onByPassOk = async (status) => {
    const { releaseTarNo } = this.state.currentTar
    const result = await this.updateApply(status)
    let resultTitle = ''
    if (status == 'VERIFIED') {
      resultTitle = `${this.pageTitle}通过`
    } else if (status == 'VERIFY_FAIL') {
      resultTitle = `${this.pageTitle}失败`
    } else if (status == 'CANCELED') {
      resultTitle = `${this.pageTitle}流程终止`
    } else if (status == 'PENDING') {
      resultTitle = `已提交${this.pageTitle}上线申请,进入待审核流程`
    } else if (status == 'OFFLINE_FAIL') {
      resultTitle = '终止离线验证成功'
    } else if (status == 'OFFLINE_SUCCESS') {
      resultTitle = '离线验证完成，进入旁路验证操作'
    } else if (status == 'START_BYPASS') {
      if (this.state.selectedBypPass != '5') {
        resultTitle = '开始旁路验证流程'
      } else {
        resultTitle = `已提交${this.pageTitle}上线申请,进入待审核流程`
      }
    } else if (status == 'DISCARDED') {
      resultTitle = '终止发布完成'
    }

    if (result.code == '0' && status == 'VERIFIED') {
      //点了验证通过，更新下页面状态
      //   const tarlist = await this.fetchData({
      //     url: 'configs/rule/release-tar/list',
      //     param: { releaseTarNo },
      //   })
      const { releaseTar } = await this.getReleaseTarList({ releaseTarNo })
      this.setState({
        currentTar: releaseTar.body[0],
      })
      return
    }
    WarningView({
      title: '任务状态变更',
      content: (
        <>
          <div>{result.code == '0' ? resultTitle : result.message}</div>
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          if (this.MyModalRef && this.MyModalRef.current) {
            this.MyModalRef.current.hide()
          }
          this.destroy()
        }
      },
    })
  }
  // 提交旁路验证
  updateApply = async (status) => {
    const {
      publishRedux: { publishType },
    } = this.props
    this.setState({
      loading: true,
    })
    let { currentTar, reportFile, selectedBypPass, reportMode, reportLink } = this.state
    const { releaseTarNo, releaseVerifyRemark, reportFiles } = currentTar
    console.log('currentTar', currentTar)
    console.log('reportFile', reportFile)
    const remark = this['releaseVerifyRemark'] || releaseVerifyRemark
    const puhlishEvent = getReleaseOrderEvent(status)
    let result = {}
    let fileObj = { reportFiles }
    if (publishType != '1' && reportMode === 'link' && reportLink.trim()) {
      // 飞书链接形式的上线申请报告，只传类型和链接
      fileObj.reportFiles = [{ type: 'FEISHU_DOC', url: reportLink.trim() }]
    } else if (Object.keys(reportFile).length > 0) {
      let success = await this.addFileId(reportFile, fileObj)
      if (!success) {
        InfoView('文件上传失败，请重试', 'error')
        return
      }
    }
    const params = {
      releaseTarNo,
      releaseVerifyRemark: remark,
      currentStatus: currentTar.status,
      event: puhlishEvent,
      ...fileObj,
    }
    if (currentTar.status == 'OFFLINE_VERIFIED') {
      //离线验证完成状态，还要把旁路时间加进去
      params['time'] = byPassConfigMap[selectedBypPass]
    }
    // 暂时注释 提交接口
    if (publishType == '0') {
      result = await this.fetchData({
        url: 'configs/rule/release_order/apply',
        param: params,
        loading: true,
        showMsg: false,
      })
    } else {
      result = await this.fetchData({
        url: 'configs/rule/release-tar/apply',
        param: params,
        loading: true,
        showMsg: false,
        urlType: urlTypeEnum.OLD,
      })
    }

    this.setState({
      loading: false,
    })
    return result
  }
  renderRemark() {
    const { currentTar } = this.state
    const {
      publishRedux: { publishType },
    } = this.props
    // 涉及getFetchUrl 的需要删除第一个参数。统一处理
    // currentTar.releaseVerifyRemark 有值说明已经提交上线申请了，报告不可再修改
    const canEditReport = !currentTar.releaseVerifyRemark
    // 老引擎不支持飞书链接，只保留本地上传
    const supportFeishuReport = publishType != '1'
    const uploadView = (
      <div className="mt10  flex">
        <div className="font-bold w140 font-size-15">
          上线申请报告<span className="c-#FF0000 ml4 mr4">*</span>：
        </div>

        <div style={{ flex: 1 }}>
          {canEditReport && supportFeishuReport && (
            <div className="flex items-center mb8" style={{ gap: 8, fontWeight: 400 }}>
              <Radio.Group
                value={this.state.reportMode}
                onChange={(e) => this.onReportModeChange(e.target.value)}>
                <Radio value="file">本地文件</Radio>
                <Radio value="link">飞书链接</Radio>
              </Radio.Group>
              <span className="c-#8c8c8c fs12" style={{ fontWeight: 400 }}>
                {this.state.reportMode === 'file'
                  ? '二选一。报告可以是本地文件，也可以是一篇飞书文档'
                  : '二选一。请从飞书文档「分享」里复制链接后粘贴'}
              </span>
            </div>
          )}
          {this.state.reportMode === 'link' && canEditReport && supportFeishuReport ? (
            <>
              <Input
                style={{ width: 520 }}
                placeholder="粘贴飞书文档链接，如 https://trip.larkenterprise.com/wiki/xxxxxxxx"
                value={this.state.reportLink}
                onChange={(e) => this.setState({ reportLink: e.target.value })}
                onPaste={(e) => this.onReportLinkPaste(e)}
              />
              {this.renderReportLinkTip()}
            </>
          ) : (
            <UploadBatch
              accept=".doc,.docx,.xls,.xlsx,.pdf,.email,.eml,.oft,.msg,.jpg,.png"
              msgList={[
                '格式：.doc,.docx,.xls,.xlsx,.pdf,.email,.eml,.oft,.msg,.jpg,.png（最大可上传10M,支持最多上传5个文件）',
              ]}
              onUpload={this.onUpload.bind(this)}
              publishType={publishType}
              defaultFileList={
                currentTar.reportFiles && currentTar.reportFiles.length > 0
                  ? currentTar?.reportFiles
                      ?.filter((item) => item.type !== 'FEISHU_DOC')
                      ?.map((item) => {
                        return {
                          key: item.fileId,
                          uid: item.fileId,
                          name: item.fileName,
                          status: 'done',
                          downloadUrl:
                            publishType == '0'
                              ? getFetchUrl(
                                  `configs/rule/release_order/downloadReport/${item.fileId}`
                                )
                              : getFetchUrlOld(
                                  this.env,
                                  `configs/rule/release-tar/downloadReport/${item.fileId}`
                                ),
                        }
                      })
                  : []
              }
              showUploadButton={canEditReport}
              showRemoveIcon={canEditReport}
            />
          )}
          <div className="font-size-14 mt4" style={{ fontWeight: 400 }}>
            报告内容建议包含：策略变更内容，策略调整评估数据，旁路验证总结。
          </div>
          {currentTar?.reportFiles
            ?.filter((item) => item.type === 'FEISHU_DOC')
            ?.map((item) => (
              <FeishuReportLink key={item.url} url={item.url} />
            ))}
        </div>
      </div>
    )
    if (currentTar.status == 'VERIFIED' && currentTar.verifyStartTime) {
      return (
        <>
          <div className="mt10  flex">
            <div className="font-size-15 w140 font-bold">旁路验证小结：</div>
            <TextArea
              style={{ height: 50, width: '90%' }}
              onChange={(e) => this.onDescChange(e, 'releaseVerifyRemark')}
            />
            <span className="ml5 c-#FF0000">*</span>
          </div>
          <AuthWrapper auth={['B00000078', 'FP31954']}>{uploadView}</AuthWrapper>
        </>
      )
    } else if (currentTar.releaseVerifyRemark) {
      return (
        <>
          <div className="mt10  flex">
            <div className="font-bold font-size-15 w140">旁路验证小结：</div>
            <TextArea
              style={{ height: 50, width: '90%' }}
              value={currentTar.releaseVerifyRemark}
              readOnly={true}
            />
          </div>
          <AuthWrapper auth={['B00000078', 'FP31954']}>{uploadView}</AuthWrapper>
        </>
      )
    }
  }
  // 发布单旁路验证流程中，【验证通过】【终止发布】【验证失败】【申请上线】【发布】增加二次弹框提示
  onReject = async () => {
    const {
      userInfo: { account },
    } = this.props
    const {
      currentTar: { createUserId },
    } = this.state
    const isUserName = account === createUserId
    ConfirmView({
      title: '操作提示',
      content: isUserName ? (
        '确定要继续操作吗?'
      ) : (
        <>
          <span className="info-waring">当前操作人和{this.pageTitle}创建人不一致,</span>
          确定要继续操作吗?
        </>
      ),
      onOk: async () => await this.onRejectOk(),
    })
  }
  onRejectOk = async () => {
    // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    // const { currentTar } = this.state
    // const params = { releaseTarNos: [currentTar.releaseTarNo], status: 'DISCARDED' }
    //const result = await this.fetchData({ url: `configs/rule/release-tar/apply/`, param: params })
    const result = await this.updateApply('DISCARDED')
    WarningView({
      title: '旁路验证任务状态变更',
      content: (
        <>
          <div>{result.code == '0' ? '取消旁路验证任务' : result.message}</div>
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.MyModalRef.current.hide()
          this.destroy()
        }
      },
    })
  }
  renderReport() {
    const { report, currentTar } = this.state
    if (report == true) {
      if (isTeant) {
        const tenantId = currentTar.relatedTenants[0].code
        return (
          <a
            href={`/publish/report?releaseOrderNo=${currentTar.releaseTarNo}&tenantId=${tenantId}`}
            target="blank">
            <span className="font-bold">查看报告</span>
          </a>
        )
      }
      return (
        <a href={`/publish/report?releaseOrderNo=${currentTar.releaseTarNo}`} target="blank">
          <span className="font-bold">查看报告</span>
        </a>
      )
    }
    return (
      <span>
        报告生成中，
        <span className="text-orange-400">旁路请求量过少，可能需要增加旁路观察时间</span>
      </span>
    )
  }
  /** 本地文件 / 飞书链接互斥切换，已有内容时先确认再清空 */
  onReportModeChange = (nextMode) => {
    const { reportMode, reportFile, reportLink } = this.state
    if (nextMode === reportMode) {
      return
    }
    const switchToLink = nextMode === 'link'
    const fileCount = Array.isArray(reportFile) ? reportFile.length : 0
    const needConfirm = switchToLink ? fileCount > 0 : !!reportLink.trim()
    if (!needConfirm) {
      this.setState({ reportMode: nextMode })
      return
    }
    ConfirmView({
      title: '操作提示',
      content: switchToLink
        ? `切换后，已上传的 ${fileCount} 个文件会被移除，报告改以飞书文档链接形式提交。`
        : '切换后，已填写的飞书文档链接会被移除。',
      onOk: () => {
        this.setState(
          switchToLink
            ? { reportMode: 'link', reportFile: {} }
            : { reportMode: 'file', reportLink: '' }
        )
      },
    })
  }
  /** 飞书「复制链接」常带分享文案和零宽字符，粘贴时自动提取 */
  onReportLinkPaste = (e) => {
    const text = e.clipboardData?.getData('text')
    if (!text) {
      return
    }
    e.preventDefault()
    const extracted = extractFeishuUrl(text)
    this.setState({ reportLink: extracted })
    if (extracted && extracted !== text.trim()) {
      InfoView('已从分享文案中自动提取链接', 'success')
    }
  }
  renderReportLinkTip = () => {
    const { reportLink } = this.state
    if (!reportLink || !reportLink.trim()) {
      return null
    }
    const parsed = parseFeishuLink(reportLink)
    if (!parsed.valid) {
      return <div className="c-#ff4d4f fs12 mt4">{FEISHU_LINK_ERROR_TEXT[parsed.errorType]}</div>
    }
    return (
      <div className="c-#52c41a fs12 mt4">
        已记录为{parsed.kind}链接。请确认审批人有权限打开这份文档，提交后不可修改。
      </div>
    )
  }
  onUpload = (file, fileList) => {
    console.log('file文件上传onUpload', file, fileList)
    this.setState({ reportFile: fileList })
  }
  renderModalView = () => {
    const {
      modalViewType,
      selectedBypPass,
      shoppingCart,
      shoppingColumns,
      publishColummns,
      currentTar,
      report,
      qconfigData = {},
      selectedBypDataSource,
      isNoopFlow,

      diffCountRate, //规则3：差异量>10%
      isDiffCountRate,
      isDiffTime,
      recordClickState, //记录点击过的
      webSiteList,
      radioValue,
      reportContent,
    } = this.state
    console.log('this.state--弹窗打开', this.state)
    const { publishRedux } = this.props
    // 老引擎不支持飞书链接，只保留本地上传
    const supportFeishuReport = publishRedux.publishType != '1'
    console.log('this.props---', this.props, publishColummns)
    let childElem = <></>
    switch (modalViewType) {
      case 'add':
        childElem = (
          <ModalView
            title={`创建${this.pageTitle}`}
            width={'60%'}
            ref={this.MyModalRef}
            onOk={this.onOk}
            onCancel={this.destroy}>
            <div className="flex mb10 items-center w80%">
              <div className="font-bold w16% font-size-15 text-right">{this.pageTitle}编号：</div>
              <Input defaultValue="系统自动生成" disabled={true} style={{ width: '31%' }} />
              <div className="font-bold w16% font-size-15 text-right" style={{ marginLeft: '6%' }}>
                {this.pageTitle}名称：
              </div>
              <Input className="w31%" onChange={(e) => this.onDescChange(e, 'releaseTarName')} />
              <span className="ml5 c-#FF0000">*</span>
            </div>
            <div className="flex mb10 items-center w80%">
              <div className="font-bold w16% font-size-15 text-right">{this.pageTitle}描述：</div>
              <Input className="w84%" onChange={(e) => this.onDescChange(e, 'releaseDesc')} />
              <span className="ml5 c-#FF0000">*</span>
            </div>
            <ProTableView
              columns={
                publishRedux.publishType == '0' ? shoppingColumns?.nse : shoppingColumns?.old
              }
              toolBarRender={false}
              dataSource={shoppingCart}
              ref={this.ProTableRef}
              pagination={{ pageSize: 4, hideOnSinglePage: true }}
              rowSelection={true}
              setState={(isNoopFlow) => {
                this.setState({
                  isNoopFlow: isNoopFlow,
                  selectedBypDataSource: isNoopFlow ? 'NOOP_FLOW' : 'REALTIME_FLOW',
                  selectedBypPass: isNoopFlow ? '5' : '3',
                })
              }}
            />
            <div className="flex mb10 items-center mt20">
              <div className="font-bold w120 font-size-15">数据来源：</div>
              <SelectBox
                allowClear={false}
                options={dataSourceSelectArr}
                style={{ width: 200 }}
                // defaultValue={selectedBypDataSource}
                value={selectedBypDataSource}
                disabled={isNoopFlow}
                onChange={(val) => this.onDataSourceChange(val)}
              />
            </div>
            {selectedBypDataSource != 'AUTONOMOUS_PUSH' && (
              <div className="flex mb10 items-center mt20">
                <div className="font-bold w120 font-size-15">旁路配置：</div>
                <SelectView
                  option={byPassConfig}
                  style={{ width: 200 }}
                  // defaultValue={selectedBypPass}
                  value={selectedBypPass}
                  disabled={isNoopFlow}
                  onChange={(val) => this.onByPassChange(val)}
                />
                {!isNoopFlow && <span className="ml10 c-#FF0000">设置时间后会接入生产流量</span>}
              </div>
            )}
            {selectedBypDataSource === 'AUTONOMOUS_PUSH' && (
              <div className="flex mb10 items-center mt20">
                <div className="font-bold w120 font-size-15">旁路配置：</div>
                <SelectView style={{ width: 200 }} defaultValue="120分钟" disabled={true} />
              </div>
            )}
            {/* <div className="flex mb10 items-center">
                            <div className="w7b mr10 font-bold w90">发布单名称：</div>
                            <Input className="w60b" onChange={(e)=>this.onDescChange(e,'comment')} />
                        </div> */}
            {selectedBypPass == '5' && (
              <>
                <div className="mt10 font-bold flex">
                  <div className="font-bold w120 font-size-15">旁路验证小结：</div>
                  <TextArea
                    style={{ height: 50, width: '90%' }}
                    onChange={(e) => this.onDescChange(e, 'releaseVerifyRemark')}
                  />
                  <span className="ml5 c-#FF0000">*</span>
                </div>
                <div className="mt10 flex">
                  <div className="font-bold w120 font-size-15">上线申请报告：</div>
                  <div style={{ flex: 1 }}>
                    {supportFeishuReport && (
                      <div className="flex items-center mb8" style={{ gap: 8, fontWeight: 400 }}>
                        <Radio.Group
                          value={this.state.reportMode}
                          onChange={(e) => this.onReportModeChange(e.target.value)}>
                          <Radio value="file">本地文件</Radio>
                          <Radio value="link">飞书链接</Radio>
                        </Radio.Group>
                        <span className="c-#8c8c8c fs12" style={{ fontWeight: 400 }}>
                          {this.state.reportMode === 'file'
                            ? '二选一。报告可以是本地文件，也可以是一篇飞书文档'
                            : '二选一。请从飞书文档「分享」里复制链接后粘贴'}
                        </span>
                      </div>
                    )}
                    {this.state.reportMode === 'link' && supportFeishuReport ? (
                      <>
                        <Input
                          style={{ width: 520 }}
                          placeholder="粘贴飞书文档链接，如 https://trip.larkenterprise.com/wiki/xxxxxxxx"
                          value={this.state.reportLink}
                          onChange={(e) => this.setState({ reportLink: e.target.value })}
                          onPaste={(e) => this.onReportLinkPaste(e)}
                        />
                        {this.renderReportLinkTip()}
                        <div className="font-size-14 mt4" style={{ fontWeight: 400 }}>
                          报告内容建议包含：策略变更内容，策略调整评估数据，旁路验证总结。
                        </div>
                      </>
                    ) : (
                      <>
                        <UploadBatch
                          accept=".doc,.docx,.xls,.xlsx,.email,.eml,.oft,.msg,.jpg,.png"
                          msgList={[
                            '格式：.doc,.docx,.xls,.xlsx,.email,.eml,.oft,.msg,.jpg,.png（最大可上传10M,支持最多上传5个文件）',
                          ]}
                          onUpload={this.onUpload.bind(this)}
                        />
                        <div className="font-size-14 mt4" style={{ fontWeight: 400 }}>
                          报告内容建议包含：策略变更内容，策略调整评估数据，旁路验证总结。
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </ModalView>
        )

        break
      case 'edit':
        if (this.isByPassList) {
          //看了代码，已经没有bypass/list这个入口了，不用适配
          //旁路验证记录页面进入的
          // 旁路验证任务详情 查看弹窗
          childElem = (
            <ModalView
              title={`${currentTar?.releaseTarNo} ${this.pageTitle}详情`}
              width={'60%'}
              isButtonShow={false}
              ref={this.MyModalRef}>
              <ProTableView
                columns={
                  publishRedux.publishType == '0'
                    ? publishColummns.detailForNSE()
                    : publishColummns.detail
                }
                toolBarRender={false}
                dataSource={this.getPublishDetail()}
                onRowClick={this.onRuleDiff}
              />
              <div className="mt20"></div>
              {currentTar.verifyStartTime && currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
                <div className="flex mb10 items-center mt20">
                  <span className="font-bold font-size-15 w140 inline-block">验证报告：</span>
                  {this.renderReport()}
                </div>
              )}
              <div className="flex mb10 items-center">
                <span className="font-bold font-size-15 w140 inline-block">数据来源：</span>
                {/* {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'} */}
                {dataSourceSelectArr.filter((item) => item?.value === currentTar?.dataSource)?.[0]
                  ?.desc || '-'}
              </div>
              <div className="flex mb10 items-center">
                <span className="font-bold font-size-15 w140 inline-block">
                  {this.pageTitle}名称：
                </span>
                {currentTar.releaseTarName}
              </div>
              <div className="flex mb10 items-center">
                <span className="font-bold font-size-15 w140 inline-block">
                  {this.pageTitle}描述：
                </span>
                {currentTar.releaseDesc}
              </div>
              <div className="font-bold  mb10 font-size-15">
                <span className="w140 inline-block">{this.pageTitle}状态：</span>
                <span className="c-#FF0000">{this.renderTitle()}</span>
              </div>
              {
                //离线验证状态的不展示时间(因为此时还没有)
                currentTar.status != 'OFFLINE_VERIFYING' && (
                  <div className="mb10">
                    <span className="font-bold font-size-15 w140 inline-block">旁路时间：</span>
                    {currentTar.verifyStartTime ? (
                      <span className="font-bold">
                        {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;
                        {currentTar.verifyEndTime}
                      </span>
                    ) : (
                      <span className="font-bold c-#00860D">跳过旁路</span>
                    )}
                  </div>
                )
              }

              {this.renderByPassResult()}
              {this.renderRemark()}

              {currentTar.auditRecords?.length > 0 && (
                <div className="mt10 flex">
                  <span className="font-bold font-size-15 w140 inline-block">审核日志：</span>
                  <span className="w50%">
                    <ProTableView
                      columns={[
                        {
                          title: '审核时间',
                          dataIndex: 'auditAt',
                        },
                        {
                          title: '审核人',
                          dataIndex: 'auditUserName',
                        },
                        {
                          title: '审核结果',
                          dataIndex: 'auditResult',
                        },
                      ]}
                      toolBarRender={false}
                      dataSource={currentTar.auditRecords}
                      pagination={{ hideOnSinglePage: true }}
                    />
                  </span>
                </div>
              )}
            </ModalView>
          )
        } else {
          //旁路验证任务页面进入的
          childElem = (
            <ModalView
              title={`${currentTar?.releaseTarNo} ${this.pageTitle}详情`}
              width={'60%'}
              isButtonShow={false}
              ref={this.MyModalRef}>
              <ProTableView
                columns={
                  publishRedux.publishType == '0'
                    ? publishColummns.detailForNSE(recordClickState)
                    : publishColummns.detail
                }
                toolBarRender={false}
                dataSource={this.getPublishDetail()}
                onRowClick={this.onRuleDiff}
              />
              <div className="mt20"></div>

              {reportContent?.summaryReport?.totalCount > 0 && (
                <>
                  {/* <ByPassRes reportData={reportContent} radioValue={'CTRIP'} /> */}
                  <Card className="card-wrap bypass-res-card mb-[10px] border-revert">
                    <MarkDown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                      {reportContent.shaSiteReport.richText}
                    </MarkDown>
                  </Card>
                  <Card className="card-wrap bypass-res-card mb-[10px] border-revert">
                    <MarkDown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight, rehypeRaw]}>
                      {reportContent.sgpSiteReport.richText}
                    </MarkDown>
                  </Card>
                  {/* <ByPassRes reportData={reportContent} radioValue={'TRIP'} /> */}
                </>
              )}

              {currentTar.verifyStartTime && currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
                <div className="flex mb10 items-center mt20">
                  <span className="font-bold font-size-15 w140 inline-block">验证报告：</span>
                  {this.renderReport()}
                  {isDiffCountRate && (
                    <span className="ml10 c-#FF0000">旁路验证差异量较大，请谨慎发布！！！</span>
                  )}
                  {isDiffTime && (
                    <span className="ml10 c-#FF0000">旁路时间过短，请确认无问题后再发布！！！</span>
                  )}
                </div>
              )}
              <div className="flex mb10 items-center">
                <span className="font-bold font-size-15 w140 inline-block">数据来源：</span>
                {dataSourceSelectArr.filter((item) => item?.value === currentTar.dataSource)?.[0]
                  ?.desc || '-'}
              </div>
              <div className="flex mb10 items-center">
                <span className="font-bold font-size-15 w140 inline-block">
                  {this.pageTitle}名称：
                </span>
                {currentTar.releaseTarName}
              </div>
              <div className="flex mb10 items-center">
                <span className="font-bold font-size-15 w140 inline-block">
                  {this.pageTitle}描述：
                </span>
                {currentTar.releaseDesc}
              </div>
              <div className="font-bold  mb10 font-size-15">
                <span className="w140 inline-block">{this.pageTitle}状态：</span>
                <span className="c-#FF0000">{this.renderTitle()}</span>
              </div>
              {
                //离线验证状态的不展示时间(因为此时还没有)
                currentTar.status != 'OFFLINE_VERIFYING' && (
                  <div className="mb10">
                    <span className="font-bold font-size-15 w140 inline-block">旁路时间：</span>
                    {currentTar.verifyStartTime ? (
                      <span className="font-bold">
                        {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;
                        {currentTar.verifyEndTime}
                      </span>
                    ) : (
                      <span className="font-bold c-#00860D">跳过旁路</span>
                    )}
                  </div>
                )
              }

              {
                //离线任务完成，此时把旁路时间选项放出来
                currentTar.status == 'OFFLINE_VERIFIED' && (
                  <div className="flex mb10">
                    <div className="font-bold w140 font-size-15">旁路配置：</div>
                    <SelectView
                      option={byPassConfig}
                      style={{ width: 200 }}
                      // defaultValue={selectedBypPass}
                      value={selectedBypPass}
                      onChange={(val) => this.onByPassChange(val)}
                    />
                    <span className="ml10 c-#FF0000">设置时间后会接入生产流量</span>
                  </div>
                )
              }

              {this.renderByPassResult()}

              {this.renderRemark()}
              {this.renderBtn()}
            </ModalView>
          )
        }
        break
    }

    return childElem
  }
  onEnumChange = (value, type) => {
    const { selectParam } = this.state
    // if (type == 'status') {
    //   this.selectParam.status = value
    //   return
    // }
    // if (['releaseTarNo','onlyCareMine'].includes(type)) {
    //   this.setState({
    //     [type]:value
    //   })
    // }
    // this.selectParam[type] = value

    this.setState({
      selectParam: {
        ...selectParam,
        [type]: value,
      },
    })
  }
  search = async (param = this.state.selectParam, newCur = 1, newPageSize = 10) => {
    const { releaseTar, totalCount } = await this.getReleaseTarList(param, newCur, newPageSize)
    this.setState({
      releaseTar,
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
    await this.search(this.state.selectParam, 1, this.state.pageSize)
  }

  onPublishTypChange = async (value) => {
    const { dispatch } = this.props
    await dispatch(setPublishEnum(value))
    let { releaseTar, totalCount } = await this.getReleaseTarList(
      this.state.selectParam,
      1,
      this.state.pageSize
    )
    this.setState({
      releaseTar,
      totalCount,
      current: 1,
    })
  }
  setColumnShow = (columnState) => {
    this.setState({
      columnsStateMap: columnState,
    })
  }
  renderDOM() {
    const {
      qconfigData,
      title,
      publishColummns,
      releaseTar,
      newRuleGroup,
      columnsStateMap,
      selectParam: {
        epNo,
        platform,
        releaseTarName,
        releaseTarNo,
        riskDomain,
        team,
        status,
        onlyCareMine,
      },
      statusForSearch,
      current,
      pageSize,
      totalCount,
    } = this.state
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType },
      tenantDomain: { domainList },
    } = this.props
    const columns = publishColummns?.list(publishType)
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
            {/* 租户管理不显示接入点 */}
            {!isTeant && (
              <div className="flex items-center searchItem w30% mt-[20px]">
                <label className="w20% text-right">接入点</label>
                <div className="w80% pl10 pr10">
                  <SelectView
                    value={epNo}
                    option={eventPointRead?.readList}
                    onChange={(val) => this.onEnumChange(val, 'epNos')}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center searchItem w30% mt-[20px]">
              <label className="w22% text-right">{this.pageTitle}名称 </label>
              <div className="w78% pl10 pr10">
                <Input
                  value={releaseTarName}
                  onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarName')}
                />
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
                        value={riskDomain}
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
                        value={team}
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
              <label className="w22% text-right">{this.pageTitle}编号 </label>
              <div className="w78% pl10 pr10">
                <Input
                  value={releaseTarNo}
                  onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarNo')}
                />
              </div>
            </div>
            <div className="flex items-center searchItem w30% mt-[20px]">
              <label className="w22% text-right">{this.pageTitle}状态 </label>
              <div className="w78% pl10 pr10">
                <SelectView
                  value={status}
                  mode={'multiple'}
                  option={statusForSearch || []}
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

          <div className="flex mt30">
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">查看范围</label>
              <div className="w80% pl10 pr10">
                <Radio.Group
                  onChange={(e) => this.onEnumChange(e.target.value, 'onlyCareMine')}
                  //url带了releaseTarNo默认显示全部
                  value={onlyCareMine}>
                  <Radio value={'true'}>仅看自己</Radio>
                  <Radio value={'false'}>全部</Radio>
                </Radio.Group>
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
            columns={columns}
            dataSource={releaseTar.body || []}
            onRowClick={this.onRowClick}
            columnsState={{
              value: columnsStateMap,
              onChange: this.setColumnShow,
            }}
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
    return (
      <div>
        <Spin spinning={loading}>
          {/* <span className="c697882 fs22 mb20">发布单</span> */}
          {this.renderDOM()}
          {this.renderModalView()}
        </Spin>
      </div>
    )
  }
}

function mapStateToProps(state) {
  const { publishRedux = {}, common = {} } = state
  const { webSite = {} } = common
  return { publishRedux, webSite }
}
export default connect(mapStateToProps)(List)
