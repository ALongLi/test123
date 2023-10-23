/*
 * @Author: binbinYu
 * @Date: 2023-10-20
 * @LastEditTime: 2022-10-20
 * @LastEditors: binbinYu
 * @Description: 属性监控菜单页
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/fact-monitor/definition'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '属性监控|风控决策引擎'
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
    } = this.props
    console.log(" this.props--", this.props)
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征</h3> */}
        <TableList {...this.props} roles={roles} eventPoint={eventPoint}></TableList>
      </div>
    )
  }
}

export default Index
