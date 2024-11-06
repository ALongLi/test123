/*
 * @Author: binbinyu
 * @Date: 2024-11-06 16:36:01
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-06 17:00:54
 * @FilePath: \cloudweb\src\pages\wide-table\index.jsx
 * @Description: 实时宽表特征
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */

import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/DecisionTable'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles}/>
      </div>
    )
  }
}
export default Index
