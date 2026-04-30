/**
 * @Description: 子契约条件-编辑
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/SubContractCondition/Details'
import { getDetail } from '@/services/cp-manager/sub-contract-condition'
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
        conditionNo: ruleNo,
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
        {details && (
          <View
            {...this.props}
            goto={goto}
            details={details}
            type={type}
            eventPointWrite={eventPointWrite}
          ></View>
        )}
      </div>
    )
  }
}
export default Index
