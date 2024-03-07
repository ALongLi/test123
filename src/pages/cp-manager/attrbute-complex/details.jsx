/*
 * @Author: zhenwangYang
 * @Date: 2023-4-11
 * @LastEditTime: 2023-4-18
 * @LastEditors: zhenwangYang
 * @Description: 拼接属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/AttrbuteComplex/Details'
import { getDetail } from '@/services/cp-manager/attrbute-complex'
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
        configKey: ruleNo,
        version: ruleVersion,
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
      query: { type = '', ruleNo, ruleVersion },
      goto,
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { details } = this.state
    // const { type = '', ruleNo, ruleVersion } = this.props?.query || {}
    return (
      <div className="main-con">
        {details && (
          <View
            goto={goto}
            attributeType={'Complex'}
            roles={roles}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            type={type}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
            details={details}></View>
        )}
      </div>
    )
  }
}

export default Index
