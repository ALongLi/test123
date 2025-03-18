/*
 * @Author: ziqian.wang
 * @Date: 2022-2-24
 * @LastEditTime: 2022-2-24
 * @LastEditors: ziqian.wang
 * @Description: 血缘关系列表
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import BloodGraph from '@/views/blood-graph'
import { getNodeTypeSelectList } from '@/services/blood-line'
@MyHocPage
class Index extends BasePage {
  //   static menuRule = [] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount(ctx) {
    const nodeTypeData = await getNodeTypeSelectList(ctx)
    let nodeTypeSelect = nodeTypeData.code === '0' ? nodeTypeData.body : []
    this.setState({ ...this.state, nodeTypeSelect })
  }

  render() {
    const { nodeTypeSelect = [] } = this.state

    return (
      <div className="main-con">
        <BloodGraph nodeTypeSelect={nodeTypeSelect} />
      </div>
    )
  }
}

export default Index
