import React from 'react'
// import Head from '@ctrip/nfes-next/head'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { getEnv, uniqueArr, formatArrToObj } from '@/utils'

import { Button, Input, message, Radio, Spin } from 'antd'
import { querystring } from '@ctrip/nfes-util'
const { TextArea } = Input
import { SearchOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import {
  SelectView,
  ModalView,
  ConfirmView,
  WarningView,
  ProTableView,
  SelectBox,
  InfoView,
  UploadFile,
} from '@/components/antdView'
import { uploadFileWithUrl } from '@/utils/file'

import { byPassConfig, byPassConfigMap, dataSourceSelectArr, publishTypeOpt } from '@/config/bypass'
import { publishColumns } from '@/model/publish/table'
import { shoppingList } from '@/model/shoppingCart/table'
import { getCommonData, filterRuleGroup } from '@/model/common'
import { isCanOption } from '@/utils/member'
import {
  getReleaseOrderEvent,
  getPublishUrl,
  isPublishMenu,
  getStatusByPage,
} from '@/utils/publish'
import ReactDiffViewer from 'react-diff-viewer'
import { connect } from 'react-redux'
import { setPublish } from '@/store/stateSlice/publish'
import './index.less'
import './index.ctc.css'

@MyHocPage
class List extends MyBasePage {
  pageName = 'publish-list'
  pageId = '1111'
  pageTitle = '发布单'
  pageFlag = location.pathname.substring(location.pathname.lastIndexOf('/') + 1) //左侧菜单：待上线、待发布、发布历史进的同一个页面，用一个标识来区分这三个页面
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
    isAnyRule: false,
    selectedBypDataSource: 'REALTIME_FLOW',
    columnsStateMap: {
      relatedEpNosDesc: {
        show: false,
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
      onlyCareMine: 'true',
    },
    reportFile: {},
  }
  constructor(props) {
    super(props)
  }
  initData() {
    let qconfigList = this.getQConfig('publish', 'publish_list')
    let qconfigCommon = this.getQConfig('common')
    const tarNo = querystring('releaseOrderNo', location.href)
    const publishColummns = publishColumns()
    const shoppingColumns = shoppingList()
    return {
      qconfigData: {
        list: qconfigList,
        common: qconfigCommon,
      },
      publishColummns,
      shoppingColumns,
      selectParam: {
        ...this.state.selectParam,
        releaseTarNo: tarNo,
        onlyCareMine: tarNo ? 'false' : 'true', //url上带了releaseTarNo则查所有
      },
    }
  }
  async getCommEnum() {
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      const enumdata = await getCommonData()
      await dispatch(setPublish(enumdata))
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
    const releaseTar = await this.getReleaseTarList(selectParam)
    const statusForSearch = getStatusByPage(
      'releaseHis',
      this.props.publishRedux.commEnum.releaseTarStatus
    )
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
      isAnyRule = isCanOption(this.props.userInfo.roles, qconfigData.list.anyRule)
    } catch (e) {
      console.log(e)
    }
    this.setState({
      releaseTar,
      newRuleGroup,
      isAnyRule,
      qconfigData,
      publishColummns,
      shoppingColumns,
      selectParam,
      statusForSearch,
    })
  }
  getReleaseTarList = async (selectParam) => {
    const { eventPoint, publishRedux } = this.props
    const searchParam = selectParam || this.state.selectParam

    let param = {}

    Object.keys(searchParam).forEach((key) => {
      if (searchParam[key]) {
        param[key] = searchParam[key]
      }
    })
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
    if (publishRedux.publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/list',
        param: { ...param, source: 'list' },
      })
      releaseTar.body = list.body
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/list',
        param: { ...param, source: 'list', pageNo: 1, pageSize: 1000 },
      })
      releaseTar.body = list.body.data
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
    return releaseTar
  }
  onAdd = async () => {
    const {
      eventPoint,
      publishRedux: { commEnum, publishType },
      env,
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
    })
    this.MyModalRef.current.show()
  }
  setColumnFilter = (cartList) => {
    let { shoppingColumns } = this.state
    const { publishRedux } = this.props
    if (!cartList.body) {
      return shoppingColumns
    }
    let columns =
      publishRedux.publishType == '1'
        ? shoppingColumns.publishColumns.old
        : shoppingColumns.publishColumns.nse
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
    // if(modalViewType=="add"){
    //     this[type]=e.target.value
    // }else{
    //     this.setState({
    //         desc:e.target.value
    //     })
    // }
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
  onOk = (e) => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, modalViewType } = this.state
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
      errTitle.push(<div>{this.pageTitle}描述小能少于2位</div>)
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

    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }

    // if(selectedBypPass!='5'){
    //     //5：跳过旁路
    //     ConfirmView({
    //         'title':'警告:此接入点正在进行旁路',
    //         'content':<>
    //         <div>发布单：AR0088</div>
    //         <div>操作人：吴好好</div>
    //          <div>接入点：CP0011001</div>
    //          <div className="tdu c0057F6 mt10">查看详情</div>
    //         </>,
    //         'onOk':()=>{this.savePublish()}
    //     })
    // }else{
    //     this.savePublish()
    // }
    this.savePublish()
  }
  checkPlatform() {
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, shoppingCart } = this.state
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

    //C端特有判断
    if (isctrip) {
      if (isSync == false && selectedBypPass != '5' && !haveComputeRule) {
        //异步规则必须跳过旁路(计算规则除外)
        title.push('观察规则，请选择跳过旁路')
      }
      if (isSync == true && selectedBypPass == '5') {
        title.push('正式规则，不可跳过旁路')
      }
      if (haveComputeRule && selectedBypPass == '5') {
        title.push('计算规则，不可跳过旁路')
      }
    }

    if (title.length > 0) {
      WarningView({
        title: '警告:验证提醒',
        content: <div className="mt20 wsbs">{title.join('\n\r')}</div>,
      })
      return false
    }
    return true
  }
  addFileId = async (reportFile, addModel) => {
    if (JSON.stringify(reportFile) === '{}') {
      return true
    }
    try {
      const fileId = await uploadFileWithUrl('configs/rule/release_order/uploadReport', reportFile)
      if (!fileId) {
        return false
      } else {
        addModel.reportFileId = fileId
        addModel.reportFileName = reportFile.name
      }
      return true
    } catch (error) {
      return false
    }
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
    if (time === 0 && reportFile != {} && !!reportFile) {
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
    const releaseTar = await this.getReleaseTarList()
    this.setState({
      selectedBypPass: '3',
      desc: '',
      releaseTar,
      reportFile: {},
      selectedBypDataSource: 'REALTIME_FLOW',
    })
  }
  onRowClick = async (record, event) => {
    const { releaseTarNo, createUserId } = record
    // const { publishRedux } = this.props
    const {
      userInfo: { account },
    } = this.props
    // const {
    //   currentTar: { createUserName },
    // } = this.state
    const isUserName = account === createUserId
    const { className } = event.target
    if (!['lookrow', 'updaterow'].includes(className)) {
      return
    }
    let result = await this.getReleaseTarList({ releaseTarNo })
    if (className == 'lookrow') {
      //   const result = await this.fetchData({
      //     url: 'configs/rule/release-tar/list',
      //     param: { releaseTarNo },
      //   })
      const report = await this.fetchData({
        url: `configs/bypass/report/query/${releaseTarNo}`,
        method: 'GET',
      })
      this.setState(
        {
          currentTar: result.body[0],
          modalViewType: 'edit',
          report: report.body || {},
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
            title: '确定取消审核吗',
            onOk: () => this.onByPass('CANCELED'),
          })
        }
      )
    }
  }
  onRuleDiff = async (record, event) => {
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
    let result = await this.fetchData({ url: `configs/diff/ruleVersionCompare`, param })

    this.setState({
      loading: false,
    })
    if (result.code == '0') {
      let { rightValue, leftValue } = result.body
      leftValue = leftValue || {}
      for (let key in rightValue) {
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

        const showDiffOnly = key == 'scriptBody' ? true : false
        diffList.push(
          <div className="mb20 diffBorder ofa mah500">
            <ReactDiffViewer
              showDiffOnly={showDiffOnly}
              leftTitle={`${diffDesc[key] || key}(线上)`}
              rightTitle={`${diffDesc[key] || key}(旁路)`}
              oldValue={past}
              newValue={current}
            />
          </div>
        )
      }
      // diffList.push(
      // <div className="mb20 diffBorder ofa mah500">
      // <ReactDiffViewer
      //     leftTitle={`(线上)`}
      //     rightTitle={`(旁路)`}
      //     oldValue={scriptBody.leftscriptBody}
      //     newValue={scriptBody.rightscriptBody}
      // />
      // </div>
      // )
      ModalView.show({
        title: '版本差异详情',
        width: '70%',
        isButtonShow: false,
        content: diffList,
      })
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
      const releaseTar = await this.getReleaseTarList()
      this.setState({
        releaseTar,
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
  renderByPassResult() {
    const { currentTar } = this.state
    if (!currentTar.verifyStartTime) {
      //跳过旁路不显示文案
      return
    }
    if (currentTar.status == 'PENDING') {
      return (
        <div className="mb10 fs15">
          <span className="fwb w140 dib">旁路结果：</span>
          <span className="fwb c008243">旁路验证通过</span>
        </div>
      )
    } else if (currentTar.status == 'CANCELED') {
      return (
        <div className="mb10 fs15">
          <span className="fwb w140 dib">旁路结果：</span>
          <span className="fwb cE21225">旁路验证失败</span>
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
      content: isUserName ? (
        '确定要继续操作吗?'
      ) : (
        <>
          <span className="info-waring">当前操作人和{this.pageTitle}创建人不一致,</span>
          确定要继续操作吗?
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
      resultTitle = `已提交${this.pageTitle}申请,进入待审核流程`
    }

    if (result.code == '0' && status == 'VERIFIED') {
      //点了验证通过，更新下页面状态
      //   const tarlist = await this.fetchData({
      //     url: 'configs/rule/release-tar/list',
      //     param: { releaseTarNo },
      //   })
      const currentTar = await this.getReleaseTarList({ releaseTarNo })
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
    const { publishRedux } = this.props
    this.setState({
      loading: true,
    })
    let { currentTar, reportFile } = this.state
    const { releaseTarNo, releaseVerifyRemark, reportFileId = '', reportFileName = '' } = currentTar
    const remark = this['releaseVerifyRemark'] || releaseVerifyRemark
    const puhlishEvent = getReleaseOrderEvent(status)
    let result = {}
    let fileObj = { reportFileId, reportFileName }
    if (reportFile != {} && !!reportFile) {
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
    result = await this.fetchData({
      url: 'configs/rule/release_order/apply',
      param: params,
      loading: true,
    })

    this.setState({
      loading: false,
    })
    return result
  }
  renderRemark() {
    const { currentTar } = this.state
    const { publishRedux } = this.props
    const uploadView = (
      <div className="mt10  df">
        <div className="fwb w140 fs15">
          上线申请报告<span className="cFF0000 ml4 mr4">*</span>：
        </div>
        <UploadFile
          accept=".doc,.docx,.xls,.xlsx,.pdf,.email,.eml,.oft,.msg"
          msgList={[
            '格式：.doc,.docx,.xls,.xlsx,.pdf,.email,.eml,.oft,.msg（最大可上传10M）',
            '报告内容建议包含：策略变更内容，策略调整评估数据，旁路验证总结。 ',
          ]}
          onUpload={this.onUpload.bind(this)}
          defaultFileList={
            currentTar.reportFileId
              ? [
                  {
                    key: currentTar.reportFileId,
                    uid: currentTar.reportFileId,
                    name: currentTar.reportFileName,
                    status: 'done',
                    downloadUrl: `configs/rule/release_order/downloadReport/${currentTar.reportFileId}`,
                  },
                ]
              : []
          }
          showUploadButton={currentTar.releaseVerifyRemark ? false : true} //currentTar.releaseVerifyRemark有值说明已经提交上线申请了，就不能再上传报告
          showRemoveIcon={currentTar.releaseVerifyRemark ? false : true}
        />
      </div>
    )
    return (
      <>
        <div className="mt10  df">
          <div className="fwb fs15 w140">旁路验证小结：</div>
          <TextArea
            style={{ height: 50, width: '90%' }}
            value={currentTar.releaseVerifyRemark}
            readOnly={true}
          />
        </div>
        {uploadView}
      </>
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
      content: isUserName ? (
        '确定要继续操作吗?'
      ) : (
        <>
          <span className="info-waring">当前操作人和{this.pageTitle}创建人不一致,</span>
          确定要继续操作吗?
        </>
      ),
      onOk: async () => await this.onPublishOk(optStatus),
    })
  }
  onPublishOk = async (optStatus) => {
    const { currentTar } = this.state
    const { publishRedux } = this.props
    let result = {}
    if (publishRedux.publishType == '1') {
      //老的发布单独封了个接口
      this.setState({
        loading: true,
      })
      result = await this.fetchData({
        url: `configs/rule/release-tar/publish/${currentTar.releaseTarNo}`,
        method: 'GET',
      })
      this.setState({
        loading: false,
      })
    } else {
      //NSE中都在APPLY接口中更新状态
      result = await this.updateApply(optStatus)
    }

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
    if (report.releaseTarNo) {
      return (
        <a href={`/publish/report?releaseOrderNo=${currentTar.releaseTarNo}`} target="blank">
          <span className="fwb">查看报告</span>
        </a>
      )
    }
    return '报告生成中'
  }
  onUpload = (file, fileList) => {
    this.setState({ reportFile: file })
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
      isAnyRule,
      qconfigData = {},
      selectedBypDataSource,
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
          isButtonShow={isCanOption(this.props.userInfo.roles, ['release_order_online:apply'])}
          okText={'申请上线'}
          cancelText={'终止发布'}
          onOk={() => this.onPublish('READY_TO_PUBLISH')}
          onClose={() => this.onReject()}>
          <ProTableView
            columns={
              publishRedux.publishType == '0'
                ? publishColummns.detailForNSE
                : publishColummns.detail
            }
            toolBarRender={false}
            dataSource={this.getPublishDetail()}
            onRowClick={this.onRuleDiff}
          />
          <div className="mt20"></div>
          {isReportView &&
            currentTar.verifyStartTime &&
            currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
              <div className="df mb10 aic mt20">
                <span className="fwb fs15 w140 dib">验证报告：</span>
                {this.renderReport()}
              </div>
            )}
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">数据来源：</span>
            {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'}
          </div>
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">{this.pageTitle}名称：</span>
            {currentTar.releaseTarName}
          </div>
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">{this.pageTitle}描述：</span>
            {currentTar.releaseDesc}
          </div>
          <div className="fwb  mb10 fs15">
            <span className="w140 dib">{this.pageTitle}状态：</span>
            <span className="cFF0000">{this.renderTitle()}</span>
          </div>
          <div className="mb10">
            <span className="fwb fs15 w140 dib">旁路时间：</span>
            {currentTar.verifyStartTime ? (
              <span className="fwb">
                {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
              </span>
            ) : (
              <span className="fwb c00860D">跳过旁路</span>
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
          isButtonShow={isCanOption(this.props.userInfo.roles, ['release_order_publish:apply'])}
          ref={this.MyModalRef}
          okText={'发布'}
          cancelText={'终止发布'}
          onOk={() => this.onPublish('PUBLISH')}
          onClose={() => this.onReject()}>
          <ProTableView
            columns={
              publishRedux.publishType == '0'
                ? publishColummns.detailForNSE
                : publishColummns.detail
            }
            toolBarRender={false}
            dataSource={this.getPublishDetail()}
            onRowClick={this.onRuleDiff}
          />
          <div className="mt20"></div>
          {isReportView &&
            currentTar.verifyStartTime &&
            currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
              <div className="df mb10 aic mt20">
                <span className="fwb fs15 w140 dib">验证报告：</span>
                {this.renderReport()}
              </div>
            )}
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">数据来源：</span>
            {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'}
          </div>
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">{this.pageTitle}名称：</span>
            {currentTar.releaseTarName}
          </div>
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">{this.pageTitle}描述：</span>
            {currentTar.releaseDesc}
          </div>
          <div className="fwb  mb10 fs15">
            <span className="w140 dib">{this.pageTitle}状态：</span>
            <span className="cFF0000">{this.renderTitle()}</span>
          </div>
          <div className="mb10">
            <span className="fwb fs15 w140 dib">旁路时间：</span>
            {currentTar.verifyStartTime ? (
              <span className="fwb">
                {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
              </span>
            ) : (
              <span className="fwb c00860D">跳过旁路</span>
            )}
          </div>
          {this.renderByPassResult()}
          {this.renderRemark()}
          {currentTar.auditRecords.length > 0 && (
            <div className="mt10 df">
              <span className="fwb fs15 w140 dib">审核日志：</span>
              <span className="w50b">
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
                />
              </span>
            </div>
          )}
        </ModalView>
      )
    } else {
      //发布历史菜单进入
      childElem = (
        <ModalView
          title={`${this.pageTitle}详情`}
          width={'60%'}
          ref={this.MyModalRef}
          isButtonShow={false}>
          <ProTableView
            columns={
              publishRedux.publishType == '0'
                ? publishColummns.detailForNSE
                : publishColummns.detail
            }
            toolBarRender={false}
            dataSource={this.getPublishDetail()}
            onRowClick={this.onRuleDiff}
          />
          <div className="mt20"></div>
          {isReportView &&
            currentTar.verifyStartTime &&
            currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
              <div className="df mb10 aic mt20">
                <span className="fwb fs15 w140 dib">验证报告：</span>
                {this.renderReport()}
              </div>
            )}
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">数据来源：</span>
            {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'}
          </div>
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">{this.pageTitle}名称：</span>
            {currentTar.releaseTarName}
          </div>
          <div className="df mb10 aic">
            <span className="fwb fs15 w140 dib">{this.pageTitle}描述：</span>
            {currentTar.releaseDesc}
          </div>
          <div className="fwb  mb10 fs15">
            <span className="w140 dib">{this.pageTitle}状态：</span>
            <span className="cFF0000">{this.renderTitle()}</span>
          </div>
          <div className="mb10">
            <span className="fwb fs15 w140 dib">旁路时间：</span>
            {currentTar.verifyStartTime ? (
              <span className="fwb">
                {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
              </span>
            ) : (
              <span className="fwb c00860D">跳过旁路</span>
            )}
          </div>
          {this.renderByPassResult()}
          {this.renderRemark()}
          {currentTar.auditRecords.length > 0 && (
            <div className="mt10 df">
              <span className="fwb fs15 w140 dib">审核日志：</span>
              <span className="w50b">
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
                />
              </span>
            </div>
          )}
        </ModalView>
      )
    }

    // switch (modalViewType) {
    //   case 'add':

    //     break
    //   case 'edit':
    //     //审核过了才能继续下一步操作
    //     isButtonShow = currentTar.status == 'PASSED' && isAnyRule
    //     isReportView = isCanOption(this.props.userInfo.roles, qconfigData.list?.reportViewRule)
    //     childElem = (
    //       <ModalView
    //         title={`${this.pageTitle}详情`}
    //         width={'60%'}
    //         isButtonShow={isButtonShow}
    //         ref={this.MyModalRef}
    //         okText={'发布'}
    //         cancelText={'终止发布'}
    //         onOk={() => this.onPublish()}
    //         onClose={() => this.onReject()}>
    //         <ProTableView
    //           columns={
    //             publishRedux.publishType == '0'
    //               ? publishColummns.detailForNSE
    //               : publishColummns.detail
    //           }
    //           toolBarRender={false}
    //           dataSource={this.getPublishDetail()}
    //           onRowClick={this.onRuleDiff}
    //         />
    //         <div className="mt20"></div>
    //         {isReportView &&
    //           currentTar.verifyStartTime &&
    //           currentTar.dataSource != 'AUTONOMOUS_PUSH' && (
    //             <div className="df mb10 aic mt20">
    //               <span className="fwb fs15 w140 dib">验证报告：</span>
    //               {this.renderReport()}
    //             </div>
    //           )}
    //         <div className="df mb10 aic">
    //           <span className="fwb fs15 w140 dib">数据来源：</span>
    //           {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'}
    //         </div>
    //         <div className="df mb10 aic">
    //           <span className="fwb fs15 w140 dib">{this.pageTitle}名称：</span>
    //           {currentTar.releaseTarName}
    //         </div>
    //         <div className="df mb10 aic">
    //           <span className="fwb fs15 w140 dib">{this.pageTitle}描述：</span>
    //           {currentTar.releaseDesc}
    //         </div>
    //         <div className="fwb  mb10 fs15">
    //           <span className="w140 dib">{this.pageTitle}状态：</span>
    //           <span className="cFF0000">{this.renderTitle()}</span>
    //         </div>
    //         <div className="mb10">
    //           <span className="fwb fs15 w140 dib">旁路时间：</span>
    //           {currentTar.verifyStartTime ? (
    //             <span className="fwb">
    //               {currentTar.verifyStartTime}&nbsp;&nbsp;至&nbsp;&nbsp;{currentTar.verifyEndTime}
    //             </span>
    //           ) : (
    //             <span className="fwb c00860D">跳过旁路</span>
    //           )}
    //         </div>
    //         {this.renderByPassResult()}
    //         {this.renderRemark()}
    //       </ModalView>
    //     )

    //     break
    // }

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
  search = async () => {
    const releaseTar = await this.getReleaseTarList()
    this.setState({
      releaseTar,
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
      isAnyRule,
      newRuleGroup,
      columnsStateMap,
      selectParam: { epNo, platform, releaseTarName, releaseTarNo, team, status, onlyCareMine },
      statusForSearch,
    } = this.state
    const { eventPoint, publishRedux } = this.props
    return (
      <>
        <div className="p24 bgcfff search">
          <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">接入点</label>
              <div className="w80b pl10 pr10">
                <SelectView
                  value={epNo}
                  option={eventPoint.list}
                  onChange={(val) => this.onEnumChange(val, 'epNo')}
                />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">所属团队 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  value={team}
                  option={newRuleGroup}
                  onChange={(val) => this.onEnumChange(val, 'team')}
                />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w22b tar">{this.pageTitle}名称 </label>
              <div className="w78b pl10 pr10">
                <Input
                  value={releaseTarName}
                  onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarName')}
                />
              </div>
            </div>
          </div>
          <div className="df mt20">
            {this.pageFlag == 'releaseHis' && (
              <div className="df aic searchItem w30b">
                <label className="w22b tar">{this.pageTitle}状态 </label>
                <div className="w78b pl10 pr10">
                  <SelectView
                    value={status}
                    mode={'multiple'}
                    option={statusForSearch || []}
                    onChange={(val) => this.onEnumChange(val, 'status')}
                  />
                </div>
              </div>
            )}

            <div className="df aic searchItem w30b">
              <label className="w22b tar">{this.pageTitle}编号 </label>
              <div className="w78b pl10 pr10">
                <Input
                  value={releaseTarNo}
                  onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarNo')}
                />
              </div>
            </div>
          </div>
          <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">查看范围</label>
              <div className="w80b pl10 pr10">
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
          <div className="mt30 tac borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search.bind(this)}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30">
          <ProTableView
            columns={publishColummns?.list}
            dataSource={releaseTar.body || []}
            onRowClick={this.onRowClick}
            columnsState={{
              value: columnsStateMap,
              onChange: this.setColumnShow,
            }}
          />
        </div>
      </>
    )
  }

  render() {
    const { publishRedux } = this.props
    const { loading } = this.state
    return (
      <div>
        <Spin spinning={loading}>
          {/* <span className="c697882 fs22 mb20">发布单</span> */}
          {Object.keys(publishRedux).length == 0 ? <></> : this.renderDOM()}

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
export default connect(mapStateToProps)(List)
