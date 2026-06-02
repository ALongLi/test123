import './index.scss'
import { Tooltip } from 'antd'
// import './index.ctc.css'
const FlowDescView = ({
  relatedTypes,
  typeEnumRef,
  highlightTypeNode,
  selectedType,
  hideTypeItem,
}) => {
  return (
    <div className="flex items-center">
      <div>节点类型：</div>
      <div className="flex items-center" style={{ flexWrap: 'wrap', maxWidth: '70vw' }}>
        {Object.keys(relatedTypes).map((item) => {
          return (
            <Tooltip title="单击高亮同类节点，双击启/禁用同类节点" color="blue" key={item}>
              <div
                key={item}
                className="base_contain"
                style={{
                  borderLeftColor:
                    typeEnumRef?.current?.bloodConfigData?.[item]?.color || '#d9d9d9',
                  backgroundColor: selectedType === item ? '#FFE4E1' : '#fff',
                }}
                onClick={() => {
                  highlightTypeNode(item)
                }}
                onDoubleClick={() => {
                  hideTypeItem(item)
                }}>
                {typeEnumRef?.current?.nodeTypeSelect?.[item]?.text}
                {relatedTypes[item].isShow == false ? '(禁用)' : ''}
              </div>
            </Tooltip>
          )
        })}
      </div>
    </div>
  )
}

export default FlowDescView
