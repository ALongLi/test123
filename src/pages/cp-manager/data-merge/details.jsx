/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-1-9
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/DataMerge/Details'
import { getDetail } from '@/services/cp-manager/data-merge'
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
        mergeDataNo: ruleNo,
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
            details={details}
            type={type}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}></TableList>
        )}
      </div>
    )
  }
}
export default Index
