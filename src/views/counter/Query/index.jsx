import React, { useRef, useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import {
  Form,
  Button,
  Select,
  Space,
  InputNumber,
  Input,
  Row,
  Col,
  notification,
  message,
} from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { queryDataFlow, getActionKeyOptions, getInvokeDetail,getDimensionsList } from '@/services/counter'
import ModalTable from '../Modal/DetailsTable'
import { connect } from 'react-redux'
import { useSetState } from 'ahooks'
import './index.less'
const formItemLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 6,
  },
}
const buttonItemLayout = {
  wrapperCol: {
    span: 6,
    offset: 2,
  },
}
const { Option } = Select
const Index = (props) => {
  const { details, counterTimeEnum, goto } = props
  const actionRef = useRef()
  const [form] = Form.useForm()
  const [table, setTable] = useSetState({
    // columns: [],
    dataSource: [],
    actionKeyOptions: [],
    loading: false,
    tableHeader: {
      actuallyValue: '',
      queryTime: '',
    },
  })
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [list, setList] = useState([])
  const  [dimensionsList, setDimensionsList] = useState([])
  useEffect(() => {
    ;(async () => {
      if (details?.flowName) {
        let res = await getActionKeyOptions({
          flowName: details?.flowName,
        })
        let dimensionsRes = await getDimensionsList({
          flowName: details?.flowName,
        })
        if (res.code === '0') {
          setTable({
            actionKeyOptions: res.body,
          })
        }
        if(dimensionsRes?.code === '0'){
          setDimensionsList(dimensionsRes.body)
        }
      }
    })()
  }, [details?.flowName])
  const  principalOptions = dimensionsList?.map((item,index) => {
    return {
      dataIndex: item,
      title: item,
      ellipsis: true,
    }
  })
  const columns = [
    {
      dataIndex: 'dataKey',
      title: '时间窗口',
    },
    {
      dataIndex: 'actionKey',
      title: '统计项',
    },
    {
      dataIndex: 'value',
      title: '统计值',
    },
    {
      title: '明细',
      key: 'operation',
      fixed: 'right',
      width: 200,
      render: (record) => [
        <a
          onClick={async () => {
            await detailsView(record)
          }}
          disabled={!record?.originKey}
          key="details">
          查看
        </a>,
      ],
    },
  ]
  const detailsView = async (record) => {
    console.log('record1111--', record)
    const platform = form.getFieldValue('platform')
    let res = await getInvokeDetail({
      flowName: details?.flowName,
      actionKey: record?.actionKey,
      dataKey: record?.dataKey,
      originKey: record?.originKey,
      platform,
    })
    if (res.code === '0') {
      setIsModalVisible(true)
      setList(res.body)
    }
  }
  const onFinish = async (values) => {
    console.log('values--', values)
    const {platform,actionKey,windowTime,accuracy,...params} = values || {}
    console.log('params--', params)
    setTable({
      loading: true,
    })
    const hide = message.loading('正在查询')
    let res = await queryDataFlow({
      platform:platform,
      actionKey:actionKey,
      params:params,
      windowTime:windowTime,
      accuracy:accuracy,
      flowName: details?.flowName,
    })
    hide()
    if (res.code === '0') {
      message.success('查询成功')
      setTable({
        dataSource: res.body?.detail || [],
        loading: false,
        tableHeader: {
          actuallyValue: res.body?.actuallyValue,
          queryTime: res.body?.queryTime,
        },
      })
    } else {
      notification['error']({
        message: '流量实时查询错误',
        duration: 30,
        description: res?.message || '',
      })
      setTable({
        dataSource: [],
        loading: false,
        tableHeader: {
          actuallyValue: '',
          queryTime: '',
        },
      })
    }
  }
  const renderHeader = () => {
    const { tableHeader } = table
    return (
      <Row>
        <Col span={12}>
          <span>
            实际值: <span style={{ marginLeft: '5px' }}>{tableHeader?.actuallyValue}</span>
          </span>
        </Col>
        <Col span={12}>
          <span>
            查询时间: <span style={{ marginLeft: '5px' }}>{tableHeader?.queryTime}</span>
          </span>
        </Col>
      </Row>
    )
  }
  return (
    <div className="query-bg">
      <ProDescriptions
        actionRef={actionRef}
        labelStyle={{
          width: '100px',
          justifyContent: 'flex-end',
        }}
        column={1}
        title=""
        dataSource={details}
        columns={[
          {
            title: '流量名称',
            dataIndex: 'flowName',
            copyable: true,
          },
          {
            title: '流量描述',
            dataIndex: 'flowDesc',
            ellipsis: true,
          },
          ...principalOptions,
          // {
          //   title: '统计主体',
          //   dataIndex: 'principal',
          //   ellipsis: true,
          // },
          {
            title: '备注信息',
            dataIndex: 'remark',
          },
        ]}></ProDescriptions>
      <Form
        form={form}
        layout="horizontal"
        {...formItemLayout}
        onFinish={onFinish}
        initialValues={{
          timeUtil: 'DAYS',
        }}>
        <Form.Item label="运行站点" name="platform" rules={[{ required: true, message: '请选择' }]}>
          <Select
            placeholder="请选择"
            showSearch
            style={{ width: '100%' }}
            allowClear
            options={webSite.list.filter((item) => details?.platform?.includes(item.value))}
          />
        </Form.Item>
        <Form.Item
          label="统计项"
          name="actionKey"
          rules={[{ required: 'true', message: '此项为必填项' }]}>
          <Select
            allowClear
            style={{ width: '100%' }}
            // options={table?.actionKeyOptions}
            placeholder="请选择"
            // optionFilterProp={'label'}
            showSearch>
            {table?.actionKeyOptions?.map((item) => (
              <Option key={item}>{item}</Option>
            ))}
          </Select>
        </Form.Item>
        {/* <Form.Item
          label={details?.principal}
          name="principal"
          rules={[{ required: 'true', message: '此项为必填项' }]}>
          <Input placeholder="请输入" />
        </Form.Item> */}
       {dimensionsList?.map((item,index) => {
          return (
            <Form.Item
              key={index}
              label={item}
              name={item}
              rules={[{ required: false, message: '请输入' }]}>
              <Input placeholder="请输入"/>
            </Form.Item>
          )

        })}
        <Form.Item label="统计窗口" style={{ marginBottom: 0 }}>
        
          <Form.Item
            name="windowTime"
            rules={[{ required: true, message: '请输入' }]}
            style={{ display: 'inline-block', width: 'calc(50% - 8px)' }}>
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入" />
          </Form.Item>
          <Form.Item
            name="accuracy"
            rules={[{ required: true, message: '请选择' }]}
            style={{
              display: 'inline-block',
              width: 'calc(50% - 8px)',
              margin: '0 8px',
            }}>
            <Select placeholder="请选择" options={counterTimeEnum}></Select>
          </Form.Item>
        </Form.Item>
        <Form.Item {...buttonItemLayout}>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
          </Space>
        </Form.Item>
      </Form>
      <div style={{ padding: '0 24px' }}>
        {/* <Table columns={table.columns} dataSource={table.dataSource}></Table> */}
        <ProTable
          bordered
          dataSource={table?.dataSource}
          columns={columns}
          loading={table?.loading}
          search={false}
          toolBarRender={false}
          // pagination={false}
          options={false}
          title={() => renderHeader()}
          rowKey={(_, i) => i}
        />
        <ModalTable
          isModalVisible={isModalVisible}
          setIsModalVisible={setIsModalVisible}
          data={list}
        />
      </div>
      <div className="details_footer">
        <div className="details_footer_left"></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/counter')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    counter: { counterTimeEnum },
  } = state.common
  return { counterTimeEnum }
}
export default connect(mapStateToProps)(Index)
// export default index
