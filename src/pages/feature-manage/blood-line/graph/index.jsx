import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import BloodGraph from '@/views/blood-graph'
import { getNodeTypeSelectList, getGraphNodeTypeSelectList } from '@/services/blood-line'
import { getQConfig } from '@/services/common'

@MyHocPage
class Index extends BasePage {
  //   static menuRule = [] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount(ctx) {
    const nodeTypeData = await getNodeTypeSelectList(ctx) //所有节点类型枚举
    let nodeTypeSelect = nodeTypeData.code === '0' ? nodeTypeData.body : []
    const selectNodeTypeData = await getGraphNodeTypeSelectList(ctx) // 下拉框节点类型枚举
    let graphNodeTypeEnum = selectNodeTypeData.code === '0' ? selectNodeTypeData.body : []
    //节点的类型、颜色、跳链等
    const { code, data } = await getQConfig('bloodConfigData', 'properties')
    this.setState({
      ...this.state,
      nodeTypeSelect,
      graphNodeTypeEnum,
      bloodConfigData: JSON.parse(data?.allNodeType || '{}') || {},
    })
  }

  render() {
    const { nodeTypeSelect = [], graphNodeTypeEnum = [], bloodConfigData } = this.state
    return (
      <div className="main-con">
        <BloodGraph
          nodeTypeSelect={nodeTypeSelect}
          graphNodeTypeEnum={graphNodeTypeEnum}
          bloodConfigData={bloodConfigData}
        />
      </div>
    )
  }
}

export default Index
