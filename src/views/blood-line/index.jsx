/**
 * 血缘关系 列表页
 * 
 */
// import { SelectView } from '@/components/index'
import { getBloodLine } from '@/services/blood-line'
import { getEnumMap } from '@/utils'
import { getDetailLink } from '@/utils/common'
import { Link } from 'react-router-dom'
import { Button, Col, Form, Input, Row, Select } from 'antd'
import ProTable from '@ant-design/pro-table'
import { useCallback, useEffect, useState } from 'react'
import './index.scss'

export default function Index(props) {
  const { query = {}, nodeTypeSelect = [] } = props
  const [inVos, setInVos] = useState([])
  const [outVos, setOutVos] = useState([])
  let typeEnum = getEnumMap(nodeTypeSelect, 'desc')
  console.log({ nodeTypeSelect })
  const [currentInVos, setCurrentInVos] = useState(inVos)// 依赖 表格数据
  const [currentOutVos, setCurrentOutVos] = useState(inVos) // 被依赖 表格数据
  const [searchParams, setSearchParams] = useState(query)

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

  const searchVos = useCallback((vos, setVos, params = {}) => {
    let newVos =
      params?.type && params?.type?.length > 0
        ? vos.filter((vo) => params.type.includes(vo.type))
        : vos
    setVos(newVos)
  }, [])

  const columns = [
    {
      title: '类别',
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: typeEnum,
      width: 400,
      fieldProps: {
        showSearch: true,
        mode: 'multiple',
      },
    },
    {
      title: '名称',
      dataIndex: 'name',
      hideInSearch: true,
      width: 600,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      hideInSearch: true,
      width: 300,
      render: (_, record) => {
        let arr = [
          <Link key="view" to={getDetailLink(record.type, record.name)}>
            <a target="_blank">查看</a>
          </Link>,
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
          pageSize: 10,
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
          pageSize: 10,
        }}
        search={{
          filterType: 'light',
        }}
        options={{ setting: true, reload: true, density: true }}
        dataSource={currentOutVos}
        onSubmit={(params) => searchVos(outVos, setCurrentOutVos, params)}
      />
    </>
  )
}
