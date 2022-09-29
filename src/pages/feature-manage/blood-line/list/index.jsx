/*
 * @Author: ziqian.wang
 * @Date: 2022-2-24
 * @LastEditTime: 2022-2-24
 * @LastEditors: ziqian.wang
 * @Description: 血缘
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/blood-line'
import { getNodeTypeSelectList } from '@/services/blood-line'
@MyHocPage
class Index extends BasePage {
  //   static menuRule = [] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '血缘关系|风控决策引擎'
    const query = ctx.query || {}
    const nodeTypeData = await getNodeTypeSelectList(ctx)
    let nodeTypeSelect = nodeTypeData.code === '0' ? nodeTypeData.body : []
    return {
      title,
      query,
      nodeTypeSelect,
    }
  }

  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { query, nodeTypeSelect = [] } = this.state

    return (
      <div className="main-con">
        <h3 className="main-title">血缘关系</h3>

        {<TableList goto={goto} query={query} nodeTypeSelect={nodeTypeSelect}></TableList>}
      </div>
    )
  }
}

export default Index
