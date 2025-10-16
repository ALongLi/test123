/**
 * 血缘关系 列表页
 *
 */
// import { SelectView } from '@/components/index'
import { getBloodLine, queryAssociateFlow } from '@/services/blood-line'
import { getEnumMap, getEnumList } from '@/utils'
import { getDetailLink } from '@/utils/common'
import { Link } from 'react-router-dom'
import { Button, Col, Form, Input, Row, Select, Modal, Tree, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { ProFormSelect } from '@ant-design/pro-form'
import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import CollapseText from '@/pages/publish/report/components/CollapseText'
import './index.scss'

export default function Index(props) {
  const { query = {}, nodeTypeSelect = [], allNodeTypeEnum } = props
  const [inVos, setInVos] = useState([])
  const [outVos, setOutVos] = useState([])
  let typeEnum = getEnumMap(nodeTypeSelect, 'desc')
  let allNodeEnum = getEnumMap(allNodeTypeEnum, 'desc')
  const [currentInVos, setCurrentInVos] = useState(inVos) // 依赖 表格数据
  const [currentOutVos, setCurrentOutVos] = useState(inVos) // 被依赖 表格数据
  const [searchParams, setSearchParams] = useState(query)
  const [modalVisible, setModalVisible] = useState(false)
  const { TreeNode } = Tree
  const [bloodData, setBloodData] = useState([])
  let eventPointRiskEnum = useSelector(({ common }) => {
    return common?.eventPointRisk?.riskList
  })
  eventPointRiskEnum = getEnumList(eventPointRiskEnum, 'desc')
  useEffect(() => {
    if (searchParams?.nodeType && searchParams?.ruleNo) {
      getBloodLine(searchParams).then((response) => {
        if (response?.code === '0') {
          let { inVos: newInVos = [], outVos: newOutVos = [] } = response?.body || {}
          setInVos(newInVos)
          setOutVos(newOutVos)
          setCurrentInVos(newInVos)
          setCurrentOutVos(newOutVos)
        }
      })
    }
  }, [searchParams])
  const getRandomInt = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }
  const searchVos = useCallback((vos, setVos, params = {}) => {
    let newVos =
      params?.type && params?.type?.length > 0
        ? vos.filter((vo) => params.type.includes(vo.type))
        : vos
    setVos(newVos)
  }, [])
  const RenderTreeNodes = (data) =>
    data.map((item, index) => {
      const title = `${item.data.typeDesc}-${item.data.nodeType}-${item.data.nodeName}`
      // 判断是否需要高亮显示
      const isHighlighted = item.data.containTarget === true
      // 定义样式对象
      const nodeStyle = isHighlighted ? { backgroundColor: 'yellow', fontWeight: 'bold' } : {}

      if (item.parents) {
        return (
          <TreeNode
            title={title}
            key={`${item.key}` + '_' + getRandomInt(1, 100) + '_' + `${item.data.nodeName}`}
            style={nodeStyle}>
            {RenderTreeNodes(item.parents)}
          </TreeNode>
        )
      }
      return <TreeNode title={title} key={item.key} style={nodeStyle} />
    })
  const CustomTree = ({ data }) => <Tree defaultExpandAll>{RenderTreeNodes(data)}</Tree>

  const openBloodModal = async (type, name) => {
    console.log('type, name', type, name)
    const bloodAssociate = await queryAssociateFlow({
      nodeType: type,
      ruleNo: name,
    })
    console.log('bloodAssociate--', bloodAssociate)
    const { body } = bloodAssociate || {}
    setBloodData(body)
    setModalVisible(true)
  }

  const handleCloseModal = () => {
    setModalVisible(false)
  }

  const columns = [
    {
      title: '类别',
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: allNodeEnum,
      width: 300,
      fieldProps: {
        showSearch: true,
        mode: 'multiple',
      },
    },
    {
      title: '名称',
      dataIndex: 'name',
      hideInSearch: true,
      width: 400,
    },
    {
      // title: 'cp点',
      title: (
        <span>
          cp点
          <Tooltip title="节点基于以下接入点产生依赖">
            <QuestionCircleOutlined style={{ marginLeft: 4 }} />
          </Tooltip>
        </span>
      ),
      dataIndex: 'epNos',
      hideInSearch: true,
      width: 300,
      render: (_, { epNos }) => {
        const content = epNos?.join(',') || ''
        return content.length != 0 ? (
          <CollapseText
            content={content}
            maxLength={50}
            style={{ maxWidth: '300px', whiteSpace: 'normal', wordBreak: 'break-all' }}
          />
        ) : (
          <></>
        )
      },
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      hideInSearch: true,
      width: 300,
      render: (_, record) => {
        let arr = [
          <a
            key="view"
            target="_blank"
            href={getDetailLink(record.type, record.name)}
            rel="noreferrer">
            查看
          </a>,
          <Button
            key="nodeBlood"
            type="text"
            style={{ color: '#1890ff', padding: '0px' }}
            onClick={() => {
              const { type, name, eventPoint } = record.aliasName
              window.open(
                `/feature-manage/blood-line/list?nodeType=${type}&ruleNo=${name}&eventPoint=${
                  eventPoint ? eventPoint : ''
                }`
              )
            }}>
            查看节点血缘
          </Button>,

          ...(record?.associateFlow
            ? [
                <Button
                  key="open"
                  type="text"
                  style={{ color: '#1890ff', padding: '0px' }}
                  onClick={() => {
                    openBloodModal(record.type, record.name)
                  }}>
                  查看决策流血缘
                </Button>,
              ]
            : []),
        ]
        return arr
      },
    },
  ]

  return (
    <>
      <Form
        name="blood_line_search"
        className="ant-advanced-search-form"
        initialValues={query}
        onFinish={(params) => setSearchParams(params)}>
        <Row gutter={24}>
          <Col span={8} key="nodeTypeCol">
            <Form.Item
              name="nodeType"
              label="类别"
              rules={[
                {
                  required: true,
                  message: '请选择类别！',
                },
              ]}>
              <Select
                options={nodeTypeSelect}
                showSearch
                filterOption={(input, option) =>
                  (option?.desc ?? '').toLowerCase().includes(input.toLowerCase())
                }
                fieldNames={{
                  label: 'desc',
                  value: 'value',
                }}></Select>
              {/* <SelectView option={nodeTypeSelect}></SelectView> */}
            </Form.Item>
          </Col>
          <Col span={8} key="ruleNoCol">
            <Form.Item
              name="ruleNo"
              label="名称"
              rules={[
                {
                  required: true,
                  message: '请输入名称！',
                },
              ]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={8} key="CPNoCol">
            <Form.Item noStyle dependencies={['nodeType']}>
              {({ getFieldValue }) => {
                return (
                  getFieldValue('nodeType') === 'attribute' && (
                    <ProFormSelect
                      name="eventPoint"
                      label="接入点"
                      showSearch
                      options={eventPointRiskEnum}
                    />
                  )
                )
              }}
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} style={{ textAlign: 'center', marginTop: '20px' }}>
            <Button type="primary" htmlType="submit">
              搜索
            </Button>
          </Col>
        </Row>
      </Form>
      <ProTable
        headerTitle="依赖"
        columns={columns}
        rowKey="name"
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          filterType: 'light',
        }}
        options={{ setting: true, reload: true, density: true }}
        dataSource={currentInVos}
        onSubmit={(params) => searchVos(inVos, setCurrentInVos, params)}
      />
      <ProTable
        headerTitle="被依赖"
        columns={columns}
        rowKey="name"
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          filterType: 'light',
        }}
        options={{ setting: true, reload: true, density: true }}
        dataSource={currentOutVos}
        onSubmit={(params) => searchVos(outVos, setCurrentOutVos, params)}
      />
      <Modal title="决策流血缘关系" open={modalVisible} onCancel={handleCloseModal} footer={null}>
        <div
          style={{
            maxHeight: '60vh',
            overflow: 'auto',
            padding: '16px',
          }}>
          <CustomTree data={bloodData} />
        </div>
      </Modal>
    </>
  )
}
