/*
 * @Author: zhenwangYang
 * @Date: 2022-4-6
 * @LastEditTime: 2022-4-26
 * @LastEditors: zhenwangYang
 * @Description: 流量管理详情
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import Verify from '@/views/counter/Verify'
import { getDetail } from '@/services/counter'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        flowName: ruleNo,
        version: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }

    this.setState({
      details,
      ruleNo,
      ruleVersion
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details,ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <Verify goto={goto} roles={roles} details={details} ruleNo={ruleNo} ruleVersion={ruleVersion}></Verify>
        )}
      </div>
    )
  }
}
export default Index
