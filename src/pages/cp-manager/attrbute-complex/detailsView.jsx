/*
 * @Author: zhenwangYang
 * @Date: 2023-4-11
 * @LastEditTime: 2023-4-18
 * @LastEditors: zhenwangYang
 * @Description: 拼接属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/AttrbuteComplex/DetailsView'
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
      query: { ruleNo, ruleVersion },
      goto,
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && (
          <View
            attributeType={'Complex'}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            roles={roles}
            goto={goto}
            details={details}></View>
        )}
      </div>
    )
  }
}

export default Index
