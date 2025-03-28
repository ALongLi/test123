import './index.scss'
const FlowDescView = ({ relatedTypes, typeEnumRef }) => {

  return (
    <div className='df aic'>
      <div>节点类型：</div>
      <div className='df aic' style={{ maxWidth: '70vw', flexWrap: 'wrap' }}>
        {relatedTypes.map(item => {
          return <div key={item} className="base_contain" style={{ borderLeftColor: typeEnumRef?.current?.bloodConfigData?.[item].color|| '#d9d9d9'}}>
            {typeEnumRef?.current?.nodeTypeSelect?.[item]?.text}
          </div>
        })}
      </div>
    </div>
  )
}

export default FlowDescView