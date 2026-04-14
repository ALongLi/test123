/*
 * @Author: binbinyu
 * @Date: 2026-03-11 10:11:26
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-03-18 16:37:47
 * @FilePath: \cloudweb\src\pages\user-profile\tag-manage\details.jsx
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import DetailForm from '@/views/UserProfile/TagManage/Details'
import { getTagDetail } from '@/services/profile/tag-manage'
import { message } from 'antd'

@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  state = {}
  async componentDidMount() {
    const query = this.props?.query || {}
    const { name, type, version, status } = query
    let details = {}
    if (name) {
      let res = await getTagDetail({ name, version })
      if (res.code === '0') {
        details = res.data
      }else{
        message.error(res.message || '获取详情失败')
      }
    }
    this.setState({
      details,
      query,
      type,
      status
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto
    } = this.props
    const { details, query, type, status } = this.state
    const { version } = query || {}
    return (
      <div className="main-con">  
        <DetailForm goto={goto} roles={roles} type={type} details={details} version={version} status={status} />
      </div>
    )
  }
}
export default Index