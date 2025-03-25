import { ruleTypeEnum,NODE_TYPE_COLORS } from '@/utils/common'
import './index.scss'
const FlowDescView = ({ relatedTypes }) => {

  return (
    <div className='df aic'>
      <div>节点类型：</div>
      {relatedTypes.map(item => {
        return <div key={item} className="base_contain" style={{borderLeftColor:NODE_TYPE_COLORS?.[item]}}>
          {ruleTypeEnum[item]?.text}
        </div>
      })}
    </div>
  )
}

export default FlowDescView