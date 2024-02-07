/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-1-9
 * @LastEditors: zhenwangYang
 * @Description: 契约属性概览
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/ContractManage/Details'
import { getDetail } from '@/services/cp-manager/contract-manage'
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
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && <TableList goto={goto} details={details} type={type}
          eventPointRead={eventPointRead}
          eventPointWrite={eventPointWrite}
        ></TableList>}
      </div>
    )
  }
}
export default Index
