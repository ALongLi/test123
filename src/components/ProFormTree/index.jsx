import { Badge, Checkbox, Col, Row, Tag, Tooltip, Tree } from 'antd'
import React from 'react'

const getAllIds = (tree) =>
  tree.flatMap((node) => [node.code, ...(node.children ? getAllIds(node.children) : [])])

const typeMap = {
  MODULE: '模块',
  MENU: '菜单',
  BUTTON: '操作',
}
export default function ProFormTree({ onChange, value, treeData }) {
  console.log('value', value)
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
                setExpandedKeys(treeData.map((item) => item.code))
              } else {
                setExpandedKeys([])
              }
            }}>
            展开/收起
          </Checkbox>
        </Col>
        {/* <Col span={8}>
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
        </Col> */}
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
        blockNode
        titleRender={({ zhName, code, type, ...rest }) => {
          return (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Tooltip title={code}>
                  <span>{zhName}</span>
                </Tooltip>
                <div>
                  <span className="ant-tree-title-badge" style={{ marginRight: '20px !important' }}>
                    <Badge color={'green'} />
                  </span>
                  <Tag color="blue">{typeMap[type]}</Tag>
                </div>
              </div>
            </>
          )
        }}
        fieldNames={{
          title: 'zhName',
          key: 'code',
          // children: 'children',
        }}
        treeData={treeData}
      />
    </>
  )
}
