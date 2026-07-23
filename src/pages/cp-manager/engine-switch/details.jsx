import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/EngineSwitch/Details'
import { getDetail } from '@/services/cp-manager/engine-switch'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    let details = { isDefaultScenes: false, ruleNo, ruleVersion }
    if (ruleNo) {
      let res = await getDetail({
        ruleNo: ruleNo,
        ruleVersion: ruleVersion,
      })
      if (res.code === '0') {
        details = {
          ...details,
          ...res.body,
        }
      }
    }
    this.setState({
      details,
    })
  }
  render() {
    const { details } = this.state
    const {
      userInfo: { roles },
      goto,
      eventPointRead,
      eventPointWrite,
      query: { type = '', ruleNo, ruleVersion },
    } = this.props
    return (
      <div className="main-con">
        {details && (
          <View
            goto={goto}
            details={details}
            type={type}
            roles={roles}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
            readOnly={true}></View>
        )}
      </div>
    )
  }
}
export default Index
