/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/DecisionTable/Detail'
import { v4 as uuidv4 } from 'uuid'

import { detail } from '@/services/decision-table'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature_function:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await detail({
        decisionName:ruleNo,
        version:ruleVersion,
      })
      if (res.code === '0') {
        res.body.fields = res.body.fields.map((item)=>({...item,id:uuidv4()}))
        res.body.params = res.body.params.map((item)=>({...item,id:uuidv4()}))
        details = res.body
      }
    }
    this.setState({
      type,
      details,
    })
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, details } = this.state
    return (
      <div className="main-con">
        {details && <TableList goto={this.props.goto} roles={roles} type={type} details={details} />}
      </div>
    )
  }
}
// function mapStateToProps(state) {
//   const { userInfo } = state
//   return { userInfo }
// }
// export default connect(mapStateToProps)(Index)
export default Index
