/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/contract/contract-scene/DetailsView'
import { getDetail } from '@/services/business-contract/bizScene'
@MyHocPage
class Index extends Component {
  static menuRule = ['B00000273'] //菜单权限所用字段
  state = {}
  async componentDidMount() {
    const query = this.props?.query || {}
    const { ruleNo,ruleVersion='' } = query
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        configNo:ruleNo,
        version:ruleVersion
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      query,
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details, query } = this.state
    return (
      <div className="main-con">
        {details && (
          <DetailsView goto={goto} roles={roles} query={query} details={details}></DetailsView>
        )}
      </div>
    )
  }
}

export default Index
