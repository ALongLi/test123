/*
 * @Author: ziqian.wang
 * @Date: 2022-2-24
 * @LastEditTime: 2022-2-24
 * @LastEditors: ziqian.wang
 * @Description: 血缘关系列表
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/blood-line'
import { getNodeTypeSelectList, getGraphNodeTypeSelectList } from '@/services/blood-line'
@MyHocPage
class Index extends BasePage {
  //   static menuRule = [] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount(ctx) {
    const nodeTypeData = await getNodeTypeSelectList(ctx) //列表里的所有节点类型
    let allNodeTypeEnum = nodeTypeData.code === '0' ? nodeTypeData.body : []
    const selectNodeTypeData = await getGraphNodeTypeSelectList(ctx) // 下拉框节点类型枚举(少于上民安的所有节点类型)
    let nodeTypeSelect = selectNodeTypeData.code === '0' ? selectNodeTypeData.body : []
    this.setState({ ...this.state, nodeTypeSelect, allNodeTypeEnum })
  }

  render() {
    const { nodeTypeSelect = [], allNodeTypeEnum = [] } = this.state

    return (
      <div className="main-con">
        {<TableList {...this.props} nodeTypeSelect={nodeTypeSelect} allNodeTypeEnum={allNodeTypeEnum}></TableList>}
      </div>
    )
  }
}

export default Index
