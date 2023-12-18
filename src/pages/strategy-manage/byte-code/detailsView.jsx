/*
 * @Author: binbinyu
 * @Date: 2023-12-9
 * @LastEditTime: 2023-12-9
 * @LastEditors: binbinyu
 * @Description: 字节码管理详情
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/StrategyManage/ByteCode/DetailsView'

import { getByteCodeDetail } from '@/services/strategy-manage/byte-code'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  
  async componentDidMount() {
    const title = '字节码管理详情|风控决策引擎'
    console.log("this.props---",this.props)
    const {id } = this.props.query || {}
    let details = {}
    if (id) {
      let res = await getByteCodeDetail({
        id
      })
      console.log("字节码详情",res)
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
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && <DetailsView goto={this.props.goto} roles={roles} details={details} />}
      </div>
    )
  }
}
// function mapStateToProps(state) {
//   const { ruleCategoryList, decisionCodeList } = state.common
//   return { ruleCategoryList, decisionCodeList }
// }
export default Index
