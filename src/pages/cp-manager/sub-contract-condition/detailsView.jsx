/**
 * @Description: 子契约条件-查看
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/SubContractCondition/DetailsView'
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
        selectorNo: ruleNo,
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
    const { goto, eventPointWrite, userInfo } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && (
          <View
            goto={goto}
            details={details}
            eventPointWrite={eventPointWrite}
            roles={userInfo?.roles}
          />
        )}
      </div>
    )
  }
}
export default Index
