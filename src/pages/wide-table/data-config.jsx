/*
 * @Author: binbinyu
 * @Date: 2024-11-11 11:06:55
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-21 17:48:07
 * @FilePath: \cloudweb\src\pages\wide-table\data-config.jsx
 * @Description: 实时宽表 数据内容
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved.
 */

import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/wide-table/DataConfig'

import { detail } from '@/services/wide-table'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  // async componentDidMount() {
  //   const title = '实时宽表|风控决策引擎'
  //   const { type = '', ruleNo = '', ruleVersion = '' } = this.props?.query || {}
  //   let details = {}
  //   if (ruleNo) {
  //     let res = await detail({
  //       wideTableName: ruleNo,
  //       version: ruleVersion ? ruleVersion : undefined,
  //     })
  //     if (res.code === '0') {
  //       details = res.body
  //     }
  //   }
  //   return {
  //     title,
  //     type,
  //     details,
  //     ruleVersion,
  //     ruleNo,
  //   }
  // }
  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await detail({
        wideTableName: ruleNo,
        version: ruleVersion ? ruleVersion : undefined,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      ruleVersion,
      ruleNo,
      type,
    })
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { details, ruleVersion, ruleNo, type } = this.state
    return (
      <div className="main-con">
        {details && (
          <DetailsView
            goto={this.props.goto}
            roles={roles}
            details={details}
            ruleVersion={ruleVersion}
            type={type}
            ruleNo={ruleNo}
          />
        )}
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { featureList } = state.common
  return { featureList }
}
export default connect(mapStateToProps)(Index)
