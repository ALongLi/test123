import React, { Component } from 'react';
import MyBasePage,{MyHocPage} from '@/components/BasePage'
import { getEnv, uniqueArr } from '@/utils'

import { Button, Input, Radio,Select} from 'antd'
const { TextArea } = Input
import {
  ConfirmView,
  WarningView,
  ProTableView,
  ModalView,
  InfoView,
} from '@/components/antdView'
import { SearchOutlined } from '@ant-design/icons'
import {
  byPassConfig,
  byPassConfigMap,
  dataSourceSelectArr,
  publishTypeOpt,
} from '@/config/bypass'
import { getPublishUrl } from '@/utils/publish'
import { filterRuleGroup } from '@/model/common'
import { shoppingList } from '@/model/shoppingCart/table'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import { getCommonData } from '@/model/common'
import {setPublish} from '@/store/stateSlice/publish'
// import { setPublishType } from '@/redux/actions'
// import { requestNSE } from '@/config/request'
// import { uploadFileWithUrl } from '@/util/file'


import './index.ctc.css'
import './index.less'

@MyHocPage
class Index extends MyBasePage {
  static title = '待发布清单|风控决策引擎'
 // static menuRule = ['rule_basic:view', 'rule_biz:view'] //菜单权限所用字段
  pageName = 'toPublish'
  pageId = '1111'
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
  currentDomain = {}
  state = {
    reportFile: {},
    selectedBypPass: '3',
    newRuleGroup: [],
    isAnyRule: {},
    selectedBypDataSource: 'REALTIME_FLOW',
    columnsStateMap: {
      teamdesc: {
        show: false,
      },
    },
  }
  env = getEnv()
  constructor(props) {
    super(props)
  }
  initData() {
    let qconfigPublish = this.getQConfig('publish','topublish')
    let qconfigCommon =  this.getQConfig('common')
    return  {
        publish: qconfigPublish,
        common: qconfigCommon,
      }
  }
  async getCommEnum() {
    const { dispatch, publish } = this.props
    if (!publish.common ||  Object.keys(publish.common).length === 0) {
      const enumdata=await getCommonData()
      await dispatch(setPublish(enumdata))
    }
  }
  componentDidMount = async () => {
    await this.getCommEnum()
    const qconfigData=this.initData()
    console.log('qconfigData', qconfigData)
    
    const { dispatch} = this.props
    let {
      newRuleGroup,
      isAnyRule,
      qconfigData: { publish },
    } = this.state
    let cartQuery = await this.cartQuery()
    let shoppingColumns = {}
    try {
      this.currentDomain = this.props.userInfo.currentDomain
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
      isAnyRule = {
        ruleEdit: isCanOption(this.props.userInfo.roles, JSON.parse(publish.anyRuleEdit)),
        ruleDelete: isCanOption(this.props.userInfo.roles, JSON.parse(publish.anyRuleDelete)),
      }

      shoppingColumns = shoppingList({}, isAnyRule)
    } catch (e) {
      console.log(e)
    }
    this.setState({
      cartQuery,
      newRuleGroup,
      shoppingColumns,
      isAnyRule,
      currentDomain: this.props.userInfo.currentDomain,
    })
  }
  cartQuery = async () => {
    const {
      eventPoint,
      publishRedux: { publishType, commEnum },
    } = this.props
    const {
      qconfigData: { common },
    } = this.state
    const ruleRootUrl = JSON.parse(common.ruleRootUrl)
    const urlForLink = JSON.parse(common.urlForLink)
    let param = {}
    for (let key in this.selectParam) {
      if (this.selectParam[key]) {
        param[key] = this.selectParam[key]
      }
    }
    let shoppingCart = {}
    if (publishType == '1') {
      const cart = await this.fetchData({
        url: 'configs/rule/shopping-cart/query',
        param: param,
      })
      shoppingCart.body = cart.body
    }

    if (shoppingCart.body) {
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
        item['linkUrl'] = getPublishUrl(ruleRootUrl, item, isLink)
        item['teamdesc'] = `${item.team ? commEnum.MapObj.ruleGroupMap[item.team] : ''}`
      })
    }
    return shoppingCart
  }
  search = async () => {
    const cartQuery = await this.cartQuery()
    this.setState({
      cartQuery,
      searchType: 'search',
    })
  }

  addFileId = async(reportFile, addModel) => {
    // if (JSON.stringify(reportFile) === "{}") {
    //   return true
    // }
    // const fileId = await uploadFileWithUrl("configs/rule/release-tar/uploadReport", reportFile)
    // if (!fileId) {
    //   return false
    // } else {
    //   addModel.reportFileId = fileId
    //   addModel.reportFileName = reportFile.name
    // }
    // return true
  }
  onOk = async () => {
    const { publishRedux } = this.props
    const { selectedRowKeys } = this.ProTableRef.current.state
    const { selectedBypPass, selectedBypDataSource, reportFile } = this.state
    const { releaseTarName, releaseDesc, releaseVerifyRemark, isCanFetch } = this
    let errTitle = []
    if (this.checkPlatform() == false) {
      return
    }
    if (releaseTarName == '') {
      errTitle.push(<div>发布单名称不能为空</div>)
    } else if (releaseTarName.length < 2) {
      errTitle.push(<div>发布单名称不能少于2位</div>)
    } else if (releaseTarName.length > 20) {
      errTitle.push(<div>发布单名称不能大于20位</div>)
    }

    if (releaseDesc == '') {
      errTitle.push(<div>发布单描述不能为空</div>)
    } else if (releaseDesc.length < 2) {
      errTitle.push(<div>发布单描述小能少于2位</div>)
    } else if (releaseDesc.length > 50) {
      errTitle.push(<div>发布单描述小能大于50位</div>)
    }

    if (!selectedBypPass) {
      errTitle.push(<div>旁路配置不能为空</div>)
    }
    if (selectedBypPass == '5' && releaseVerifyRemark == '') {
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
    if (reportFile != {} && !!reportFile && time === 0) {
      let success = await this.addFileId(reportFile, addModel)
      if (!success) {
        InfoView("文件上传失败，请重试", "error")
        return
      }
    }
    if (!isCanFetch) {
      return
    }
    this.isCanFetch = false
    let result = {}
      result = await this.fetchData({ url: 'configs/rule/release-tar/create', param: addModel })
    
    this.isCanFetch = true
    WarningView({
      title: '创建发布单',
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
  onDataSourceChange = (val) => {
    this.setState({
      selectedBypDataSource: val,
    })
  }
  destroy = async () => {
    this.releaseTarName = this.releaseDesc = this.releaseVerifyRemark = ''
    const cartQuery = await this.cartQuery()
    this.setState({
      selectedBypPass: '3',
      cartQuery,
      selectedBypDataSource: 'REALTIME_FLOW',
      reportFile: {}
    })
    //this.ProTableRef.current.destroy()
  }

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
  delShoppingCart = async (rowKeys) => {
    const { publishRedux } = this.props
    let result = await this.fetchData({
        url: `configs/rule/shopping-cart/delete`,
        param: { ids: rowKeys },
      })
    

    WarningView({
      title: '删除',
      content: (
        <div className="mt20">
          <div>{result?.code === '0' ? '删除成功' : '删除失败'}</div>
        </div>
      ),
    })
    if (result.code == '0') {
      let cartQuery = await this.cartQuery()
      this.setState({
        cartQuery,
      })
    }
  }
  renderNSEDom = () => {
    const {
      cartQuery,
      shoppingColumns,
      isAnyRule,
    } = this.state
    const { eventPoint, publishRedux } = this.props
    //this.cartQuery()
    return (
      <>
        <div className="p24 bgcfff search">
          <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">接入点</label>
              <div className="w80b pl10 pr10">
                <Select
                  option={eventPoint.list}
                  onChange={(val) => this.onEnumChange(val, 'epNo')}
                />
              </div>
            </div>
            {/* <div className="df aic searchItem w30b">
              <label className="w20b tar">规则类型 </label>
              <div className="w80b pl10 pr10">
                <Select
                  option={publishRedux.commEnum.cartType || []}
                  onChange={(val) => this.onEnumChange(val, 'ruleCartType')}
                />
              </div>
            </div> */}
            {/* <div className="df aic searchItem w30b">
              <label className="w20b tar">名称 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'ruleNo')} />
              </div>
            </div> */}
          </div>
          {/* <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">查看范围</label>
              <div className="w80b pl10 pr10">
                <Radio.Group
                  onChange={(e) => this.onEnumChange(e.target.value, 'onlyCareMine')}
                  defaultValue={this?.selectParam?.onlyCareMine}>
                  <Radio value={'true'}>仅看自己</Radio>
                  <Radio value={'false'}>全部</Radio>
                </Radio.Group>
              </div>
            </div>
          </div> */}
          <div className="mt30 tac borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30">
          {/* <div className="tar pr20 pt10">
            {isAnyRule.ruleEdit && (
              <Button type="primary" className="mr10" onClick={() => this.onCreate()}>
                创建发布单
              </Button>
            )}
            {isAnyRule.ruleDelete && (
              <Button type="primary" danger onClick={() => this.onDel()}>
                批量删除
              </Button>
            )}
          </div> */}

          {/* {cartQuery && cartQuery.body && <TableView columns={shoppingColumns.columns} onRowClick={this.onRowClick}  dataSource={cartQuery.body || []} selectedRowKeys={selectedRowKeys} onSelectChange={this.onSelectChange}  />}  */}
          {/* {shoppingColumns && (
            <ProTableView
              columns={shoppingColumns.shoppingCartColumns.nse}
              ref={this.ProTableRef}
              onRowClick={this.onRowClick}
              dataSource={cartQuery.body || []}
              rowSelection={true}
            />
          )} */}
        </div>
      </>
    )
  }
  render() {
    return (
      <div className="mt100 df jcc">
        {this.renderNSEDom()}
      </div>
    )
  }
}

function mapStateToProps(state) {
  const { publish} = state
  return { publish }
}
export default connect(mapStateToProps)(Index)
