/*
 * @Author: binbinyu
 * @Date: 2026-02-02
 * @LastEditTime: 2026-02-02
 * @LastEditors: binbinyu
 * @Description: 图配置服务详情查看
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/graph-definition/detailView'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_graph_config:view'] //菜单权限所用字段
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
