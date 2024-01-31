/*
 *
 * @Description: 切流规则管理
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/StrategyManage/CutFlow/DetailsView'
import { getRuleCategory, getDecisionCode } from '@/store/stateSlice/commonSlice'
import { getPushActionDetail } from '@/services/strategy-manage/cut-flow'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  
  async componentDidMount() {
    const title = '切流规则管理|风控决策引擎'
    console.log("this.props---",this.props)
    const { configNo = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (configNo ||  ruleNo) {
      let res = await getPushActionDetail({
        configNo:configNo || ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      title
    })
   
    return {
      title,
      details,
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && <DetailsView 
          eventPoint={eventPoint} goto={this.props.goto} roles={roles} details={details} />}
      </div>
    )
  }
}

export default Index
