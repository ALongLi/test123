import { ruleTypeEnum, NODE_TYPE_COLORS } from '@/utils/common'
import './index.scss'
const FlowDescView = ({ relatedTypes, typeEnumRef }) => {

  return (
    <div className='df aic'>
      <div>节点类型：</div>
      <div className='df aic' style={{ maxWidth: '70vw', flexWrap: 'wrap' }}>
        {relatedTypes.map(item => {
          return <div key={item} className="base_contain" style={{ borderLeftColor: NODE_TYPE_COLORS?.[item] }}>
            {typeEnumRef?.current?.[item]?.text}
          </div>
        })}
      </div>
    </div>
  )
}

export default FlowDescView