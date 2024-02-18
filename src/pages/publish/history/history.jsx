import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
// import { getEnv } from '@/utils'

import { Button, Input } from 'antd'
// const { TextArea } = Input
import { SearchOutlined } from '@ant-design/icons'
import { SelectView, ProTableView, PageQueryProTableView } from '@/components/antdView'
import { publishTypeOpt } from '@/config/bypass'
import { filterRuleGroup } from '@/model/common'
import { listColumn, listForNSEColumn } from '@/model/history/table'
import { getPublishUrl } from '@/utils/publish'
import { connect } from 'react-redux'
import { setPublishEnum } from '@/store/stateSlice/publish'

import './history.less'
import './history.ctc.css'
import { urlTypeEnum } from '@/utils'
let qconfigData = {}
@MyHocPage
class History extends MyBasePage {
  // Initial Page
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
    // 和分页查询有关
    current: 1,
    pageSize: 10,
    totalCount: 0,
    lastParam: {} //保存上一次
  }
  constructor(props) {
    super(props)
  }
  initData() {
    let common = this.getQConfig('common')
    return {
      qconfigData: {
        common,
      },
    }
  }
  //查询历史记录接口
  historyQuery = async (selectParam, cur = 1, pageSize = 10) => {
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: {
        publishType,
        commEnum: { MapObj },
      },
    } = this.props
    const ruleRootUrl = qconfigData.common.ruleRootPublishUrl
    const urlForLink = qconfigData.common.urlForLink
    const historyUrl = qconfigData.common.historyPublishUrl

    const searchParam = selectParam || this.selectParam
    let param = {}
    //没带则根据条件查，
    Object.keys(searchParam).forEach((key) => {
      if (searchParam[key]) {
        param[key] = searchParam[key]
      }
    })

    //防止以下情况：点击搜索，切换搜索条件但不点击搜索，点击页码时把搜索条件带入;
    this.setState({ lastParam: { ...param } })
    

    let historyQuery = {}
    let totalCount = 0
    if (publishType == '1') {
      const list = await this.fetchData({
        url: 'configs/rule/release-tar/history/queryPage',
        param: {...param,pageNo: cur, pageSize,epNos: param?.epNos ? [param.epNos] : []},
        urlType: urlTypeEnum.OLD,
      })
      historyQuery.body = list?.body?.data
      totalCount = list?.body?.totalCount
    } else {
      const list = await this.fetchData({
        url: 'configs/rule/release_order/history/query',
        param: { ...param, pageNo: cur, pageSize,epNos: param?.epNos ? [param.epNos] : [] },
      })
      historyQuery.body = list.body.data
      totalCount = list.body.totalCount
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
          const childrens = children?.map((item, i) => {
            return {
              ruleTypeDesc: item?.changeType,
              ruleNo: item?.code,
              ruleDesc: item?.desc,
              key: `${item?.code}-${i}`,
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
    return { newData, totalCount }
  }
  search = async (param = this.selectParam, newCur = 1, newPageSize = 10) => {
    const { newData: historyQuery, totalCount } = await this.historyQuery(param, newCur, newPageSize)
    this.setState({
      historyQuery,
      searchType: 'search',
      totalCount
    })
  }

  //处理当前页数
  handlePageStatus = async (newCur, newPageSize) => {
    this.setState({ current: newCur, pageSize: newPageSize });
    // 切换后重新请求
    await this.search(this.state.lastParam, newCur, newPageSize)
  }

  //点击搜索按钮时--需要把currentPage变为1
  handleSearch = async () => {
    this.setState({ current: 1 });
    await this.search(this.selectParam, 1, this.state.pageSize)
  }

  async getCommEnum() {
    const { dispatch, publishRedux } = this.props
    if (!publishRedux.commonEnum || Object.keys(publishRedux.commonEnum).length === 0) {
      await dispatch(setPublishEnum(publishRedux.publishType))
    }
  }
  componentDidMount = async () => {
    let { newRuleGroup } = this.state
    const initdata = this.initData()
    qconfigData = initdata.qconfigData
    await this.getCommEnum()

    let { newData: historyQuery, totalCount } = await this.historyQuery()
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
      totalCount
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
  onPublishTypChange = async (value) => {
    const { dispatch } = this.props
    await dispatch(setPublishEnum(value))
    let { newData: historyQuery, totalCount } = await this.historyQuery(this.selectParam, 1, this.state.pageSize)
    this.setState({
      historyQuery,
      totalCount,
      current: 1
    })
  }
  renderDOM() {
    const {
      // qconfigData,
      // title,
      historyQuery,
      // searchType,
      // globalHistoryQuery,
      newRuleGroup,
      current,
      pageSize,
      totalCount
    } = this.state
    const {
      eventPoint,
      eventPointRead,
      eventPointWrite,
      publishRedux: { publishType, commEnum },
    } = this.props
    return (
      <>
        <div className="p24 bgcfff search">
          <div className="df">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">发布类型</label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={publishTypeOpt}
                  defaultValue={publishType}
                  onChange={(val) => this.onPublishTypChange(val)}
                />
              </div>
            </div>
          </div>
          <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">接入点</label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={eventPointRead?.readList}
                  onChange={(val) => this.onEnumChange(val, 'epNos')}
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
          {publishType == '0' && (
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
            <Button type="primary" icon={<SearchOutlined />} onClick={() => this.handleSearch()}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30 pb20">
          {
            <PageQueryProTableView
              columns={publishType == '0' ? listForNSEColumn : listColumn}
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
              current={current}
              pageSize={pageSize}
              handlePageStatus={this.handlePageStatus}
              totalCount={totalCount}
              pagination={{
                showSizeChanger: true
              }}
            />
          }
        </div>
      </>
    )
  }
  render() {
    const { publishRedux } = this.props
    return <div>{this.renderDOM()}</div>
  }
}
function mapStateToProps(state) {
  const { publishRedux = {} } = state
  return { publishRedux }
}
export default connect(mapStateToProps)(History)
