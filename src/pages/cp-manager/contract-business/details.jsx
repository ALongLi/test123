/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-14
 * @LastEditors: zhenwangYang
 * @Description: 业务契约管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/ContractBusiness/Details'
import { getDetail } from '@/services/cp-manager/contract-business'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    let details = {}
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    if (ruleNo) {
      let res = await getDetail({
        configNo: ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
    })
  }
  render() {
    const {
      query: { type = '' },
      goto,
      eventPointWrite,
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && <View goto={goto} details={details} type={type}
          eventPointWrite={eventPointWrite}></View>}
      </div>
    )
  }
}
export default Index
