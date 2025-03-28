import { highlight } from '@antv/x6/lib/registry/filter/highlight'
import './index.scss'
const FlowDescView = ({ graphInstance,relatedTypes, typeEnumRef ,highlightTypeNode}) => {

  // const highlightTypeNode = (targetType) => {
  //   console.log('111', targetType)
  //   // 遍历找出同种类型的节点
  //   const filteredNodeIdArr = []
  //   graphData.nodes.map(item => {
  //     const type = item.id.split('|')[0]
  //     if (type == targetType) {
  //       filteredNodeIdArr.push(item.id)
  //       graphInstance.current.setItemState(item, 'selected', true)
  //     }
  //   })

  // }

  return (
    <div className='df aic'>
      <div>节点类型：</div>
      <div className='df aic' style={{ maxWidth: '70vw', flexWrap: 'wrap' }}>
        {relatedTypes.map(item => {
          return <div
            key={item}
            className="base_contain"
            style={{ borderLeftColor: typeEnumRef?.current?.bloodConfigData?.[item].color || '#d9d9d9' }}
            onClick={(() => {
              highlightTypeNode(item)
            })}
          >
            {typeEnumRef?.current?.nodeTypeSelect?.[item]?.text}
          </div>
        })}
      </div>
    </div>
  )
}

export default FlowDescView