import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
// import { getEnv } from '@/util'

import { Button, Input } from 'antd'
// const { TextArea } = Input
import { SearchOutlined } from '@ant-design/icons'
import { SelectView, ProTableView } from '@/components/antdView'
import { publishTypeOpt } from '@/config/bypass'
import { filterRuleGroup } from '@/model/common'
import { historyColumns } from '@/model/history/table'
import { getCommonData } from '@/model/common'
import { getPublishUrl } from '@/utils/publish'
import { connect } from 'react-redux'
import { setPublish } from '@/store/stateSlice/publish'

import './history.less'
import './history.ctc.css'
let qconfigData={}
@MyHocPage
class History extends MyBasePage {
  // Initial Page
  static menuRule = ['rule_basic:view', 'rule_biz:view'] //菜单权限所用字段
  static title = '发布历史|风控决策引擎'
  pageName = 'toPublish'
  pageId = '1111'
  selectParam = {
    epNo: '',
    platform: '',
    ruleCartType: '',
    ruleNo: '',
    team: '',
    publishUserName: '',
    changeText: '',
  }
  MyModalRef = React.createRef()
  state = {
    historyQuery: [],
    newRuleGroup: [],
    columnsStateMap: {
      teamdesc: {
        show: false,
      },
    },
    columns:{}
  }
  constructor(props) {
    super(props)
  }
  // async getInitialState(ctx) {
  //   let common = await this.getQConfig('common', ctx)
  //   let columns = historyColumns(ctx.req)
  //   const title = '发布历史|风控决策引擎'
  //   return {
  //     qconfigData: {
  //       common,
  //     },
  //     title,
  //     columns,
  //   }
  // }
  initData() {
    let common = this.getQConfig('common')
    let columns = historyColumns()
    return {
      qconfigData: {
        common,
      },
      columns,
    }
  }
  //查询历史记录接口
  historyQuery = async () => {
    const {
      eventPoint,
      publishRedux: {
        publishType,
        commEnum: { MapObj },
      },
    } = this.props
    const ruleRootUrl = qconfigData.common.ruleRootPublishUrl
    const urlForLink = qconfigData.common.urlForLink
    const historyUrl = qconfigData.common.historyPublishUrl
    let param = {}
    // if (this.selectParam['epNo']) {
    //   param['epNo'] = this.selectParam['epNo']
    // }
    // if (this.selectParam['platform']) {
    //   param['platform'] = this.selectParam['platform']
    // }
    // if (this.selectParam['ruleCartType']) {
    //   param['ruleType'] = this.selectParam['ruleCartType']
    // }
    // if (this.selectParam['ruleNo']) {
    //   param['ruleNo'] = this.selectParam['ruleNo']
    // }
    // if (this.selectParam['team']) {
    //   param['team'] = this.selectParam['team']
    // }

    //没带则根据条件查，
    Object.keys(this.selectParam).forEach((key) => {
      if (this.selectParam[key]) {
        param[key] = this.selectParam[key]
      }
    })
    let historyQuery = {}
    if (publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/history/query',
        param: param,
      })
      historyQuery.body = list.body
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/history/query',
        param: { ...param, pageNo: 1, pageSize: 1000 },
      })
      historyQuery.body = list.body.data
    }

    let newData = []
    if (historyQuery.body) {
      historyQuery.body.map((item, index) => {
        const { releaseTarNo, epNos } = item
        item.key = releaseTarNo //表格渲染时每行数据都要有个key
        let epNosDesc = []
        epNos?.forEach((epno, index) => {
          // epno=`${epno}-${eventPoint.map[epno]}`
          // item.epNos[index]=epno
          const epnodesc = `${epno}-${eventPoint.map[epno]}`
          epNosDesc.push(epnodesc)
        })

        item.ruleDetails.forEach((rule, index) => {
          const { ruleType, ruleNo, version, children } = rule

          const isLink = urlForLink.includes(ruleType)
          const linkUrl = getPublishUrl(
            Object.assign({}, ruleRootUrl, historyUrl),
            { ...rule, epNos, ruleCartType: ruleType, ruleVersion: version },
            isLink
          )
          const childrens=children?.map((item,i)=>{
            return {
              ruleTypeDesc: item?.changeType,
              ruleNo: item?.code,
              ruleDesc: item?.desc,
              key:`${item?.code}-${i}`
            }
          })
          const data = {
            ...item,
            ruleNo,
            version,
            ruleType,
            ruleTypeDesc: MapObj.historyTypeMap[ruleType],
            ruleDesc: rule.ruleDesc,
            linkUrl,
            importType: rule.type,
            enable: rule.enable,
            key: item.releaseTarNo + '_' + index,
            platform: item.platform,
            team: item.team,
            teamdesc: item.team ? MapObj.ruleGroupMap[item.team] : '',
            releaseTarNo: item.releaseTarNo,
            releaseTarName: item.releaseTarName,
            updateAt: item.updateAt,
            updateUserName: item.updateUserName,
            epNosDesc,
            children: children?.length > 0 ? childrens : null,
          }
          newData.push(data)
        })
      })
    }
    return newData
  }
  search = async () => {
    const historyQuery = await this.historyQuery()
    this.setState({
      historyQuery,
      searchType: 'search',
    })
  }
  async getCommEnum() {
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      const enumdata = await getCommonData()
      await dispatch(setPublish(enumdata))
    }
  }
  componentDidMount = async () => {
    let { newRuleGroup } = this.state
    const initdata = this.initData()
    qconfigData=initdata.qconfigData
    await this.getCommEnum()
    // if (!publishRedux.commEnum) {
    //   await dispatch(setPublishType())
    // }


    let historyQuery = await this.historyQuery()
    try {
      newRuleGroup = filterRuleGroup(
        this.props.publishRedux.commEnum.ruleGroup,
        this.props.userInfo.bizRoles.bizRuleR
      )
    } catch (e) {
      console.log(e)
    }
    this.setState({
      historyQuery,
      newRuleGroup,
      columns:initdata.columns
    })
  }
  onEnumChange = (value, type) => {
    this.selectParam[type] = value
  }

  //合并数组单元格
  createNewArr = (data) => {
    const newdata = data
      .reduce((result, item) => {
        //首先将name字段作为新数组result取出
        if (result.indexOf(item.releaseTarNo) < 0) {
          result.push(item.releaseTarNo)
        }
        return result
      }, [])
      .reduce((result, releaseTarNo) => {
        //将name相同的数据作为新数组取出，并在其内部添加新字段**rowSpan**
        const children = data.filter((item) => item.releaseTarNo === releaseTarNo)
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
  setColumnsStateMap = (val) => {
    this.setState({
      columnsStateMap: val,
    })
  }
  renderDOM() {
    const {
      // qconfigData,
      // title,
      historyQuery,
      columns,
      // searchType,
      // globalHistoryQuery,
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
              <label className="w20b tar">所属平台 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={commEnum.platForm}
                  onChange={(val) => this.onEnumChange(val, 'platform')}
                />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">类型 </label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={commEnum.historyType}
                  onChange={(val) => this.onEnumChange(val, 'ruleType')}
                />
              </div>
            </div>
          </div>
          <div className="df mt20">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">名称(编号) </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'ruleNo')} />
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
              <label className="w20b tar">发布人 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'publishUserName')} />
              </div>
            </div>
          </div>
          {publishType !== '1' && (
            <div className="df mt30">
              <div className="df aic searchItem w30b">
                <label className="w20b tar">属性名称</label>
                <div className="w80b pl10 pr10">
                  <Input onChange={(e) => this.onEnumChange(e.target.value, 'changeText')} />
                </div>
              </div>
            </div>
          )}
          <div className="mt30 tac borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30 pb20">
          {
            <ProTableView
              columns={publishType == '0' ? columns.listForNSE : columns.list}
              columnsState={{
                value: this.state.columnsStateMap,
                onChange: this.setColumnsStateMap,
              }}
              dataSource={this.createNewArr(historyQuery)}
              expandable={{
                defaultExpandAllRows: false,
              }}
              scroll={{
                x: 1500,
              }}
            />
          }
        </div>
      </>
    )
  }
  render() {
    const { publishRedux } = this.props
    return (
      <div>
        {/* <span className="c697882 fs22 mb20">发布历史</span> */}
        {Object.keys(publishRedux).length == 0 ? <></> : this.renderDOM()}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { publishRedux = {} } = state
  return { publishRedux }
}
export default connect(mapStateToProps)(History)
