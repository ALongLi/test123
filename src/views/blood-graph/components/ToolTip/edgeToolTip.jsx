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

      const sourceLink = getDetailLink(typeEnumRef.current.bloodConfigData, sourceType, sourceNo)
      const targetLink = getDetailLink(typeEnumRef.current.bloodConfigData, targetType, targetNo)

      const sourceText = `${typeEnumRef.current?.nodeTypeSelect?.[sourceType]?.text}(${sourceNo})`
      const targetText = `${typeEnumRef.current?.nodeTypeSelect?.[targetType]?.text}(${targetNo})`

      const sourceHtml = sourceLink
        ? `<a href="${sourceLink}" target="_blank" style="word-break: break-all">${sourceText}</a>`
        : `<span style="word-break: break-all">${sourceText}</span>`

      const targetHtml = targetLink
        ? `<a href="${targetLink}" target="_blank" style="word-break: break-all">${targetText}</a>`
        : `<span style="word-break: break-all">${targetText}</span>`
      return `
        <div>
          <div>source节点：${sourceHtml}</div>
          <div>target节点：${targetHtml}</div>
        </div>
      `
    }

  })

  return edgeToolTip
}