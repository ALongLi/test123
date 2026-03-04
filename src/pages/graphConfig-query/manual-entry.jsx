/*
 * @Author: binbinyu
 * @Date: 2026-01-19
 * @Description: 图配置服务数据人工录入
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import ManualEntry from '@/views/graph-query/manual-entry'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_graph_config:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    return (
      <div className="main-con">
        <ManualEntry goto={this.props.goto} />
      </div>
    )
  }
}

export default Index
