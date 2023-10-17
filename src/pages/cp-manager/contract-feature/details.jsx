/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-1-9
 * @LastEditors: zhenwangYang
 * @Description: 契约属性概览
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/ContractFeature/Details'
import { getDetailFeatureMakeUp } from '@/services/cp-manager/contract-manage'
@MyHocPage
class Index extends Component {
  static menuRule = ['contract_attributes:edit'] //菜单权限所用字段
  state = {}
  async componentDidMount() {
    let details = {}
    const { ruleNo = '', type = '', ruleVersion = '' } = this.props?.query || {}
    if (ruleNo) {
      let res = await getDetailFeatureMakeUp({
        configNo: ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      type,
      details,
      ruleNo,
      ruleVersion,
    })
  }
  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details, type, ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <TableList
            goto={goto}
            details={details}
            type={type}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}></TableList>
        )}
      </div>
    )
  }
}
export default Index
