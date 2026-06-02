import './index.scss'
import { Tooltip } from 'antd'
const FlowDescView = ({
  relatedTypes,
  typeEnumRef,
  highlightTypeNode,
  selectedType,
  bloodConfigData,
  hideTypeItem,
}) => {
  return (
    <div className="flex items-center">
      <div>节点类型：</div>
      <div className="flex items-center" style={{ flexWrap: 'wrap', maxWidth: '70vw' }}>
        {relatedTypes?.map((item) => {
          return (
            <Tooltip title="单击高亮同类节点，双击启/禁用同类节点" color="blue" key={item.typeCode}>
              <div
                key={item.typeCode}
                className="base_contain"
                style={{
                  borderLeftColor: bloodConfigData?.[item.typeCode]?.color || '#d9d9d9',
                  backgroundColor: selectedType === item.typeCode ? '#FFE4E1' : '#fff',
                }}
                onClick={() => {
                  highlightTypeNode(item.typeCode)
                }}
                onDoubleClick={() => {
                  // hideTypeItem(item)
                }}>
                {item.typeDesc}
              </div>
            </Tooltip>
          )
        })}
      </div>
    </div>
  )
}

export default FlowDescView
