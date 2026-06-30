import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/EngineSwitch/DetailsView'
import { getDetail } from '@/services/cp-manager/engine-switch'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    let details = { isDefaultScenes: false }
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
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
    const {
      userInfo: { roles },
      goto,
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && <View goto={goto} details={details} type={'view'} roles={roles}
          eventPointRead={eventPointRead} eventPointWrite={eventPointWrite}
          readOnly={true}></View>}
      </div>
    )
  }
}
export default Index
