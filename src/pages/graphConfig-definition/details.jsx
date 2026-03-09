/*
 * @Author: binbinyu
 * @Date: 2026-01-16
 * @LastEditTime: 2026-01-16
 * @LastEditors: binbinyu
 * @Description: 图配置服务详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/graph-definition/detail'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_graph_config:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles} query={this.props.query} />
      </div>
    )
  }
}

export default Index
