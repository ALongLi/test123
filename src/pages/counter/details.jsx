/*
 * @Author: zhenwangYang
 * @Date: 2022-4-6
 * @LastEditTime: 2022-4-6
 * @LastEditors: zhenwangYang
 * @Description: 流量管理详情
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/counter/Details'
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
      ruleVersion,
    })
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
      query: { type = '' },
      goto,
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { details, ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <TableList
            goto={goto}
            roles={roles}
            type={type}
            details={details}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
            ruleVersion={ruleVersion}
            ruleNo={ruleNo}
            eventPoint={eventPoint}></TableList>
        )}
      </div>
    )
  }
}
export default Index
