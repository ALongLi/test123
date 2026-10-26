import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import {
  getEnv,
  platformEnum,
  platform as siteType,
  uniqueArr,
  urlTypeEnum,
  isTeant,
} from '@/utils'
import ReactDiffViewer from 'react-diff-viewer-esm'

import { Button, Input, Radio, Select, Table } from 'antd'
const { TextArea } = Input
import {
  ConfirmView,
  WarningView,
  ProTableView,
  PageQueryProTableView,
  ModalView,
  InfoView,
  SelectView,
  SelectBox,
  UploadBatch,
} from '@/components/antdView'

import { SearchOutlined } from '@ant-design/icons'
import {
  byPassConfig,
  byPassConfigManual,
  byPassConfigMap,
  dataSourceSelectArr,
  publishTypeOpt,
  dataOfflineType,
} from '@/config/bypass'
import { getPublishUrl } from '@/utils/publish'
import { extractFeishuUrl, parseFeishuLink, FEISHU_LINK_ERROR_TEXT } from '@/utils/feishuLink'
import { filterRuleGroup } from '@/model/common'
import { detail, shoppingCartColumns } from '@/model/shoppingCart/table'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import { setPublishEnum } from '@/store/stateSlice/publish'
// import { setPublishType } from '@/redux/actions'
// import { requestNSE } from '@/config/request'
import { uploadFileWithUrl, batchUploadFile } from '@/utils/file'
import { canSkipBypass } from '@/services/publish/enum'
import AuthWrapper from '@/components/AuthWrapper'
// import './index.ctc.css'
import { async } from '@antv/x6/lib/registry/marker/async'
import { getTenants } from '@/services/common'
import * as clogging from '@/utils/clogging'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import DiffCompare from '../list/components/DiffCompare'
import DiffViewer from '../list/components/DiffViewer'
let qconfigData = {}
@MyHocPage
class Index extends MyBasePage {
  static title = '待验证清单|风控决策引擎'
  pageName = 'toPublish'
  pageId = '1111'
  pageTitle = '发布单'
  selectParam = {
    epNo: '',
    platform: '',
    ruleCartType: '',
    ruleNo: '',
    team: '',
    onlyCareMine: 'true',
  }
  releaseTarName = ''
  releaseDesc = ''
  releaseVerifyRemark = ''
  MyModalRef = React.createRef()
  ProTableRef = React.createRef()
  isCanFetch = true //防抖功能用
  state = {
    reportFile: {},
    reportMode: 'file',
    reportLink: '',
    tenantList: [],
    selectedBypPass: '3',
    canSkipCurrentBypass: true,
    newRuleGroup: [],
    selectedBypDataSource: 'REALTIME_FLOW',
    columnsStateMap: {
      teamdesc: {
        show: false,
      },
    },
    offlineBypass: '0',
    cartQuery: {},
    isNoopFlow: false,
    current: 1,
    pageSize: 20,
    totalCount: 0,
    lastParam: {}, //保存上一次查询参数
  }
  env = getEnv()
  constructor(props) {
    super(props)
  }
  initData() {
    let qconfigPublish = this.getQConfig('publish', 'topublish')
    let qconfigCommon = this.getQConfig('common')
    return {
      publish: qconfigPublish,
      common: qconfigCommon,
    }
  }
  async getCommEnum() {
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      //const enumdata = await getCommonData(publishRedux.publishType)
      await dispatch(setPublishEnum(publishRedux.publishType))
    }
  }
  componentDidMount = async () => {
    console.log('this.props---', this.props)
    await this.getCommEnum()
    qconfigData = this.initData()

    let { newRuleGroup } = this.state
    let { shoppingCart, totalCount } = await this.cartQuery()
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
    } catch (e) {
      clogging.custom({
        type: 'error',
        title: 'publish.toPublish页面componentDidMount方法出错',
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
    this.setState({
      cartQuery: shoppingCart,
      qconfigData,
      newRuleGroup,
      totalCount,
    })
  }
  cartQuery = async (selectParam, cur = 1, pageSize = 20) => {
    const { ruleRootUrl, urlForLink } = qconfigData.common
    console.log('发布单props', this.props)
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType, commEnum },
    } = this.props
    const searchParam = selectParam || this.selectParam
    let param = {}
    for (let key in searchParam) {
      if (searchParam[key]) {
        param[key] = searchParam[key]
      }
    }

    //查询结果
    let shoppingCart = {}
    let totalCount = 0
    if (publishType == '1') {
      // 不分页查询
      const cart = await this.fetchData({
        url: 'configs/rule/shopping-cart/query',
        param: { ...param, pageNo: 1, pageSize: 1000, epNos: param?.epNos ? [param.epNos] : [] },
        urlType: urlTypeEnum.OLD,
      })
      shoppingCart.body = cart.body
    } else {
      //分页查询
      //防止以下情况：点击搜索，切换搜索条件但不点击查询，点击页码时把搜索条件带入
      this.setState({ lastParam: { ...param } })
      const cart = await this.fetchData({
        url: 'configs/rule/shopping-cart/query',
        param: { ...param, pageNo: cur, pageSize, epNos: param?.epNos ? [param.epNos] : [] },
      })
      shoppingCart.body = cart.body.data
      totalCount = cart.body.totalCount
    }
    if (shoppingCart?.body) {
      shoppingCart.body.map((item, index) => {
        item.key = item.id //表格渲染时每行数据都要有个key
        const ruleCartType = item['ruleCartType']
        let epNosDesc = []
        item.epNos?.forEach((epno, index) => {
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          epNosDesc.push(epnodesc)
        })
        item['epNosDesc'] = epNosDesc
        item['ruleCartTypeDesc'] = `${commEnum.MapObj.cartTypeMap[ruleCartType]}`
        item['importType'] = item.type

        const isLink = urlForLink.includes(ruleCartType)
        // 待验证清单linkUrl拼接规则
        item['linkUrl'] = getPublishUrl(ruleRootUrl, item, isLink)
        item['teamdesc'] = `${item.team ? commEnum.MapObj.ruleGroupMap[item.team] : ''}`
      })
    }
    return { shoppingCart, totalCount }
  }

  search = async (param = this.selectParam, newCur = 1, newPageSize = 10) => {
    const {
      publishRedux: { publishType },
    } = this.props
    if (publishType == '1') {
      const { shoppingCart: cartQuery } = await this.cartQuery()
      this.setState({
        cartQuery,
        searchType: 'search',
      })
    } else {
      const { shoppingCart, totalCount } = await this.cartQuery(param, newCur, newPageSize)
      this.setState({
        cartQuery: shoppingCart,
        searchType: 'search',
        totalCount,
      })
    }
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

  addFileId = async (reportFile, addModel) => {
    const {
      publishRedux: { publishType },
    } = this.props
    let fileId
    let reportList = []
    if (publishType == '0') {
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
        type: 'FILE',
      }))
      addModel.reportFiles = reportList
      // addModel.reportFileId = fileId
      // addModel.reportFileName = reportFile.name
    }
    return true
  }
  onOk = async () => {
    const {
      publishRedux: { publishType },
    } = this.props
    const { selectedRowKeys } = this.ProTableRef.current.state
    const {
      selectedBypPass,
      selectedBypDataSource,
      reportFile,
      reportMode,
      reportLink,
      offlineBypass,
      selectedTenantIds,
    } = this.state
    const { releaseTarName, releaseDesc, releaseVerifyRemark } = this
    let errTitle = []
    if (this.checkPlatform() == false) {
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
    if (selectedBypPass == '5' && isCanOption(this.props.roles, ['B00000078', 'FP31954'])) {
      // 上线申请报告必填：本地文件或飞书链接二选一
      // reportFile 初始是 {}，上传后才是数组，两种形态都要判空
      const hasReportFile = Array.isArray(reportFile)
        ? reportFile.length > 0
        : Object.keys(reportFile || {}).length > 0
      if (reportMode === 'link') {
        if (!reportLink.trim()) {
          errTitle.push(<div>{FEISHU_LINK_ERROR_TEXT.EMPTY}</div>)
        } else {
          const parsedLink = parseFeishuLink(reportLink)
          if (!parsedLink.valid) {
            errTitle.push(<div>{FEISHU_LINK_ERROR_TEXT[parsedLink.errorType]}</div>)
          }
        }
      } else if (!hasReportFile) {
        errTitle.push(<div>上线申请报告为必填项，请先上传报告文件。</div>)
      }
    }
    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    let time = byPassConfigMap[selectedBypPass]
    let addModel = {
      releaseTarName,
      releaseDesc,
      releaseVerifyRemark,
      ids: selectedRowKeys,
      dataSource: selectedBypDataSource,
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
      addModel['time'] = time //离线验证可选,刘鑫需求
      addModel['offlineBypass'] = true
    }
    if (reportMode === 'link') {
      // FEISHU_DOC 类型只有链接，fileId / fileName 不传
      addModel.reportFiles = [
        {
          type: 'FEISHU_DOC',
          url: reportLink.trim(),
        },
      ]
    } else if (Object.keys(reportFile).length > 0) {
      let success = await this.addFileId(reportFile, addModel)
      if (!success) {
        InfoView('文件上传失败，请重试', 'error')
        return
      }
    }

    const handleFetchAndShowWarning = async (publishType, addModel) => {
      if (!this.isCanFetch) {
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
            this.MyModalRef.current.hide()
            this.destroy()
          }
        },
      })
    }
    if (selectedBypPass === '5') {
      ConfirmView({
        title: '操作提示',
        content: '确认后，发布单将流转至待审核状态',
        onOk: async () => {
          await handleFetchAndShowWarning(publishType, addModel)
        },
      })
    } else {
      await handleFetchAndShowWarning(publishType, addModel)
    }
  }
  onDataSourceChange = (val) => {
    this.setState({
      selectedBypDataSource: val,
      selectedBypPass: val == 'AUTONOMOUS_PUSH' ? '7' : '3', //手动推送时默认是7(120分钟),其它是3(60分钟)
    })
    //数据来源切换时清空下旁路验证小结
    this['releaseVerifyRemark'] = ''
  }
  onTenantChange = (val) => {
    this.setState({
      selectedTenantIds: val,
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
  getDefaultBypassPass = async (shoppingCartIds = [], publishType) => {
    if (publishType == '1') {
      return {
        canSkipCurrentBypass: true,
        selectedBypPass: '3',
      }
    }
    try {
      const { body } = await canSkipBypass(shoppingCartIds)
      return {
        canSkipCurrentBypass: body === true,
        selectedBypPass: body === true ? '5' : '3',
      }
    } catch (e) {
      clogging.custom({
        type: 'error',
        title: 'publish.toPublish页面canSkipBypass方法出错',
        message: e.message,
      })
      return {
        canSkipCurrentBypass: true,
        selectedBypPass: '3',
      }
    }
  }
  destroy = async () => {
    this.releaseTarName = this.releaseDesc = this.releaseVerifyRemark = ''
    const {
      publishRedux: { publishType },
    } = this.props
    if (publishType == '1') {
      const { shoppingCart: cartQuery } = await this.cartQuery()
      this.setState({
        offlineType: '0',
        selectedBypPass: '3',
        canSkipCurrentBypass: true,
        cartQuery,
        selectedBypDataSource: 'REALTIME_FLOW',
        reportFile: {},
      })
    } else {
      const { shoppingCart, totalCount } = await this.cartQuery(
        this.selectParam,
        1,
        this.state.pageSize
      )
      this.setState({
        offlineType: '0',
        selectedBypPass: '3',
        canSkipCurrentBypass: true,
        cartQuery: shoppingCart,
        selectedBypDataSource: 'REALTIME_FLOW',
        reportFile: {},
        totalCount,
        current: 1, //关闭后重新请求，页码更新
      })
    }
    this.ProTableRef.current.destroy()
  }
  // 批量删除
  onDel = async () => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    if (selectedRowKeys.length < 1) {
      WarningView({
        title: '请先选择要删除的规则编号',
        content: (
          <div className="mt20">
            <div>选择规则编号后才能删除</div>
          </div>
        ),
      })
      return
    }
    ConfirmView({
      title: '删除',
      content: (
        <>
          <div>确认要删除吗?</div>
        </>
      ),
      onOk: () => {
        this.delShoppingCart(selectedRowKeys)
      },
    })
  }
  // 单个删除
  sigleDel = async (ids) => {
    ConfirmView({
      title: '删除',
      content: (
        <>
          <div>确认要删除吗?</div>
        </>
      ),
      onOk: () => {
        this.delShoppingCart(ids)
      },
    })
  }
  delShoppingCart = async (rowKeys) => {
    const {
      publishRedux: { publishType },
    } = this.props
    let result = {}
    if (publishType == '0') {
      result = await this.fetchData({
        url: `configs/rule/shopping-cart/delete`,
        param: { ids: rowKeys },
      })
    } else {
      result = await this.fetchData({
        url: `configs/rule/shopping-cart/delete`,
        param: { ids: rowKeys },
        urlType: urlTypeEnum.OLD,
      })
    }

    WarningView({
      title: '删除',
      content: (
        <div className="mt20">
          <div>{result?.code === '0' ? '删除成功' : '删除失败'}</div>
        </div>
      ),
    })
    if (result.code == '0') {
      this.destroy()
    }
  }

  onRowClick = async (record, event) => {
    if (event.target.className == 'delrow') {
      this.sigleDel([record.id])
    }
    if (event.target.className == 'diff') {
      const { common } = this.state.qconfigData
      const { publishRedux } = this.props
      const diffDesc = common.diffDesc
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
      this.setState({
        loading: false,
      })
      let diffList = []

      const { code, message, body } = result
      const { leftGraphVersion, rightGraphJson } = body || {}
      if (result.code == '0') {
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
            // break
          } else {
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
      // this.sigleDel([record.id])

      return false
    }
  }
  onEnumChange = (value, type) => {
    console.log('value--', value, type)
    this.selectParam[type] = value
  }
  onPublishTypChange = async (value) => {
    const { dispatch } = this.props
    await dispatch(setPublishEnum(value))
    const {
      publishRedux: { publishType },
    } = this.props
    if (publishType == '1') {
      let { shoppingCart: cartQuery } = await this.cartQuery()
      this.setState({
        cartQuery,
      })
    } else {
      let { shoppingCart, totalCount } = await this.cartQuery(
        this.selectParam,
        1,
        this.state.pageSize
      )
      this.setState({
        cartQuery: shoppingCart,
        totalCount,
        current: 1,
      })
    }
  }
  // 获取选中项目的完整数据
  getSelectedItemsData = async (selectedRowKeys) => {
    const {
      publishRedux: { publishType },
    } = this.props

    if (publishType == '1') {
      // 老引擎cartQuery 包含全部数据，直接从中查找
      const { cartQuery } = this.state
      return selectedRowKeys
        .map((id) => cartQuery.body.find((item) => item.id === id))
        .filter(Boolean)
    } else {
      // 新引擎：需要重新请求全部数据来获取选中项目的完整信息
      const { ruleRootUrl, urlForLink } = qconfigData.common
      const {
        eventPoint,
        publishRedux: { commEnum },
      } = this.props

      // 请求全部数据
      const cart = await this.fetchData({
        url: 'configs/rule/shopping-cart/query',
        param: {
          ...this.state.lastParam,
          pageNo: 1,
          pageSize: 1000,
          epNos: this.state.lastParam?.epNos ? [this.state.lastParam.epNos] : [],
        },
      })

      // 处理数据格式
      let allItems = cart.body.data || []
      allItems = allItems.map((item) => {
        item.key = item.id
        const ruleCartType = item['ruleCartType']
        let epNosDesc = []
        item.epNos?.forEach((epno) => {
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          epNosDesc.push(epnodesc)
        })
        item['epNosDesc'] = epNosDesc
        item['ruleCartTypeDesc'] = `${commEnum.MapObj.cartTypeMap[ruleCartType]}`
        item['importType'] = item.type

        const isLink = urlForLink.includes(ruleCartType)
        item['linkUrl'] = getPublishUrl(ruleRootUrl, item, isLink)
        item['teamdesc'] = `${item.team ? commEnum.MapObj.ruleGroupMap[item.team] : ''}`
        return item
      })

      // 返回选中的项目
      return selectedRowKeys.map((id) => allItems.find((item) => item.id === id)).filter(Boolean)
    }
  }

  onCreate = async () => {
    const {
      publishRedux: { publishType },
    } = this.props
    const { selectedRowKeys } = this.ProTableRef.current.state
    let isctrip = false,
      isqunar = false,
      teamList = [],
      ruleCartTypeList = []

    if (selectedRowKeys.length < 1) {
      WarningView({
        title: '请先选择规则编号',
        content: (
          <div className="mt20">
            <div>选择规则编号后才能创建旁路验证任务</div>
          </div>
        ),
      })
      return
    }

    // 获取选中项目的完整数据
    const newCartList = await this.getSelectedItemsData(selectedRowKeys)

    // 检查是否所有选中的项目都找到了
    if (newCartList.length !== selectedRowKeys.length) {
      WarningView({
        title: '数据获取失败',
        content: (
          <div className="mt20">
            <div>部分选中项目数据获取失败，请重新选择</div>
          </div>
        ),
      })
      return
    }

    // 处理选中的项目数据
    newCartList.forEach((item) => {
      if (item.platform && item.platform.toUpperCase() == 'CTRIP') {
        isctrip = true
      }
      if (item.platform && item.platform.toUpperCase() == 'QUNAR') {
        isqunar = true
      }
      if (item.riskDomain) {
        teamList.push(item.riskDomain)
      }
      ruleCartTypeList.push(item.ruleCartType)
    })

    if (!this.isSamePlatForm(newCartList)) {
      WarningView({
        title: '警告:验证提醒',
        content: <div className="mt20">一个旁路验证任务只允许验证一个平台的策略，不允许跨平台</div>,
      })
      return
    }
    if (uniqueArr(teamList).length > 1) {
      WarningView({
        title: '警告:验证提醒',
        content: (
          <div className="mt20">一个旁路验证任务只允许验证同一风险域的规则，不允许跨风险域</div>
        ),
      })
      return
    }
    const sceneList = ruleCartTypeList.filter((item) => {
      return item == 'SCENE_CONTRACT'
    })
    if (uniqueArr(ruleCartTypeList).length > 1 && sceneList.length > 0) {
      WarningView({
        title: '警告:验证提醒',
        content: <div className="mt20">因发布依赖限制，场景只能单独发布，请检查配置</div>,
      })
      return
    }
    // 2023-4-18 契约属性异步补齐、业务契约配置在创建发布单时,数据来源默认选：无需流量，仅更新配置（新增枚举），旁路配置默认选
    //2024-02-19 1.8.2新增切流规则 默认跳过旁路
    // 2024-11-08 1.11.2 counter发布跳过旁路验证
    // 2024-11-26 宽表发布跳过旁路验证
    // 2025-10-30 异步后置路由发布跳过旁路验证
    let isNoopFlow =
      newCartList?.every((item) => {
        return [
          'RISK_CONTRACT',
          'CONTRACT_ATTRIBUTES',
          'DECISION_CUT_FLOW',
          'FEATURE_MAKEUP',
          'TRIP_FULL_LINK',
        ].includes(item?.ruleCartType)
      }) ||
      newCartList?.every((item) => {
        return ['COUNTER_FLOW_DATA', 'WIDE_TABLE', 'COMPLETION_RULE'].includes(item?.ruleCartType)
      }) ||
      (newCartList?.length > 0 &&
        newCartList?.every((item) => item?.ruleCartType === 'POST_ROUTE' && item?.isSync === false))
    const shoppingCartIds = newCartList?.map((item) => item?.id).filter(Boolean) || []
    const { selectedBypPass, canSkipCurrentBypass } = await this.getDefaultBypassPass(shoppingCartIds, publishType)

    this.setState({
      shoppingCart: newCartList,
      isNoopFlow,
      selectedBypDataSource: isNoopFlow ? 'NOOP_FLOW' : 'REALTIME_FLOW',
      selectedBypPass,
      canSkipCurrentBypass,
    })
    this.MyModalRef.current.show()
  }
  isSamePlatForm = (cartList) => {
    if (!cartList || cartList.length == 0) {
      return false
    }
    let platform
    for (let i = 0; i < cartList.length; i++) {
      if (cartList[i].platform && platform && cartList[i].platform != platform) {
        return false
      }
      if (!platform && cartList[i].platform) {
        platform = cartList[i].platform
      }
    }

    return true
  }
  checkPlatform() {
    console.log('thisstate---', this.state)
    const { selectedBypPass, shoppingCart, isNoopFlow } = this.state
    const {
      publishRedux: { publishType },
    } = this.props
    console.log('🚀 ~ Index ~ checkPlatform ~ shoppingCart:', shoppingCart)
    let isctrip = false,
      isqunar = false,
      isSync = false,
      teamList = []
    let title = []
    let haveComputeRule = false

    shoppingCart.forEach((item, index) => {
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
    })

    //通用条件判断
    if (isctrip && isqunar) {
      title.push(`一个${this.pageTitle}只允许发布一个平台的策略，不允许跨平台`)
    } else if (isctrip == false && isqunar && selectedBypPass != '5') {
      title.push('只有Q端策略,请选择跳过旁路')
    } else if (uniqueArr(teamList).length > 1) {
      title.push(`一个${this.pageTitle}只允许发布同一团队的规则，不允许跨团队`)
    }

    if (isctrip == false && isqunar && selectedBypPass != '5') {
      title.push('只有Q端策略，请选择跳过旁路')
    }
    //C端特有判断（决策引擎保留，NSE 使用 canSkipBypass 接口校验不需要）
    if (publishType == '1' && isctrip) {
      if (isSync == false && selectedBypPass != '5' && !haveComputeRule) {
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
  onDescChange = (e, type) => {
    this[type] = e.target.value
  }
  onBypassChange = (val) => {
    this.setState({
      selectedBypPass: val,
    })
    //旁路配置切换时清空下旁路验证小结
    this['releaseVerifyRemark'] = this['desc'] = ''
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
  onFileChange({ file, fileList }) {
    if (fileList && fileList[0]) {
      this.setState({ reportFile: file })
    } else {
      this.setState({ reportFile: {} })
    }
  }
  setColumnsStateMap = (val) => {
    this.setState({
      columnsStateMap: val,
    })
  }
  renderPublishParam = () => {
    const {
      offlineBypass,
      selectedBypDataSource,
      isNoopFlow,
      selectedBypPass,
      canSkipCurrentBypass,
      selectedTenantIds,
      tenantList,
    } = this.state
    const byPassConfigOption = canSkipCurrentBypass
      ? byPassConfig
      : byPassConfig.map((item) => ({
          ...item,
          disabled: item.value === '5',
        }))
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
              option={byPassConfigOption}
              style={{ width: 200 }}
              // defaultValue={selectedBypPass}
              value={selectedBypPass}
              //disabled={isNoopFlow}
              onChange={(val) => this.onBypassChange(val)}
            />
            {!isNoopFlow && <span className="ml10 c-#FF0000">设置时间后会接入生产流量</span>}
          </div>
        )}
        {selectedBypDataSource === 'AUTONOMOUS_PUSH' && (
          <div className="flex mb10 items-center mt20">
            <div className="font-bold w120 font-size-15">旁路配置：</div>
            <SelectView
              style={{ width: 200 }}
              value={selectedBypPass}
              option={byPassConfigManual}
              onChange={(val) => this.onBypassChange(val)}
            />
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
                    <div
                      className="flex items-center mb8"
                      style={{ gap: 8, fontWeight: 400 }}>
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
                    {this.state.reportMode === 'file' ? (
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
                    ) : (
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
  renderModalView = () => {
    const {
      selectedBypPass,
      shoppingCart = [],
      selectedBypDataSource,
      isNoopFlow,
      offlineBypass,
    } = this.state
    console.log('🚀 ~ Index ~ shoppingCart:', shoppingCart)
    const {
      publishRedux: { publishType },
    } = this.props
    console.log('创建旁路验证任务props-', this.props)
    return (
      <ModalView
        title={'创建旁路验证任务'}
        width={'60%'}
        ref={this.MyModalRef}
        onOk={this.onOk}
        onCancel={this.destroy}>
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
        {/* 产品说离线验证去掉 */}
        {/* {publishType == '0' && isCanOption(this.props.roles, ['B00000076']) && (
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
        )} */}
        {this.renderPublishParam()}
      </ModalView>
    )
  }
  renderNSEDom = () => {
    const { cartQuery, newRuleGroup, current, pageSize, totalCount } = this.state
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType, commEnum = {} },
    } = this.props
    console.log('thisprops2Nse', this.props)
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
          {publishType == '0' && (
            <>
              <div className="flex mt30">
                {!isTeant && (
                  <div className="flex items-center searchItem w30%">
                    <label className="w20% text-right">接入点</label>
                    <div className="w80% pl10 pr10">
                      <SelectView
                        option={eventPointRead?.readList}
                        onChange={(val) => this.onEnumChange(val, 'epNos')}
                      />
                    </div>
                  </div>
                )}
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">规则类型 </label>
                  <div className="w80% pl10 pr10">
                    <SelectView
                      option={commEnum?.cartType || []}
                      onChange={(val) => this.onEnumChange(val, 'ruleCartType')}
                    />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">名称 </label>
                  <div className="w80% pl10 pr10">
                    <Input onChange={(e) => this.onEnumChange(e.target.value, 'ruleNo')} />
                  </div>
                </div>
              </div>
              <div className="flex mt30">
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">查看范围</label>
                  <div className="w80% pl10 pr10">
                    <Radio.Group
                      onChange={(e) => this.onEnumChange(e.target.value, 'onlyCareMine')}
                      defaultValue={this?.selectParam?.onlyCareMine}>
                      <Radio value={'true'}>仅看自己</Radio>
                      <Radio value={'false'}>全部</Radio>
                    </Radio.Group>
                  </div>
                </div>
              </div>
              <div className="mt30 text-center borderTSearch">
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={() => this.handleSearch()}>
                  搜索
                </Button>
              </div>
            </>
          )}

          {publishType == '1' && (
            <>
              <div className="flex mt30">
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">接入点</label>
                  <div className="w80% pl10 pr10">
                    <SelectView
                      option={eventPointRead?.readList}
                      onChange={(val) => this.onEnumChange(val, 'epNos')}
                    />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">所属平台 </label>
                  <div className="w80% pl10 pr10">
                    <SelectView
                      option={commEnum.platForm || []}
                      onChange={(val) => this.onEnumChange(val, 'platform')}
                    />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">规则类型 </label>
                  <div className="w80% pl10 pr10">
                    <SelectView
                      option={commEnum.cartType || []}
                      onChange={(val) => this.onEnumChange(val, 'ruleCartType')}
                    />
                  </div>
                </div>
              </div>
              <div className="flex mt20">
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">规则编号 </label>
                  <div className="w80% pl10 pr10">
                    <Input onChange={(e) => this.onEnumChange(e.target.value, 'ruleNo')} />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">所属团队 </label>
                  <div className="w80% pl10 pr10">
                    <SelectView
                      option={newRuleGroup}
                      onChange={(val) => this.onEnumChange(val, 'team')}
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
                      defaultValue={this?.selectParam?.onlyCareMine}>
                      <Radio value={'true'}>仅看自己</Radio>
                      <Radio value={'false'}>全部</Radio>
                    </Radio.Group>
                  </div>
                </div>
              </div>
              <div className="mt30 text-center borderTSearch">
                <Button type="primary" icon={<SearchOutlined />} onClick={this.search}>
                  搜索
                </Button>
              </div>
            </>
          )}
        </div>
        <div className="content bg-#fff mt30">
          <div className="text-right pr20 pt10">
            {/* <AuthWrapper auth={['release_order_bypass_verify:create', 'FP30644', 'B00000076']}> */}
            <Button type="primary" className="mr10" onClick={() => this.onCreate()}>
              创建旁路验证任务单
            </Button>
            {/* </AuthWrapper> */}
            {/* <AuthWrapper auth={['shopping_cart:delete', 'FP30642', 'B00000076']}> */}
            <Button type="primary" danger onClick={() => this.onDel()}>
              批量删除
            </Button>
            {/* </AuthWrapper> */}
          </div>
          {publishType == '0' && (
            <PageQueryProTableView
              columns={shoppingCartColumns.nse}
              scroll={{ x: 1760 }}
              pagination={{
                showSizeChanger: true,
              }}
              ref={this.ProTableRef}
              onRowClick={this.onRowClick}
              dataSource={cartQuery.body || []}
              rowSelection={true}
              current={current}
              pageSize={pageSize}
              handlePageStatus={this.handlePageStatus}
              totalCount={totalCount}
            />
          )}
          {publishType == '1' && (
            <ProTableView
              columns={shoppingCartColumns.old}
              pagination={{
                showSizeChanger: true,
              }}
              ref={this.ProTableRef}
              onRowClick={this.onRowClick}
              dataSource={cartQuery?.body || []}
              rowSelection={true}
            />
          )}
        </div>
      </>
    )
  }
  render() {
    return (
      <div>
        {this.renderNSEDom()}
        {this.renderModalView()}
      </div>
    )
  }
}

function mapStateToProps(state) {
  const { publishRedux = {} } = state
  return { publishRedux }
}
export default connect(mapStateToProps)(Index)
