import React, { useState } from 'react'
import { Card, Row, Col, Select, Input, Table, Space, Button } from 'antd'
import EditableTree from '../EditTree'
import styles from './index.module.scss'

const treeData = [
  {
    nodeName: 'order',
    id: 'order', // unique id, required
    nameEditable: false, // 控制节点名是否可编辑 默认值都是为true
    valueEditable: false, // 树形控制节点值是否可编辑 默认值都是为true
    nodeDeletable: true, // 控制节点是否可以删除  默认值都是为true
    nodeValue: [
      {
        nodeName: 'orderid',
        isInEdit: false, // 表明当前节点是否处于编辑状态 处于编辑状态时显示输入框，否则显示文字，当点击文字时当前节点变成编辑状态
        id: '参数描述',
        valueEditable: false,
        nodeValue: [
          {
            nodeName: '录入字段',
            id: '出版者名称',
            nodeValue: '测试',
            nameEditable: false,
            nodeDeletable: false,
          },
          {
            nodeName: '字段类型',
            id: '出版者地',
            valueEditable: true,
            nameEditable: false,
            nodeDeletable: false,
            nodeValue: 'string',
          },
          {
            nodeName: '是否必填',
            id: '是否必填',
            valueEditable: true,
            nameEditable: false,
            nodeDeletable: false,
            nodeValue: '是',
          },
          {
            nodeName: '描述',
            id: '描述',
            valueEditable: true,
            nodeValue: '测试',
            nameEditable: false,
            nodeDeletable: false,
          },
          {
            nodeName: '是否是搜索词',
            id: '是否是搜索词',
            valueEditable: true,
            nodeValue: '是',
            nameEditable: false,
            nodeDeletable: false,
          },
        ],
      },
    ],
  },
]
const { Option } = Select
const ParamInfo = (props) => {
  const { title, onDataChange } = props
  const [dataSource, setDataSource] = useState([])
  const paramColumns = [
    {
      title: '属性分类',
      dataIndex: '',
    },
    {
      title: '属性名称',
      dataIndex: '',
    },
    {
      title: '属性类型',
      dataIndex: '',
    },
    {
      title: '属性备注',
      dataIndex: '',
    },
  ]
  return (
    <Card title={title} className="mb20">
      <Row gutter={16}>
        <Col span={8}>
          <div className={styles.cpDetails_L}>
            <div className={styles.cpForm}>
              <Space>
                <span>关键词模糊搜索:</span>
                <Select showSearch style={{ width: 150 }}></Select>
                <Button type="primary">新增属性</Button>
              </Space>
            </div>
            <Table dataSource={dataSource} columns={paramColumns} bordered={true}></Table>
          </div>
        </Col>
        <Col span={16}>
          <div className={styles.cpDetails_R}>
            <EditableTree
              data={treeData}
              maxLevel={10}
              enableYaml={false}
              lang="zh_CN"
              onDataChange={onDataChange}
            />
          </div>
        </Col>
      </Row>
    </Card>
  )
}

export default ParamInfo
