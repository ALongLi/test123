/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import View from '@/views/cp-manager/DataMerge/DetailsView'
import { getDetail } from '@/services/cp-manager/data-merge'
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
        mergeDataNo: ruleNo,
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
    const { goto } = this.props
    const { details, ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <View
            goto={goto}
            details={details}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            type={'view'}></View>
        )}
      </div>
    )
  }
}
export default Index
