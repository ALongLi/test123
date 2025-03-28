import { Tooltip } from '@antv/g6'
import { getDetailLink } from './nodeToolTip'

export function customizedEdgeToolTip(typeEnumRef) {

  const edgeToolTip = new Tooltip({
    itemTypes: ['edge'], //作用的类型=>边的提示
    offsetX: 0,         // 向右偏移 
    offsetY: -120,        // 向上偏移 
    getContent: e => {
      const model = e.item.getModel()
      const { source, target } = model
      const [sourceType, sourceNo] = source.split('|')
      const [targetType, targetNo] = target.split('|')
      return `
        <div>
          <div>source节点：<a href="${getDetailLink(typeEnumRef.current.bloodConfigData,sourceType, sourceNo)}" target="_blank" style="word-break: break-all">${typeEnumRef.current?.nodeTypeSelect?.[sourceType]?.text}(${sourceNo})</a></div>
          <div>target节点：<a href="${getDetailLink(typeEnumRef.current.bloodConfigData,targetType, targetNo)}" target="_blank" style="word-break: break-all">${typeEnumRef.current?.nodeTypeSelect?.[targetType]?.text}(${targetNo})</a></div>
        </div>
      `;
    }

  })

  return edgeToolTip
}