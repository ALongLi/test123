import { Tooltip } from '@antv/g6'

export function customizedToolTip(typeEnum) {
  debugger
  console.log('所有血缘类型', typeEnum)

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
      outDiv.innerHTML = `
      <div>
        <div>当前节点：<a href=''>${id}</a></div>
        <div>依赖节点:</div>
        <div>被依赖节点:</div>
      </div>
      `
      return outDiv
    },
  })

  return customizedToolTip

}
