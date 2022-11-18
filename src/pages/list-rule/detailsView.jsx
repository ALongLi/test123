/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import { connect } from 'react-redux'
import DetailsView from '@/views/list-rule/DetailsView'
import { getDetail,getHisDetail } from '@/services/list-rule'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const { ruleNo = '',ruleVersion='' } = this.props.query || {}
    let details={},res={}
    if (ruleVersion) {
      res = await getHisDetail({
        hisId:ruleVersion,
      })

    } else {
      res = await getDetail({
        ruleNo:ruleNo,
      })
    }
    if (res.code === '0') {
      details = res.body
    }
    this.setState({ ...this.state, details })
  }
  async componentDidMount() {
    await this.getInitialState()
  }

  render() {
    const { details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征详情</h3> */}

        {<DetailsView {...this.props} details={details}></DetailsView>}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
