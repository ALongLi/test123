import React from 'react'

import { ModalView, ProTableView, SelectView, UploadFile, WarningView } from '@/components/antdView'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { approveColumns } from '@/model/approve/table'
import { filterRuleGroup, getCommonData } from '@/model/common'
import { reportColumns } from '@/model/report/table'
import { setPublish } from '@/store/stateSlice/publish'
import { getEnv, platform, platformEnum } from '@/utils'
import { isCanOption } from '@/utils/member'
import { getPublishUrl, getReleaseOrderEvent } from '@/utils/publish'
import { SearchOutlined } from '@ant-design/icons'
import { querystring } from '@ctrip/nfes-util'
import { Button, Input, Spin } from 'antd'
import ReactDiffViewer from 'react-diff-viewer'
import { connect } from 'react-redux'
// import Loading from '@ctrip/nfes-ui/lib/components/Loading'
const { TextArea } = Input

import './index.ctc.css'
import './index.less'

@MyHocPage
class Index extends MyBasePage {
  // Initial Page
  static menuRule = ['rule_basic:view', 'rule_biz:view'] //菜单权限所用字段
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
    isAnyRule: false,
    columnsStateMap: {
      teamdesc: {
        show: false,
      },
    },
    loading: false,
  }
  constructor(props) {
    super(props)
  }
  // async getInitialState(ctx) {
  //   let approve = await this.getQConfig('publish_approve', ctx)
  //   let qconfigCommon = await this.getQConfig('common', ctx)
  //   const columns = approveColumns(ctx.req)
  //   const reptColumns = reportColumns(ctx.req)
  //   const title = '发布单审核|风控决策引擎'
  //   return {
  //     qconfigData: {
  //       approve,
  //       common: qconfigCommon,
  //     },
  //     title,
  //     columns,
  //     reptColumns,
  //   }
  // }
  initData() {
    let approve = this.getQConfig('publish', 'publish_approve')
    let qconfigCommon = this.getQConfig('common')
    const columns = approveColumns()
    const reptColumns = reportColumns()
    return {
      qconfigData: {
        approve,
        common: qconfigCommon,
      },
      columns,
      reptColumns,
    }
  }
  async getCommEnum() {
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      const enumdata = await getCommonData()
      await dispatch(setPublish(enumdata))
    }
  }
  getReleaseTarList = async () => {
    const { eventPoint, publishRedux } = this.props
    let param = {}
    const releaseTarNo = querystring('releaseTarNo', location.href)
    if (releaseTarNo) {
      param = { releaseTarNo }
    } else {
      Object.keys(this.selectParam).forEach((key) => {
        if (this.selectParam[key]) {
          param[key] = this.selectParam[key]
        }
      })
    }
    if (param.status == undefined || param.status.length == 0) {
      param.status = ['PENDING', 'SECOND_PENDING']
    }
    let releaseTar = {}
    if (publishRedux.publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/list',
        param: { ...param, source: 'approve' },
      })
      releaseTar.body = list.body
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/list',
        param: { ...param, source: 'approve', pageNo: 1, pageSize: 1000 },
      })
      releaseTar.body = list.body.data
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
        item.status = publishRedux.commEnum.MapObj.releaseStatusMap[item.status]
        item.teamdesc = item.team ? publishRedux.commEnum.MapObj.ruleGroupMap[item.team] : ''
      })
    }
    return releaseTar
  }
  componentDidMount = async () => {
    let { newRuleGroup, isAnyRule } = this.state
    const { qconfigData, columns, reptColumns } = this.initData()
    await this.getCommEnum()

    // if (!publishRedux.commEnum) {
    //   await dispatch(setPublishType())
    // }

    const releaseTar = await this.getReleaseTarList()
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
      isAnyRule = isCanOption(this.props.userInfo.roles, qconfigData.approve.anyRule)
    } catch (e) {
      console.log(e)
    }
    this.setState({
      releaseTar,
      newRuleGroup,
      isAnyRule,
      qconfigData,
      columns,
      reptColumns,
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
        canSecondAudit,
        reportFileId = '',
        reportFileName = '',
      },
    } = this.state
    const { publishRedux } = this.props
    const puhlishEvent = getReleaseOrderEvent(status)
    const that = this
    //const releaseTarNos = type == 'batch' ? selectedRowKeys : [currentTar.releaseTarNo]
    // const result = await this.fetchData({
    //   url: 'configs/rule/release-tar/apply',
    //   param: { releaseTarNos, status },
    // })
    let fileObj = { reportFileId, reportFileName }
    let result = {}
    if (publishRedux.publishType == '1') {
      result = await this.fetchData({
        url: 'configs/rule/release-tar/apply',
        param: { releaseTarNos: [releaseTarNo], status, ...fileObj },
      })
    } else {
      const params = {
        releaseTarNo,
        releaseVerifyRemark: releaseVerifyRemark,
        currentStatus: this.state.currentTar.status,
        event: puhlishEvent,
        ...fileObj,
      }
      result = await this.fetchData({
        url: 'configs/rule/release_order/apply',
        param: params,
      })
    }

    let title = '审核通过'
    this.setState({
      loading: false,
    })
    if (canSecondAudit) {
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
    const releaseTar = await this.getReleaseTarList()
    this.selectedRows = []
    this.setState({
      releaseTar,
      selectedRowKeys: [],
    })
  }
  onRowClick = async (record, event) => {
    const { releaseTarNo } = record
    const { publishRedux } = this.props
    if (event.target.className != 'lookrow') {
      return
    }

    let result = {}
    if (publishRedux.publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/list',
        param: { releaseTarNo, source: 'approve' },
      })
      result.body = list.body
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/list',
        param: { releaseTarNo, source: 'approve' },
      })
      result.body = list.body.data
    }
    // const result = await this.fetchData({
    //   url: 'configs/rule/release-tar/list',
    //   param: { releaseTarNo },
    // })
    const report = await this.fetchData({
      url: `configs/bypass/report/query/${releaseTarNo}`,
      method: 'GET',
    })

    this.setState(
      {
        currentTar: result.body[0],
        modalViewType: 'edit',
        report: report.body,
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
      result = await this.fetchData({ url: `configs/diff/ruleVersionCompare`, param })
    }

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
      console.warn(e)
    }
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
    let data = []
    const ruleRootUrl = qconfigData.common.ruleRootPublishUrl
    const urlForLink = qconfigData.common.urlForLink
    currentTar.histories.forEach((item, index) => {
      const { ruleNo, createUserName, createAt, ruleVersion } = item
      const ruleCartType = item.historyId.type
      const isLink = urlForLink.includes(ruleCartType)
      const linkUrl = getPublishUrl(ruleRootUrl, { ...item, ruleCartType, epNos }, isLink)
      //变量的跳链格式较特殊，加的一层cp点
      // if (ruleCartType == 'VARIABLE') {
      //   linkUrl = `${ruleRootUrl[ruleCartType]}/${epNos[0]}/${ruleNo}/${ruleVersion}`
      // } else if (ruleCartType === 'D_FLOW') {
      //   linkUrl = `${ruleRootUrl[ruleCartType]}/${ruleNo}`
      // } else if (ruleCartType === 'VAR_SUPPLY_RULE' && item.type === 'METER') {
      //   // linkUrl = `/variable/variable-supply-rule/detail?ruleNo=${ruleNo}&&ruleVersion=${ruleVersion}&&action=view`
      //   if (item.type === 'METER') {
      //     linkUrl = `/variable/variable-supply-rule/detail?ruleNo=${item.ruleNo}&&ruleVersion=${item.ruleVersion}&&action=view`
      //   } else {
      //     linkUrl = `${getConfigInfosec(env)}/${ruleRootUrl[ruleCartType]}/${ruleNo}/${ruleVersion}`
      //   }
      // } else if (
      //   ['FUNCTION', 'DATA_VIEW', 'FEATURE', 'CUSTOM_DECISION', 'FAST_RULE'].includes(ruleCartType)
      // ) {
      //   linkUrl = `/${ruleRootUrl[ruleCartType]}?ruleNo=${item.ruleNo}&ruleVersion=${item.ruleVersion}`
      // } else if (ruleCartType === 'SCENE_CONTRACT') {
      //   linkUrl = `/cp-manager/cp-info/details?sceneCode=${ruleNo}&sceneContractVersion=${ruleVersion}&type=view`
      // } else {
      //   linkUrl = `${ruleRootUrl[ruleCartType]}/${ruleNo}/${ruleVersion}`
      // }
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
    const { diffCount, releaseTarNo, totalCount, verifyEndTime, verifyStartTime } =
      this.state.report || {}
    return [
      { diffCount, releaseTarNo, totalCount, verifyEndTime, verifyStartTime, key: releaseTarNo },
    ]
  }
  renderBtn() {
    const { currentTar } = this.state
    if (!currentTar.verifyStartTime) {
      //跳过旁路
      return (
        <div className="mt10 ">
          <span className="dib fwb w100">旁路验证结果：</span>
          <span className="c00710D fwb">跳过旁路</span>
        </div>
      )
    }
    if (currentTar.status == 'PENDING') {
      return (
        <div className="mt10 ">
          <span className="dib fwb w100">旁路验证结果：</span>
          <span className="c00710D fwb">旁路验证通过</span>
        </div>
      )
    } else if (currentTar.status == 'CANCELED') {
      return (
        <div className="mt10">
          <span className="dib fwb w100">旁路验证结果：</span>
          <span className="cFF0000 fwb">旁路验证失败</span>
        </div>
      )
    }
  }
  renderRemark() {
    const { currentTar } = this.state
    return (
      <>
        <div className="df mt10">
          <div className="fwb w100">旁路验证总结：</div>
          <TextArea
            style={{ height: 50, width: '90%' }}
            value={currentTar.releaseVerifyRemark}
            disabled={true}
          />
        </div>
        {currentTar.reportFileId && (
          <div className="df mt10">
            <div className="fwb w100">上线申请报告：</div>
            <UploadFile
              showUploadButton={false}
              showRemoveIcon={false}
              defaultFileList={[
                {
                  key: currentTar.reportFileId,
                  uid: currentTar.reportFileId,
                  name: currentTar.reportFileName,
                  status: 'done',
                  downloadUrl: `configs/rule/release-tar/downloadReport/${currentTar.reportFileId}`,
                },
              ]}
            />
          </div>
        )}
      </>
    )
  }
  renderModalView = () => {
    const { modalViewType, columns, currentTar = {}, isAnyRule, reptColumns } = this.state
    const { publishRedux } = this.props
    if (modalViewType != 'edit') {
      return
    }

    let isButtonShow = ['PENDING', 'SECOND_PENDING'].includes(currentTar.status) && isAnyRule
    let okText = '审核通过',
      cancelText = '审核拒绝',
      eventStatus = 'PASSED'
    if (currentTar.canSecondAudit) {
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

    const childElem = (
      <ModalView
        title={'发布单详情'}
        width={'60%'}
        isButtonShow={isButtonShow}
        ref={this.MyModalRef}
        okText={okText}
        cancelText={cancelText}
        onOk={() => this.onAudit(eventStatus)}
        onClose={() => this.onAudit('REJECTED')}>
        <ProTableView
          columns={publishRedux.publishType == '0' ? columns?.detailForNSE : columns?.detail}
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
        <div className="mb10">
          <span className="fwb fs15 w100 dib">数据来源：</span>
          {currentTar.dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'}
        </div>
        <div className="mb10">
          <span className="fwb w100 fs15 dib">发布单名称：</span>
          {currentTar.releaseTarName}
        </div>
        <div className="mb10">
          <span className="fwb w100 fs15 dib">发布单描述：</span>
          {currentTar.releaseDesc}
        </div>
        <div className="fwb mb10">
          <span className="dib fwb w100 fs15">发布单状态：</span>
          <span className="cFF0000">{this.renderTitle()}</span>
        </div>
        <div className="mb10">
          <span className="fwb fs15 w100 dib">旁路时间：</span>
          {currentTar.verifyStartTime ? (
            <>
              {currentTar.verifyStartTime}
              <span className="fwb"> 至 </span>
              {currentTar.verifyEndTime}
            </>
          ) : (
            '跳过旁路'
          )}
        </div>
        {this.renderBtn()}
        {this.renderRemark()}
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
  search = async () => {
    const releaseTar = await this.getReleaseTarList()
    this.setState({
      releaseTar,
      searchType: 'search',
    })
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
      } catch (e) {}
      return isCheck
    })
    this.setState({
      globalSearchRelease: { body: releaseList },
      selectedRowKeys: [],
      searchType: 'global',
    })
  }

  renderDOM() {
    const {
      selectedRowKeys,
      qconfigData,
      title,
      columns,
      releaseTar,
      globalSearchRelease,
      searchType,
      newRuleGroup,
    } = this.state
    const {
      eventPoint,
      publishRedux: { publishType, commEnum },
    } = this.props
    return (
      <>
        <div className="p24 bgcfff search">
          <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">接入点</label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={eventPoint.list}
                  onChange={(val) => this.onEnumChange(val, 'epNo')}
                />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">发布单名称 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarName')} />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">所属平台 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={commEnum.platForm}
                  onChange={(val) => this.onEnumChange(val, 'platform')}
                />
              </div>
            </div>
            {/* <div className="df aic searchItem w30b">
                            <label className="w20b tar">发布单状态 </label>
                            <div className="w80b pl10 pr10"><SelectView mode={'multiple'} option={initData.releaseTarStatus.body || []} type={'status'} onChange={(val)=>this.onEnumChange(val,'status')} /></div>
                        </div> */}
          </div>
          <div className="df mt20">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">发布单编号 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'releaseTarNo')} />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">所属团队 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={newRuleGroup}
                  onChange={(val) => this.onEnumChange(val, 'team')}
                />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">发布单状态 </label>
              <div className="w80b pl10 pr10">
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
          </div>
          <div className="mt30 tac borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search.bind(this)}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30">
          <ProTableView
            columns={columns?.approvelist}
            dataSource={releaseTar.body || []}
            columnsState={{
              value: this.state.columnsStateMap,
              onChange: this.setColumnsStateMap,
            }}
            onRowClick={this.onRowClick}
          />
        </div>
      </>
    )
  }

  render() {
    const { loading } = this.state
    const { eventPoint, publishRedux } = this.props

    return (
      <div>
        <Spin spinning={loading}>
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
export default connect(mapStateToProps)(Index)
