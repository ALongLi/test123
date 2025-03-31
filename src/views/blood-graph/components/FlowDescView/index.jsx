import { highlight } from '@antv/x6/lib/registry/filter/highlight'
import './index.scss'
const FlowDescView = ({ graphInstance, relatedTypes, typeEnumRef, highlightTypeNode, selectedType }) => {


  return (
    <div className='df aic'>
      <div>节点类型：</div>
      <div className='df aic' style={{ maxWidth: '70vw', flexWrap: 'wrap',justifyContent:'flex-end' }}>
        {relatedTypes.map(item => {
          return <div
            key={item}
            className="base_contain"
            style={{
              borderLeftColor: typeEnumRef?.current?.bloodConfigData?.[item].color || '#d9d9d9',
              backgroundColor: selectedType === item ? '#FFE4E1' : '#fff',
            }}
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