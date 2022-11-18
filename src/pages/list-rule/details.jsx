/*
 * @Author: zhenwangYang
 * @Date: 2022-1-13
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/list-rule/Details'
import { getHisDetail } from '@/services/list-rule'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_feature:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details={}
    if (ruleNo) {
      let res = await getHisDetail({
        hisId: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({ ...this.state, details, type })
  }
  render() {
    const { type, details,ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && <TableList {...this.props} details={details}></TableList>}
      </div>
    )
  }
}

export default Index