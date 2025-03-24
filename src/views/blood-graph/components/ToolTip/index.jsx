import { Tooltip } from '@antv/g6'
import { getDetailLink } from '@/utils/common'
import './index.scss'

export function customizedToolTip() {
  console.log('所有血缘类型', getDetailLink)

  const customizedToolTip = new Tooltip({
    itemTypes: ['node'],
    className: 'blood_graph_tips_container',
    fixToNode: [0, 0], // 关键：锚点定位到节点右侧中间 (基于BBox)
    offsetX: 100,         // 向右偏移 10px
    offsetY: -120,        // 向上偏移 10px
    getContent: (e) => {
      const outDiv = document.createElement('div')
      const node = e.item.getModel()
      const { id } = node
      const [type, ruleNo] = id.split('|')
      // 找到节点的依赖节点(父)、子节点(子)
      let sourceNodes = e.item.getNeighbors('source')
      sourceNodes = sourceNodes?.map(item => {
        const [innerType, innerNo] = item.getModel().id.split('|')
        return `<a href="${getDetailLink(innerType, innerNo)}" style="word-break: break-all">${item.getModel().id}</a>`
      }).join('、') || '无'


      let targetNodes = e.item.getNeighbors('target')
      targetNodes = targetNodes?.map(item => {
        const [innerType, innerNo] = item.getModel().id.split('|')
        return `<a href="${getDetailLink(innerType, innerNo)}" style="word-break: break-all">${item.getModel().id}</a>`
      }).join('、') || '无'


      outDiv.innerHTML = `
      <div style="max-width:400px">
        <div style="display:flex">
          <div style="flex-shrink: 0;width:90px;text-align:right;"> 当前节点： </div>
          <a key="view" href='${getDetailLink(type, ruleNo)}'>
            ${id}
          </a>
        </div>
        <div style="display:flex">
          <div style="flex-shrink: 0;width:90px;text-align:right;white-space: nowrap"> 依赖节点： </div>
          <div>
            ${sourceNodes}
          </div>
        </div>
        <div style="display:flex">
          <div style="flex-shrink: 0;width:90px;text-align:right;white-space: nowrap"> 被依赖节点： </div>
          <div>
            ${targetNodes}
          </div>
        </div>
      </div>
      `
      return outDiv
    },
  })

  return customizedToolTip

}
