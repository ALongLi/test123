/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 场景管理-基础信息
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/SceneManage/Details'
import { basicInfoDetail } from '@/services/cp-manager'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    let details = { isDefaultScenes: false, ruleNo, ruleVersion }
    if (ruleNo) {
      let res = await basicInfoDetail({
        sceneCode: ruleNo,
        sceneVersion: ruleVersion,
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
            eventPointWrite={eventPointWrite}></View>
        )}
      </div>
    )
  }
}
export default Index
