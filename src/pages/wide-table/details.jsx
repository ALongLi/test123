/*
 * @Author: binbinyu
 * @Date: 2024-11-11 11:02:17
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-18 15:02:40
 * @FilePath: \cloudweb\src\pages\wide-table\details.jsx
 * @Description: 宽表详情页 新建/编辑
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */

import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/views/wide-table/Detail'

import { v4 as uuidv4 } from 'uuid'
import { detail } from '@/services/wide-table'
@MyHocPage
class Index extends BasePage {
  
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = {}
    if (ruleNo) {
      let res = await detail({
        wideTableName: ruleNo,
        version: ruleVersion ? ruleVersion : undefined,
      })
      if (res.code === '0') {
        res.body.inputParams = res.body.inputParams.map((item)=>({...item,id:uuidv4()}))
        res.body.outputParams = res.body.outputParams.map((item)=>({...item,id:uuidv4()}))
        details = res.body
      }
    }
    this.setState({
      type,
      details,
    })
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, details } = this.state
    return (
      <div className="main-con">
        {details && <TableList goto={this.props.goto} roles={roles} type={type} details={details} />}
      </div>
    )
  }
}

export default Index
