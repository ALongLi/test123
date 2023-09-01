/*
 * @Author: zhenwangYang
 * @Date: 2023-4-4
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 后台配置
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/SceneManage/Admin'
import { sceneSettingDetail } from '@/services/cp-manager'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    let details = {}
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    if (ruleNo) {
      let res = await sceneSettingDetail({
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
    const { details, type } = this.state
    const {
      userInfo: { roles },
      goto,
    } = this.props
    return (
      <div className="main-con">
        {details && (
          <View goto={goto} details={details} type={type} roles={roles} {...this.props}></View>
        )}
      </div>
    )
  }
}
export default Index
