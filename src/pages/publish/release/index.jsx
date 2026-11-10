import React from 'react'
// import Head from '@ctrip/nfes-next/head'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import FeishuReportLink from '@/components/FeishuReportLink'
import {
  getEnv,
  uniqueArr,
  formatArrToObj,
  urlTypeEnum,
  platformEnum,
  platform as siteType,
  isTeant,
} from '@/utils'

import { Button, Input, message, Radio, Spin, Table, Popover, Select, Modal } from 'antd'
import { querystring } from '@ctrip/nfes-util'
const { TextArea } = Input
import { SearchOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import {
  SelectView,
  ModalView,
  ConfirmView,
  WarningView,
  ProTableView,
  PageQueryProTableView,
  SelectBox,
  InfoView,
  UploadFile,
  UploadBatch,
} from '@/components/antdView'
import { uploadFileWithUrl } from '@/utils/file'
import {
  checkBeforeReCreate,
  reCreateAndAddCart,
  quickRollBackFrom,
  getRequiredRollbackNos,
} from '@/services/feature-manage'
import { byPassConfig, byPassConfigMap, dataSourceSelectArr, publishTypeOpt, isAutoCreatedOptions } from '@/config/bypass'
import { publishColumns } from '@/model/publish/table'
import { filterRuleGroup } from '@/model/common'
import { isCanOption } from '@/utils/member'
import { getReleaseOrderEvent, getPublishUrl, getStatusByPage } from '@/utils/publish'
import { extractFeishuUrl, parseFeishuLink, FEISHU_LINK_ERROR_TEXT } from '@/utils/feishuLink'
import ReactDiffViewer from 'react-diff-viewer-esm'
import { connect } from 'react-redux'
import { setPublishEnum, setPublishType } from '@/store/stateSlice/publish'
import { getFetchUrl, getFetchUrlOld } from '@/config/serviceUrl'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import { detail, shoppingCartColumns } from '@/model/shoppingCart/table'
import { getTenants } from '@/services/common'
import './index.less'
// import './index.ctc.css'
import customClog from '@/utils/clogging'
import DiffCompare from '../list/components/DiffCompare'
import DiffViewer from '../list/components/DiffViewer'

@MyHocPage
class List extends MyBasePage {
  pageName = 'publish-list'
  pageId = '1111'
  pageTitle = '发布单'
  pageFlag = location.pathname.substring(location.pathname.lastIndexOf('/') + 1) //左侧菜单：待上线、待发布、发布历史进的同一个页面，用一个标识来区分这三个页面
  MyModalRef = React.createRef()
  byPassModalRef = React.createRef()
  ProTableRef = React.createRef()
  clickIndex = 0
  releaseTarName = ''
  releaseDesc = ''
  releaseVerifyRemark = ''
  isCanFetch = true //防抖功能用
  env = getEnv()
  state = {
    tenantList: [],
    selectedBypPass: '3',
    pub: {},
    dataPP: {},
    desc: '',
    modalViewType: 'add',
    shoppingCart: [],
    releaseTar: {},
    searchType: '',
    newRuleGroup: [],
    isAnyRule: true,
    selectedBypDataSource: 'REALTIME_FLOW',
    columnsStateMap: {
      relatedEpNosDesc: {
        show: false,
      },
      teamdesc: {
        show: false,
      },
    },
    offlineBypass: '0',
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
    // 和分页查询有关
    current: 1,
    pageSize: 10,
    totalCount: 0,
    lastParam: {}, //保存上一次
    isNoopFlow: false,
    recordClickState: {}, //记录旁路验证任务详情中的list项 是否点击过
  }
  constructor(props) {
    super(props)
  }
  initData() {
    let qconfigList = this.getQConfig('publish', 'publish_list')
    let qconfigCommon = this.getQConfig('common')
    const tarNo = querystring('releaseOrderNo', location.href)
    return {
      qconfigData: {
        list: qconfigList,
        common: qconfigCommon,
      },
      selectParam: {
        ...this.state.selectParam,
        releaseTarNo: tarNo,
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
  componentDidMount = async () => {
    let { newRuleGroup, isAnyRule } = this.state
    const { qconfigData, publishColummns, shoppingColumns, selectParam } = this.initData()
    await this.getCommEnum()

    // if (!publishRedux.commEnum) {
    //   await dispatch(setPublishType())
    // }
    // if (!publishRedux.commEnum) {
    //   if(location.pathname.startsWith("/nse")){
    //     await dispatch(setPublishType({},'0'))
    //   }else{
    //     await dispatch(setPublishType())
    //   }
    // }
    const { releaseTar, totalCount } = await this.getReleaseTarList(selectParam)
    const statusForSearch = getStatusByPage(
      'releaseHis',
      this.props.publishRedux.commEnum.releaseTarStatus
    )
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
      //isAnyRule = isCanOption(this.props.userInfo.roles, qconfigData.list.anyRule)
    } catch (e) {
      customClog({
        type: 'error',
        title: 'publish.release页面componentDidMount方法出错',
        message: e.message,
      })
      console.log(e)
    }
    if (isTeant) {
      const { body } = await getTenants()
      this.setState({
        tenantList: body,
      })
    }
    this.setState(
      {
        releaseTar,
        newRuleGroup,
        isAnyRule,
        qconfigData,
        publishColummns,
        shoppingColumns,
        selectParam,
        statusForSearch,
        totalCount,
      },
      () => this.immediatePop()
    )
  }
  async immediatePop() {
    try {
      const isOpen = querystring('isopen', location.href)
      const tarNo = querystring('releaseOrderNo', location.href)
      const record = { releaseTarNo: tarNo }
      const mockEvent = { target: { className: 'lookrow' } }
      if (isOpen == '1') this.onRowClick(record, mockEvent)
    } catch (error) {
      customClog({
        type: 'error',
        title: '发布历史页immediatePop方法出错',
        message: error.message,
      })
    }
  }
  getReleaseTarList = async (selectParam, cur = 1, pageSize = 10) => {
    const { eventPoint, publishRedux, eventPointRead, eventPointWrite } = this.props
    const searchParam = selectParam || this.state.selectParam

    let param = {}

    Object.keys(searchParam).forEach((key) => {
      if (searchParam[key]) {
        param[key] = searchParam[key]
      }
    })
    //防止以下情况：点击搜索，切换搜索条件但不点击搜索，点击页码时把搜索条件带入;
    if (!(Object.keys(searchParam).length == 1 && searchParam?.releaseTarNo)) {
      //releaseTarNo特殊，点击查看时也会调用同一接口
      this.setState({ lastParam: { ...param } })
    }
    //待上线进入的，只需要查状态：待发布(READY_TO_PUBLISH)
    //待发布进入的，只需要查状态：待审核的(PASSED), 发布历史进入的查所有
    if (this.pageFlag == 'toOnline') {
      param.status = ['READY_TO_PUBLISH']
    } else if (this.pageFlag == 'release') {
      param.status = ['PASSED']
    } else if (this.pageFlag == 'releaseHis' && param.status?.length == 0) {
      //发布记录进入的，默认查： 待发布、已取消、待审核、待复审、已拒绝、已作废、已审核、已发布、生产验证完成
      param.status = [
        'READY_TO_PUBLISH',
        'CANCELED',
        'PENDING',
        'SECOND_PENDING',
        'REJECTED',
        'DISCARDED',
        'PASSED',
        'PUBLISHED',
        'CHECK_PASSED',
      ]
    }

    let releaseTar = {}
    let totalCount = 0
    // 老引擎
    if (publishRedux.publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/queryPage ',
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
    if (releaseTar.body) {
      releaseTar.body.map((item, index) => {
        const status = item.status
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
        item['statusDesc'] = publishRedux.commEnum.MapObj.releaseStatusMap[item.status]
        item['teamdesc'] = item.team ? publishRedux.commEnum.MapObj.ruleGroupMap[item.team] : ''
      })
    }
    return { releaseTar, totalCount }
  }
  onDescChange = (e, type) => {
    this[type] = e.target.value.trim()
  }
  onByPassChange = (val) => {
    this.setState({
      selectedBypPass: val,
    })
  }
  onDataSourceChange = (val) => {
    this.setState({
      selectedBypDataSource: val,
    })
  }

  checkPlatform(selectedRowKeys) {
    // const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, shoppingCart, isNoopFlow } = this.state
    const {
      publishRedux: { publishType },
    } = this.props
    console.log('🚀 ~ List ~ checkPlatform ~ shoppingCart:', shoppingCart)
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
  savePublish = async () => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, selectedBypDataSource, reportFile } = this.state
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
    const reportApplied = await this.applyReportToModel(addModel)
    if (!reportApplied) {
      return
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
      })
    } else {
      result = await this.fetchData({ url: 'configs/rule/release-tar/create', param: addModel })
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
      current: 1, //关闭后重新请求，页码刷新
    })
  }
  onRowClick = async (record, event) => {
    const { releaseTarNo, createUserId } = record
    const {
      publishRedux: { publishType },
    } = this.props
    // const { publishRedux } = this.props
    const {
      userInfo: { account },
    } = this.props
    // const {
    //   currentTar: { createUserName },
    // } = this.state
    const isUserName = account === createUserId
    const { className } = event.target
    if (!['lookrow', 'updaterow', 'cancelAudit', 'rollback', 'batchRollback'].includes(className)) {
      return
    }
    let { releaseTar: result } = await this.getReleaseTarList({ releaseTarNo })
    if (className == 'lookrow') {
      const url =
        platformEnum.SC == siteType
          ? `configs/bypass/report/report_exist/${releaseTarNo}`
          : `bypass_monitor/configs/bypass/report/report_exist/${releaseTarNo}`

      let report = {}

      try {
        report = await this.fetchData({
          url: url,
          method: 'GET',
        })
      } catch (error) {
        customClog({
          type: 'error',
          title: 'report_exist接口服务报错',
          message: error.message,
        })
      }
      this.setState(
        {
          currentTar: result.body[0],
          modalViewType: 'edit',
          report: report.body,
          recordClickState: {},
        },
        () => {
          this.MyModalRef.current && this.MyModalRef.current.show()
          console.log(this.MyModalRef)
        }
      )

      return
    }
    if (className == 'updaterow') {
      this.setState(
        {
          currentTar: result.body[0],
        },
        () => {
          // ConfirmView({
          //   title: '状态更新',
          //   content: <div>确认验收通过？</div>,
          //   onOk: () => {
          //     this.updateReleaseStatus(releaseTarNo)
          //   },
          // })
          ConfirmView({
            title: '操作提示',
            content: '确定要继续操作吗?',
            onOk: async () => await this.updateReleaseStatus(releaseTarNo),
          })
        }
      )
    }
    // cancelAudit 取消审核
    if (className == 'cancelAudit') {
      //   const result = await this.fetchData({
      //     url: 'configs/rule/release-tar/list',
      //     param: { releaseTarNo },
      //   })
      this.setState(
        {
          currentTar: result.body[0],
        },
        () => {
          ConfirmView({
            title: '确定取消发布吗',
            onOk: () => this.onByPass('CANCELED'),
          })
        }
      )
    }
    if (className == 'rollback') {
      if (publishType === '0') {
        this.onRePublish(result?.body[0]?.releaseTarNo)
      }
    }
    if (className == 'batchRollback') {
      if (publishType === '0') {
        this.onBatchRollback(result?.body[0]?.releaseTarNo)
      }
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
    const param = {
      ruleNo,
      ruleVersion,
      type: ruleCartType,
    }

    const newClickState = { ...recordClickState }
    newClickState[record?.key || record?.id] = true
    this.setState({
      loading: true,
      recordClickState: newClickState, //设置规则差异被点击过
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

    this.setState({
      loading: false,
    })
    if (result.code == '0') {
      const { code, message, body } = result
      const { leftGraphJson, rightGraphJson } = body || {}
      let { rightValue, leftValue, scenesScriptDiff } = result.body
      leftValue = leftValue || {}
      // 取 left/right 字段并集，保证"只存在于 leftValue 的纯删除字段"也能展示差异
      const allKeys = Array.from(
        new Set([...Object.keys(leftValue), ...Object.keys(rightValue)])
      )
      for (let key of allKeys) {
        if (['ruleContent', 'content', 'valueScript', 'scriptBody'].includes(key)) {
          //scriptBody要走codeEdit组件
          diffList.push(
            <DiffEditor original={leftValue[key]} modified={rightValue[key]}></DiffEditor>
          )
          break
        }
        let past = ''
        // 删除场景下 key 不在 rightValue，current 兜底为空串，让删除差异能显示
        let current = ''
        if (key in rightValue) {
          current =
            typeof rightValue[key] == 'object'
              ? JSON.stringify(rightValue[key], null, 4)
              : String(rightValue[key])
        }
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
      debugger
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
  updateReleaseStatus = async (releaseTarNo) => {
    // const param = {
    //   releaseTarNos: [releaseTarNo],
    //   status: 'CHECK_PASSED',
    // }
    //const result = await this.fetchData({ url: 'configs/rule/release-tar/apply', param })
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
        current: 1, //刷新页码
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
      debugger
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
  renderByPassResult() {
    const { currentTar } = this.state
    if (!currentTar.verifyStartTime) {
      //跳过旁路不显示文案
      return
    }
    if (currentTar.status == 'PENDING') {
      return (
        <div className="mb10  font-size-15">
          <span className="font-bold w140 inline-block">旁路结果：</span>
          <span className="font-bold c-#008243">旁路验证通过</span>
        </div>
      )
    } else if (currentTar.status == 'CANCELED') {
      return (
        <div className="mb10 font-size-15">
          <span className="font-bold w140 inline-block">旁路结果：</span>
          <span className="font-bold cE21225">旁路验证失败</span>
        </div>
      )
    }
  }
  // 发布单旁路验证流程中，【验证通过】【终止发布】【验证失败】【申请上线】【发布】增加二次弹框提示
  onByPass = async (status) => {
    // const that = this
    const {
      userInfo: { account },
    } = this.props
    const {
      currentTar: { createUserId },
    } = this.state
    const isUserName = account === createUserId
    const releaseVerifyRemark = this['releaseVerifyRemark']
    let title = ''
    if (status == 'PENDING') {
      if (!releaseVerifyRemark) title = '旁路验证小结不能为空'
      if (!!releaseVerifyRemark && releaseVerifyRemark.length < 10)
        title = '旁路验证小结不能小于10位'
    }
    if (title) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{title}</div>,
      })
      return
    }
    ConfirmView({
      title: '操作提示',
      content: '确定要继续操作吗?',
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
      resultTitle = `已提交${this.pageTitle}申请,进入待审核流程`
    }

    if (result.code == '0' && status == 'VERIFIED') {
      //点了验证通过，更新下页面状态
      //   const tarlist = await this.fetchData({
      //     url: 'configs/rule/release-tar/list',
      //     param: { releaseTarNo },
      //   })
      const { releaseTar: currentTar } = await this.getReleaseTarList({ releaseTarNo })
      this.setState({
        currentTar: currentTar.body[0],
      })
      return
    }
    WarningView({
      title: '发布单验证',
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
  updateApply = async (status) => {
    const {
      publishRedux: { publishType },
    } = this.props
    this.setState({
      loading: true,
    })
    let { currentTar } = this.state
    const {
      releaseTarNo,
      releaseVerifyRemark,
      reportFileId = '',
      reportFileName = '',
      reportFiles = [],
    } = currentTar
    const remark = this['releaseVerifyRemark'] || releaseVerifyRemark
    const puhlishEvent = getReleaseOrderEvent(status)
    let result = {}
    let fileObj = { reportFiles }
    const params = {
      releaseTarNo,
      releaseVerifyRemark: remark,
      currentStatus: currentTar.status,
      event: puhlishEvent,
      ...fileObj,
    }
    console.log('发布入参', params)
    if (publishType == '0') {
      result = await this.fetchData({
        url: 'configs/rule/release_order/apply',
        param: params,
        loading: true,
        showMsg: false,
      })
    } else {
      //params['releaseTarNo']=[releaseTarNo]  //老的发布单接口，接收的是一个数组
      result = await this.fetchData({
        url: 'configs/rule/release-tar/apply',
        param: params,
        loading: true,
        urlType: urlTypeEnum.OLD,
        showMsg: false,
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
    // 老引擎发布单不支持飞书链接，只保留本地上传
    const supportFeishuReport = publishType != '1'
    const uploadView = (
      <div className="mt10  flex">
        <div className="font-bold w140 font-size-15">
          上线申请报告<span className="c-#FF0000 ml4 mr4">*</span>：
        </div>
        <div style={{ flex: 1 }}>
          {!currentTar.releaseVerifyRemark && supportFeishuReport && (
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
          {!currentTar.releaseVerifyRemark && supportFeishuReport && this.state.reportMode === 'link' ? (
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
                            ? getFetchUrl(`configs/rule/release_order/downloadReport/${item.fileId}`)
                            : getFetchUrlOld(
                                this.env,
                                `configs/rule/release-tar/downloadReport/${item.fileId}`
                              ),
                      }
                    })
                : []
            }
            showUploadButton={currentTar.releaseVerifyRemark ? false : true} //currentTar.releaseVerifyRemark有值说明已经提交上线申请了，就不能再上传报告
            showRemoveIcon={currentTar.releaseVerifyRemark ? false : true}
          />
          {!currentTar.releaseVerifyRemark && (
            <div className="font-size-14 mt4" style={{ fontWeight: 400 }}>
              报告内容建议包含：策略变更内容，策略调整评估数据，旁路验证总结。
            </div>
          )}
          {currentTar?.reportFiles
            ?.filter((item) => item.type === 'FEISHU_DOC')
            ?.map((item) => (
              <FeishuReportLink key={item.url} url={item.url} />
            ))}
            </>
          )}
        </div>
      </div>
    )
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

        {isCanOption(this.props.userInfo.roles, ['B00000078', 'FP31954']) && uploadView}
      </>
    )
  }
  renderAudit() {
    const { currentTar } = this.state
    if (!currentTar.auditRecords || currentTar.auditRecords.length == 0) return <></>
    return (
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
    )
  }
  // 发布单旁路验证流程中，【验证通过】【终止发布】【验证失败】【申请上线】【发布】增加二次弹框提示
  onPublish = async (optStatus) => {
    const {
      userInfo: { account },
    } = this.props
    const {
      currentTar: { createUserId },
    } = this.state
    const isUserName = account === createUserId
    ConfirmView({
      title: '操作提示',
      content: '确定要继续操作吗?',
      onOk: async () => await this.onPublishOk(optStatus),
    })
  }
  onPublishOk = async (optStatus) => {
    let result = await this.updateApply(optStatus)
    WarningView({
      title: '发布单状态变更',
      content: <div>{result.message}</div>,
      afterClose: () => {
        if (result.code == '0') {
          this.MyModalRef.current.hide()
          this.destroy()
        }
      },
    })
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
      content: '确定要继续操作吗?',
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
      title: '发布结果',
      content: (
        <>
          <div>{result.code == '0' ? '取消发布' : result.message}</div>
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
      return (
        <a href={`/publish/report?releaseOrderNo=${currentTar.releaseTarNo}`} target="blank">
          <span className="font-bold">查看报告</span>
        </a>
      )
    }
    return '报告生成中'
  }
  onUpload = (file, fileList) => {
    this.setState({ reportFile: fileList })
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
  /** 把上线申请报告写进提交参数：链接直接带 url，本地文件先上传拿 fileId；是否填写由后端校验 */
  applyReportToModel = async (addModel) => {
    if (!isCanOption(this.props.userInfo?.roles, ['B00000078', 'FP31954'])) {
      return true
    }
    // 老引擎发布单不支持飞书链接
    const supportFeishuReport = this.props.publishRedux.publishType != '1'
    const { reportMode, reportLink, reportFile } = this.state
    if (supportFeishuReport && reportMode === 'link') {
      // 没填就不带报告，交给后端判断是否必填
      if (!reportLink.trim()) {
        return true
      }
      const parsed = parseFeishuLink(reportLink)
      if (!parsed.valid) {
        InfoView(FEISHU_LINK_ERROR_TEXT[parsed.errorType], 'error')
        return false
      }
      addModel.reportFiles = [{ type: 'FEISHU_DOC', url: reportLink.trim() }]
      return true
    }
    if (reportFile && Object.keys(reportFile).length > 0) {
      const success = await this.addFileId(reportFile, addModel)
      if (!success) {
        InfoView('文件上传失败，请重试', 'error')
      }
      return success
    }
    return true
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
      recordClickState, //记录点击过的
    } = this.state
    const { publishRedux } = this.props
    let isReportView = true
    let childElem = <></>
    if (modalViewType != 'edit') {
      return
    }
    if (this.pageFlag == 'toOnline') {
      //待上线菜单进入的
      childElem = (
        <ModalView
          title={`${this.pageTitle}详情`}
          width={'60%'}
          ref={this.MyModalRef}
          // isButtonShow={isCanOption(this.props.userInfo.roles, [
          //   'release_order_online:apply',
          //   'FP30659',
          //   'B00000089',
          //   'B00000093',
          // ])}
          isButtonShow
          okText={'申请上线'}
          cancelText={'终止发布'}
          onOk={() => this.onPublish('READY_TO_PUBLISH')}
          onClose={() => this.onReject()}>
          <ProTableView
            columns={
              publishRedux.publishType == '0'
                ? publishColumns.detailForNSE()
                : publishColumns.detail
            }
            toolBarRender={false}
            dataSource={this.getPublishDetail()}
            onRowClick={this.onRuleDiff}
          />
          <div className="mt20"></div>
          {isReportView &&
            currentTar.verifyStartTime &&
            currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
              <div className="flex mb10 items-center mt20">
                <span className="font-bold font-size-15 w140 inline-block">验证报告：</span>
                {this.renderReport()}
              </div>
            )}
          <div className="flex mb10 items-center">
            <span className="font-bold font-size-15 w140 inline-block">数据来源：</span>
            {/* {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'} */}
            {dataSourceSelectArr.filter((item) => item?.value === currentTar.dataSource)?.[0]
              ?.desc || '-'}
          </div>
          <div className="flex mb10 items-center">
            <span className="font-bold font-size-15 w140 inline-block">{this.pageTitle}名称：</span>
            {currentTar.releaseTarName}
          </div>
          <div className="flex mb10 items-center">
            <span className="font-bold font-size-15 w140 inline-block">{this.pageTitle}描述：</span>
            {currentTar.releaseDesc}
          </div>
          <div className="font-bold  mb10 font-size-15">
            <span className="w140 inline-block">{this.pageTitle}状态：</span>
            <span className="c-#FF0000">{this.renderTitle()}</span>
          </div>
          <div className="mb10">
            <span className="font-bold font-size-15 w140 inline-block">旁路时间：</span>
            {currentTar.verifyStartTime ? (
              <span className="font-bold">
                {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
              </span>
            ) : (
              <span className="font-bold c-#00860D">跳过旁路</span>
            )}
          </div>
          {this.renderByPassResult()}
          {this.renderRemark()}
        </ModalView>
      )
    } else if (this.pageFlag == 'release') {
      //待发布菜单进入的
      childElem = (
        <ModalView
          title={`${this.pageTitle}详情`}
          width={'60%'}
          // isButtonShow={isCanOption(this.props.userInfo.roles, [
          //   'release_order_publish:apply',
          //   'FP30664',
          //   'B00000089',
          //   'B00000093',
          // ])}
          isButtonShow
          ref={this.MyModalRef}
          okText={'发布'}
          cancelText={'终止发布'}
          onOk={() => this.onPublish('PUBLISH')}
          onClose={() => this.onReject()}>
          <ProTableView
            columns={
              publishRedux.publishType == '0'
                ? publishColumns.detailForNSE(recordClickState)
                : publishColumns.detail
            }
            toolBarRender={false}
            dataSource={this.getPublishDetail()}
            onRowClick={this.onRuleDiff}
          />
          <div className="mt20"></div>
          {isReportView &&
            currentTar.verifyStartTime &&
            currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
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
            <span className="font-bold font-size-15 w140 inline-block">{this.pageTitle}名称：</span>
            {currentTar.releaseTarName}
          </div>
          <div className="flex mb10 items-center">
            <span className="font-bold font-size-15 w140 inline-block">{this.pageTitle}描述：</span>
            {currentTar.releaseDesc}
          </div>
          <div className="font-bold  mb10 font-size-15">
            <span className="w140 inline-block">{this.pageTitle}状态：</span>
            <span className="c-#FF0000">{this.renderTitle()}</span>
          </div>
          <div className="mb10">
            <span className="font-bold font-size-15 w140 inline-block">旁路时间：</span>
            {currentTar.verifyStartTime ? (
              <span className="font-bold">
                {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
              </span>
            ) : (
              <span className="font-bold c-#00860D">跳过旁路</span>
            )}
          </div>
          {this.renderByPassResult()}
          {this.renderRemark()}
          {this.renderAudit()}
        </ModalView>
      )
    } else {
      //发布历史菜单进入
      childElem = (
        <ModalView
          title={`${this.pageTitle}详情`}
          width={'60%'}
          ref={this.MyModalRef}
          isButtonShow={false}
          // okText={'重新创建发布单'}
          // onOk={() => this.onRePublish()}
          cancelButtonProps={{ style: { display: 'none' } }}>
          <ProTableView
            columns={
              publishRedux.publishType == '0'
                ? publishColumns.detailForNSE(recordClickState)
                : publishColumns.detail
            }
            toolBarRender={false}
            dataSource={this.getPublishDetail()}
            onRowClick={this.onRuleDiff}
          />
          <div className="mt20"></div>
          {isReportView &&
            currentTar.verifyStartTime &&
            currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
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
            <span className="font-bold font-size-15 w140 inline-block">{this.pageTitle}名称：</span>
            {currentTar.releaseTarName}
          </div>
          <div className="flex mb10 items-center">
            <span className="font-bold font-size-15 w140 inline-block">{this.pageTitle}描述：</span>
            {currentTar.releaseDesc}
          </div>
          <div className="font-bold  mb10 font-size-15">
            <span className="w140 inline-block">{this.pageTitle}状态：</span>
            <span className="c-#FF0000">{this.renderTitle()}</span>
          </div>
          <div className="mb10">
            <span className="font-bold font-size-15 w140 inline-block">旁路时间：</span>
            {currentTar.verifyStartTime ? (
              <span className="font-bold">
                {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
              </span>
            ) : (
              <span className="font-bold c-#00860D">跳过旁路</span>
            )}
          </div>
          {this.renderByPassResult()}
          {this.renderRemark()}
          {this.renderAudit()}
        </ModalView>
      )
    }
    return childElem
  }
  onEnumChange = (value, type) => {
    const { selectParam } = this.state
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
    // 切换页码后重新请求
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
    return (
      <>
        <div className="p24 bg-#fff search">
          {window.tenantAndDomain?.rsk_tenant_id == 'finance' && (
            <>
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
            </>
          )}
          <div className="flex " style={{ flexWrap: 'wrap' }}>
            {!isTeant && (
              <>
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

                {publishType == '0' ? (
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
                )}
              </>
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

            {this.pageFlag == 'releaseHis' && (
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
            )}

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
            columns={publishColumns.list(publishType)}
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
  // 回滚发布
  onRePublish = async (releaseTarNo) => {
    // const { currentTar } = this.state
    // // 回滚传releaseTarNo，重新创建发布单从currentTar.releaseTarNo取
    // const releaseOrderNo = releaseTarNo ? releaseTarNo : currentTar.releaseTarNo
    const {
      publishRedux: { commEnum },
    } = this.props
    const res = await checkBeforeReCreate({ releaseOrderNo: releaseTarNo })
    if (res?.success) {
      const otherUserContent = res?.body?.DRAFT_BY_OTHER_USER
        ? `${res?.body?.DRAFT_BY_OTHER_USER.join()}：草稿（非本人）\n`
        : ''
      const currentUserContent = res?.body?.DRAFT_BY_CURRENT_USER
        ? `${res?.body?.DRAFT_BY_CURRENT_USER.join()}：草稿（本人）\n`
        : ''
      Modal.confirm({
        title: (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Popover
              content="注意：回滚操作将会回到发布前的版本，若无历史版本，则会禁用当前版本。"
              trigger="hover"
              placement="top">
              <ExclamationCircleOutlined
                style={{
                  marginRight: 8,
                  color: '#faad14',
                  cursor: 'pointer',
                }}
              />
            </Popover>
            确认要回滚？
          </div>
        ),
        icon: null,
        // icon: <ExclamationCircleOutlined />,
        width: 600,
        content: (
          <>
            {otherUserContent || currentUserContent ? (
              <>
                <div>点击确认后，现存草稿版本将会被替换，并自动提交至待发布清单。</div>
                <div>草稿明细：</div>
                {otherUserContent && <div>{otherUserContent}</div>}
                {currentUserContent && <div>{currentUserContent}</div>}
              </>
            ) : (
              <>
                <span>点击确认后，将自动为您生成草稿版本，并自动提交至待发布清单。</span>
              </>
            )}
          </>
        ),
        okText: '确认',
        cancelText: '取消',
        onOk: async (close) => {
          let res = await reCreateAndAddCart({
            releaseOrderNo: releaseTarNo,
          })
          if (res.code === '0') {
            const shoppingCart = res?.body
            if (shoppingCart) {
              shoppingCart.map((item, index) => {
                item.key = item.id //表格渲染时每行数据都要有个key
                const ruleCartType = item['ruleCartType']
                item['ruleCartTypeDesc'] = `${commEnum.MapObj.cartTypeMap[ruleCartType]}`
              })
            }
            let isNoopFlow =
              shoppingCart?.every((item) => {
                return [
                  'RISK_CONTRACT',
                  'CONTRACT_ATTRIBUTES',
                  'DECISION_CUT_FLOW',
                  'FEATURE_MAKEUP',
                  'TRIP_FULL_LINK',
                  'COMPLETION_RULE',
                ].includes(item?.ruleCartType)
              }) ||
              shoppingCart?.every((item) => {
                return ['COUNTER_FLOW_DATA'].includes(item?.ruleCartType)
              }) ||
              (shoppingCart?.length > 0 &&
                shoppingCart?.every(
                  (item) => item?.ruleCartType === 'POST_ROUTE' && item?.isSync === false
                ))

            this.setState({
              shoppingCart,
              isNoopFlow,
              selectedBypDataSource: isNoopFlow ? 'NOOP_FLOW' : 'REALTIME_FLOW',
              selectedBypPass: isNoopFlow ? '5' : '3',
            })
            message.success('添加到待发布清单成功，请创建旁路验证任务')
            close()
            this.byPassModalRef.current.show()
          } else {
            close()
          }
        },
      })
    } else {
      WarningView({
        title: '警告',
        content: <div className="mt20">{res?.message}</div>,
      })
      return
    }
  }
  onBatchRollback = async (releaseTarNo) => {
    try {
      // 获取预计回滚的发布单列表
      const rollbackListRes = await getRequiredRollbackNos({
        releaseOrderNo: releaseTarNo,
      })

      if (!rollbackListRes?.success) {
        message.error('获取回滚列表失败')
        return
      }

      const rollbackList = rollbackListRes?.body || []

      // 如果没有需要回滚的发布单，给出提示
      if (!rollbackList || rollbackList.length === 0) {
        message.info('没有需要回滚的发布单')
        return
      }

      Modal.confirm({
        title: '确认批量回滚',
        width: 800,
        content: (
          <>
            <div style={{ marginBottom: 12 }}>
              点击确认后，系统将回滚当前发布单以及之后发布的所有变更，并立即在线上生效。
            </div>
            <div style={{ marginTop: '12px', color: '#ff4d4f' }}>
              注意：此操作将立即生效，请谨慎操作！
            </div>
            <div>预计将回滚以下发布单:</div>
            <div
              style={{
                background: '#f5f5f5',
                padding: '12px',
                marginTop: '8px',
                borderRadius: '4px',
                maxHeight: '300px',
                overflow: 'auto',
              }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: '#e8e8e8', fontWeight: 'bold' }}>
                    <th
                      style={{
                        padding: '8px',
                        border: '1px solid #ddd',
                        textAlign: 'left',
                        minWidth: '100px',
                      }}>
                      发布单编号
                    </th>
                    <th
                      style={{
                        padding: '8px',
                        border: '1px solid #ddd',
                        textAlign: 'left',
                        minWidth: '120px',
                      }}>
                      风险域
                    </th>
                    <th
                      style={{
                        padding: '8px',
                        border: '1px solid #ddd',
                        textAlign: 'left',
                        minWidth: '140px',
                      }}>
                      发布时间
                    </th>
                    <th
                      style={{
                        padding: '8px',
                        border: '1px solid #ddd',
                        textAlign: 'left',
                        minWidth: '100px',
                      }}>
                      发布人
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rollbackList.map((item, index) => (
                    <tr key={index} style={{ background: index % 2 === 0 ? '#fff' : '#fafafa' }}>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.releaseTarNo || '-'}
                      </td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.riskDomain || '-'}
                      </td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.updateAt || '-'}
                      </td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.updateUserName || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ),
        okText: '确认',
        cancelText: '取消',
        okType: 'danger',
        onOk: async (close) => {
          try {
            // 批量回滚
            const rollbackRes = await quickRollBackFrom({
              releaseOrderNo: releaseTarNo,
            })

            if (rollbackRes?.success) {
              message.success(`批量回滚成功，共回滚 ${rollbackList.length} 个发布单`)
              //更新列表
              this.setState({ current: 1 })
              await this.search(this.state.selectParam, 1, this.state.pageSize)
            } else {
              message.error(rollbackRes?.message || '批量回滚失败')
            }
          } catch (error) {
            message.error('批量回滚操作异常')
          } finally {
            close()
          }
        },
      })
    } catch (error) {
      message.error('获取回滚列表失败，请稍后重试')
    }
  }
  submitByPass = async () => {
    const {
      publishRedux: { publishType },
    } = this.props
    const {
      shoppingCart,
      selectedBypPass,
      selectedBypDataSource,
      reportFile,
      offlineBypass,
      selectedTenantIds,
    } = this.state
    const { releaseTarName, releaseDesc, releaseVerifyRemark, isCanFetch } = this
    const selectedRowKeys = []
    if (shoppingCart) {
      shoppingCart.map((item) => {
        selectedRowKeys.push(item.id)
      })
    }

    let errTitle = []
    if (this.checkPlatform(selectedRowKeys) == false) {
      return
    }
    if (releaseTarName == '') {
      errTitle.push(<div>旁路验证任务名称不能为空</div>)
    } else if (releaseTarName.length < 2) {
      errTitle.push(<div>旁路验证任务名称不能少于2位</div>)
    } else if (releaseTarName.length > 20) {
      errTitle.push(<div>旁路验证任务名称不能大于20位</div>)
    }

    if (releaseDesc == '') {
      errTitle.push(<div>旁路验证任务描述不能为空</div>)
    } else if (releaseDesc.length < 2) {
      errTitle.push(<div>旁路验证任务描述不能少于2位</div>)
    } else if (releaseDesc.length > 50) {
      errTitle.push(<div>旁路验证任务描述不能大于50位</div>)
    }

    if (!selectedBypPass) {
      errTitle.push(<div>旁路配置不能为空</div>)
    }
    if (selectedBypPass == '5' && releaseVerifyRemark == '') {
      errTitle.push(<div>旁路验证任务小结不能为空</div>)
    }
    if (releaseVerifyRemark && releaseVerifyRemark.length < 10) {
      errTitle.push(<div>旁路验证任务小结不能小于10位</div>)
    }
    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    let time = 120
    if (selectedBypDataSource != 'AUTONOMOUS_PUSH') {
      time = byPassConfigMap[selectedBypPass]
    }
    let addModel = {
      releaseTarName,
      releaseDesc,
      releaseVerifyRemark,
      ids: selectedRowKeys,
      dataSource: selectedBypDataSource,
      isRollbackOrder: true, //回滚发布单
    }
    if (isTeant) {
      addModel['relatedTenantIds'] = selectedTenantIds
    }
    if (offlineBypass == '0') {
      //跳过离线验证
      addModel['time'] = time
      addModel['offlineBypass'] = false
    } else {
      //选了离线验证
      addModel['time'] = time
      addModel['offlineBypass'] = true
    }
    const reportApplied = await this.applyReportToModel(addModel)
    if (!reportApplied) {
      return
    }
    if (!isCanFetch) {
      return
    }
    this.isCanFetch = false
    let result = {}
    if (publishType == '0') {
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
    WarningView({
      title: '创建旁路验证任务',
      content: (
        <>
          <div dangerouslySetInnerHTML={{ __html: result.message }} />
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.byPassModalRef.current.hide()
          this.destroy()
        }
      },
    })
  }
  onOfflineTypeChange = (val) => {
    this.setState({
      offlineBypass: val,
      selectedBypPass: '3',
      selectedBypDataSource: 'REALTIME_FLOW',
    })
    //
    this['releaseVerifyRemark'] = ''
  }
  onTenantChange = (val) => {
    this.setState({
      selectedTenantIds: val,
    })
  }
  onBypassChange = (val) => {
    this.setState({
      selectedBypPass: val,
    })
    //旁路配置切换时清空下旁路验证小结
    this['releaseVerifyRemark'] = this['desc'] = ''
  }
  renderPublishParam = () => {
    const {
      offlineBypass,
      selectedBypDataSource,
      isNoopFlow,
      selectedBypPass,
      selectedTenantIds,
      tenantList,
    } = this.state
    // 老引擎不支持飞书链接，只保留本地上传
    const supportFeishuReport = this.props.publishRedux.publishType != '1'
    //选了离线验证，隐藏其它参数
    if (offlineBypass == '1') return <></>
    return (
      <>
        {isTeant && (
          <div className="flex mb10 items-center mt20">
            <div className="font-bold w120 font-size-15">数据来源租户：</div>
            <Select
              allowClear
              options={tenantList}
              filterOption={(input, option) =>
                (option?.value ?? '').toLowerCase().includes(input.toLowerCase())
              }
              style={{ width: 200 }}
              mode="multiple"
              showSearch
              fieldNames={{ label: 'value', value: 'key' }}
              // defaultValue={selectedBypDataSource}
              value={selectedTenantIds}
              disabled={isNoopFlow}
              onChange={(val) => this.onTenantChange(val)}
            />
          </div>
        )}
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
              onChange={(val) => this.onBypassChange(val)}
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
        {selectedBypPass == '5' && (
          <>
            <div className="mt10 flex">
              <div className="font-bold w120 font-size-15">旁路验证小结：</div>
              <TextArea
                style={{ height: 50, width: '90%' }}
                onChange={(e) => this.onDescChange(e, 'releaseVerifyRemark')}
              />
            </div>
            {isCanOption(this.props.roles, ['B00000078', 'FP31954']) && (
              <>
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
                    {supportFeishuReport && this.state.reportMode === 'link' ? (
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
          </>
        )}
      </>
    )
  }
  // 创建旁路任务弹窗
  renderBypassModalView = () => {
    const { offlineBypass, isNoopFlow, shoppingCart } = this.state
    const {
      publishRedux: { publishType },
    } = this.props

    return (
      <ModalView
        title={'创建旁路验证任务'}
        width={'60%'}
        ref={this.byPassModalRef}
        onCancel={this.destroy}
        onOk={this.submitByPass}>
        <div className="flex mb10 items-center w80%">
          <div className="font-bold w16% font-size-15">旁路验证任务编号：</div>
          <Input defaultValue="系统自动生成" disabled={true} style={{ width: '31%' }} />
          <div className="font-bold w16% font-size-15" style={{ marginLeft: '6%' }}>
            旁路验证任务名称：
          </div>
          <Input
            style={{ width: '31%' }}
            onChange={(e) => this.onDescChange(e, 'releaseTarName')}
          />
        </div>
        <div className="flex mb10 items-center w80%">
          <div className="font-bold w16% font-size-15">旁路验证任务描述：</div>
          <Input style={{ width: '84%' }} onChange={(e) => this.onDescChange(e, 'releaseDesc')} />
        </div>
        <ProTableView
          columns={publishType == '0' ? detail.nse : detail.old}
          toolBarRender={false}
          dataSource={shoppingCart}
          pagination={{ pageSize: 4 }}
        />
        {/* B00000076   管理平台去掉这项表单 */}
        {publishType == '0' && isCanOption(this.props.roles, ['B00000076']) && (
          <div className="flex mb10 items-center mt20">
            <div className="font-bold w120 font-size-15">离线验证：</div>
            <Radio.Group
              onChange={(e) => this.onOfflineTypeChange(e.target.value)}
              value={offlineBypass}
              disabled={isNoopFlow}>
              <Radio value={'0'}>跳过离线验证</Radio>
              <Radio value={'1'}>离线验证</Radio>
            </Radio.Group>
          </div>
        )}
        {this.renderPublishParam()}
      </ModalView>
    )
  }
  render() {
    const { publishRedux } = this.props
    const { loading } = this.state
    return (
      <div>
        <Spin spinning={loading}>
          {/* <span className="c697882 fs22 mb20">发布单</span> */}
          {this.renderDOM()}
          {this.renderModalView()}
          {this.renderBypassModalView()}
        </Spin>
      </div>
    )
  }
}

function mapStateToProps(state) {
  const { publishRedux = {} } = state
  return { publishRedux }
}
export default connect(mapStateToProps)(List)
