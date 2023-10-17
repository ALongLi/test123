/*
 * @Author: zhenwangYang
 * @Date: 2022-4-6
 * @LastEditTime: 2022-4-26
 * @LastEditors: zhenwangYang
 * @Description: counter
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/counter/Query'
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
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details } = this.state
    return (
      <div className="main-con">
        {details && <TableList goto={goto} roles={roles} details={details}></TableList>}
      </div>
    )
  }
}

export default Index
