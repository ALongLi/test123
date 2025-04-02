import { Tooltip } from '@antv/g6'
import { getDetailLink } from './nodeToolTip'

export function customizedEdgeToolTip(typeEnumRef) {

  const edgeToolTip = new Tooltip({
    itemTypes: ['edge'], //作用的类型=>边的提示
    offsetX: 0,         // 向右偏移 
    offsetY: -120,        // 向上偏移 
    getContent: e => {
      const model = e.item.getModel()
      const { source, target, epNos, strongReference } = model
      const sourceModel = edgeToolTip.graph.findById(source).getModel()
      const targetModel = edgeToolTip.graph.findById(target).getModel()
      const sourceType = sourceModel.sourceType
      const targetType = targetModel.sourceType
      const sourceText = sourceModel.nodeName
      const targetText = targetModel.nodeName
      const sourceNo = source.split('|')[1]
      const targetNo = target.split('|')[1]

      const sourceLink = getDetailLink(typeEnumRef.current.bloodConfigData, sourceType, sourceNo)
      const targetLink = getDetailLink(typeEnumRef.current.bloodConfigData, targetType, targetNo)

      const sourceHtml = `<span style="word-break: break-all">${sourceText}</span>`
      const targetHtml = `<span style="word-break: break-all">${targetText}</span>`

      return `
        <div>
          <div>source节点：${sourceHtml}</div>
          <div>target节点：${targetHtml}</div>
          <div>关联CP点：${epNos.join('、')}</div>
        </div>
      `
    }

  })

  return edgeToolTip
}