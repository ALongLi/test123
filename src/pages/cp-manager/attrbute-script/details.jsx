/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/AttrbuteScript/Details'
import { getDetail } from '@/services/cp-manager/attrbute-script'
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
      userInfo: { roles },
      goto,
      eventPointRead,
      eventPointWrite,
      query: { type = '', ruleNo, ruleVersion },
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && (
          <TableList
            goto={goto}
            roles={roles}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            type={type}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
            details={details}></TableList>
        )}
      </div>
    )
  }
}

export default Index
