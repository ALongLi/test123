/*
 * @Author: zhenwangYang
 * @Date: 2022-4-6
 * @LastEditTime: 2022-4-6
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/counter/DetailsView'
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
      goto,
    } = this.props
    const { details, ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <DetailsView
            goto={goto}
            roles={roles}
            details={details}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
          />
        )}
      </div>
    )
  }
}

export default Index
