import { Checkbox, Col, Row, Tree } from 'antd'
import React from 'react'

const getAllIds = (tree) =>
  tree.flatMap((node) => [node.id, ...(node.children ? getAllIds(node.children) : [])])
export default function ProFormTree({ onChange, value, treeData }) {
  const [expandedKeys, setExpandedKeys] = React.useState([])
  // const [checkedKeys, setCheckedKeys] = React.useState(() => res.data.checkedKeys)
  const onSelect = (selectedKeys, info) => {
    console.log('selected', selectedKeys, info)
  }

  const onCheck = (checkedKeys, info) => {
    console.log('onCheck', checkedKeys, info)
    onChange(checkedKeys)
  }
  return (
    <>
      <Row>
        <Col span={8}>
          <Checkbox
            onChange={(e) => {
              if (e.target.checked) {
                setExpandedKeys(treeData.map((item) => item.id))
              } else {
                setExpandedKeys([])
              }
            }}>
            展开/收起
          </Checkbox>
        </Col>
        <Col span={8}>
          <Checkbox
            onChange={(e) => {
              if (e.target.checked) {
                // setCheckedKeys(menus.map((item) => item.id))

                onCheck(getAllIds(treeData), {})
              } else {
                // setCheckedKeys([])
                onCheck([], {})
              }
            }}>
            全选/全不选
          </Checkbox>
        </Col>
      </Row>
      <Tree
        checkable
        // defaultExpandedKeys={expandedKeys}
        // defaultSelectedKeys={['0-0-0', '0-0-1']}
        checkedKeys={value}
        expandedKeys={expandedKeys}
        onExpand={(expandedKeys) => {
          setExpandedKeys(expandedKeys)
        }}
        onSelect={onSelect}
        onCheck={onCheck}
        fieldNames={{
          // title: 'label',
          key: 'id',
          // children: 'children',
        }}
        treeData={treeData}
      />
    </>
  )
}
