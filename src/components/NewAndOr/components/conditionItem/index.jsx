import { Input, Select } from 'antd'
import { PlusCircleOutlined, CopyOutlined, DeleteOutlined } from '@ant-design/icons'
import './index.ctc.css'
import './index.scss'
export default function Index(props) {
  const { value, groupIndex, index, add, del } = props
  return (
    <div className="conditionItem mb10">
      <span className="bgc1162e6 dib br3 w40 cffffff mr10 tac">{index+1}A</span>
      <Select
        style={{ width: 200 }}
        defaultValue={value.leftValue}
        options={[
          {
            value: 'feature1',
            label: '特征1',
          },
          {
            value: 'feature2',
            label: '特征2',
          },
        ]}
      />
      <Select
        style={{ width: 200 }}
        defaultValue={value.operator}
        options={[
          {
            value: 'eq',
            label: '等于',
          },
          {
            value: 'greater',
            label: '大于',
          },
          {
            value: 'less',
            label: '小于',
          },
        ]}
      />
      <Input className="w200" defaultValue={value.rightValue} />
      <a
        onClick={() => {
          add(groupIndex, index)
        }}>
        <PlusCircleOutlined className="fs16 mr5 ml5" />
      </a>
      <a
        onClick={() => {
          del(groupIndex, index)
        }}>
        <DeleteOutlined className="fs16" />
      </a>
    </div>
  )
}
