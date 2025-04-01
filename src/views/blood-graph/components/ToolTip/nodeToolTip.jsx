import { Tooltip } from '@antv/g6'

export const getDetailLink = (ruleTypeEnum, ruleType, ruleNo = '') => {
  let link = ruleTypeEnum[ruleType]?.link
  if (link?.length == 0) return '' //部分节点没有跳链

  let noDetailArr = ['attribute']
  if (noDetailArr.includes(ruleType)) { //没有详情页，直接跳转列表页
    return link
  }
  if (ruleType === 'scene') {
    return `${link}/details?sceneCode=${ruleNo}&type=view`
  }
  return `${link}/detailsView?ruleNo=${ruleNo}`
}

export const getToolTipDetail = (typeEnumRef, modelItem) => {
  const { id, nodeName, nodeType: type, epNos } = modelItem.getModel()
  const ruleNo = id.split('|')[1]
  const linkToUrl = getDetailLink(typeEnumRef?.current?.bloodConfigData, type, ruleNo)
  const currentNodeInfoHtml = linkToUrl.length != 0 ?
    `<div style="display:flex">
      <div style="flex-shrink: 0;width:90px;text-align:right;"> 当前节点： </div>
      <a key="view" href="${linkToUrl}" target="_blank">
        ${typeEnumRef.current?.nodeTypeSelect?.[type].text}(${nodeName})
      </a>
    </div>`:
    `<div style="display:flex">
    <div style="flex-shrink: 0;width:90px;text-align:right;"> 当前节点： </div>
      ${typeEnumRef.current?.nodeTypeSelect?.[type].text}(${nodeName})
  </div>`

  // 找到节点的依赖节点(父)、子节点(子)
  let sourceNodes = modelItem.getNeighbors('source')
  sourceNodes = sourceNodes?.map(item => {
    const node = item.getModel()
    const { id, nodeName: innerNo } = node
    const [innerType, ruleNo] = id.split('|')
    const linkUrl = getDetailLink(typeEnumRef.current.bloodConfigData, innerType, ruleNo)
    return linkUrl.length != 0 ?
      `<div><a href="${linkUrl}" target="_blank" style="word-break: break-all">${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</a></div>` :
      `<div>${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</div>`
  }).join('') || '无'


  let targetNodes = modelItem.getNeighbors('target')
  targetNodes = targetNodes?.map(item => {
    const node = item.getModel()
    const { id, nodeName: innerNo } = node
    const [innerType, ruleNo] = id.split('|')
    const linkUrl = getDetailLink(typeEnumRef.current.bloodConfigData, innerType, ruleNo)
    return linkUrl.length != 0 ?
      `<div><a href="${linkUrl}" target="_blank" style="word-break: break-all">${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</a></div>` :
      `<div>${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</div>`
  }).join('') || '无'

  const epNosHtml = epNos.map(item => {
    return `<div>${item}</div>`
  }).join('') || '无'


const innerHTML = `
  <div style="max-width:400px">
    ${currentNodeInfoHtml}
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
    <div style="display:flex">
      <div style="flex-shrink: 0;width:90px;text-align:right;white-space: nowrap"> epNos： </div>
      <div>
        ${epNosHtml}
      </div>
    </div>
  </div>
  `

return innerHTML
}


//内置的组件的坐标有问题，暂时不用，自己手写一个
// export function customizedToolTip(typeEnumRef) {

//   const customizedToolTip = new Tooltip({
//     itemTypes: ['node'],
//     className: 'blood_graph_tips_container',
//     getContent: (e) => {
//       const outDiv = document.createElement('div')
//       const node = e.item.getModel()
//       const { id, nodeName } = node
//       const [type, ruleNo] = id.split('|')
//       const linkToUrl = getDetailLink(typeEnumRef.current.bloodConfigData, type, ruleNo)
//       const currentNodeInfoHtml = linkToUrl.length != 0 ?
//         `<div style="display:flex">
//           <div style="flex-shrink: 0;width:90px;text-align:right;"> 当前节点： </div>
//           <a key="view" href="${linkToUrl}" target="_blank">
//             ${typeEnumRef.current?.nodeTypeSelect?.[type].text}(${nodeName})
//           </a>
//         </div>`:
//         `<div style="display:flex">
//         <div style="flex-shrink: 0;width:90px;text-align:right;"> 当前节点： </div>
//           ${typeEnumRef.current?.nodeTypeSelect?.[type].text}(${nodeName})
//       </div>`

//       // 找到节点的依赖节点(父)、子节点(子)
//       let sourceNodes = e.item.getNeighbors('source')
//       sourceNodes = sourceNodes?.map(item => {
//         const node = item.getModel()
//         const { id, nodeName: innerNo } = node
//         const [innerType, ruleNo] = id.split('|')
//         const linkUrl = getDetailLink(typeEnumRef.current.bloodConfigData, innerType, ruleNo)
//         return linkUrl.length != 0 ?
//           `<div><a href="${linkUrl}" target="_blank" style="word-break: break-all">${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</a></div>` :
//           `<div>${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</div>`
//       }).join('') || '无'


//       let targetNodes = e.item.getNeighbors('target')
//       targetNodes = targetNodes?.map(item => {
//         const node = item.getModel()
//         const { id, nodeName: innerNo } = node
//         const [innerType, ruleNo] = id.split('|')
//         const linkUrl = getDetailLink(typeEnumRef.current.bloodConfigData, innerType, ruleNo)
//         return linkUrl.length != 0 ?
//           `<div><a href="${linkUrl}" target="_blank" style="word-break: break-all">${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</a></div>` :
//           `<div>${typeEnumRef.current.nodeTypeSelect[innerType]?.text}(${innerNo})</div>`
//       }).join('') || '无'


//       outDiv.innerHTML = `
//       <div style="max-width:400px">
//         ${currentNodeInfoHtml}
//         <div style="display:flex">
//           <div style="flex-shrink: 0;width:90px;text-align:right;white-space: nowrap"> 依赖节点： </div>
//           <div>
//             ${sourceNodes}
//           </div>
//         </div>
//         <div style="display:flex">
//           <div style="flex-shrink: 0;width:90px;text-align:right;white-space: nowrap"> 被依赖节点： </div>
//           <div>
//             ${targetNodes}
//           </div>
//         </div>
//       </div>
//       `
//       return outDiv
//     },
//   })


//   return customizedToolTip

// }
