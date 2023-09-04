import { Form, Select, Input, Card, Space, Button, Row, Col, Tag, Table, Modal, message } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import ProForm, { ProFormText, ProFormTextArea, ProFormSelect } from '@ant-design/pro-form'
import { getSampleList } from '@/services/circuit-break'

const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}

function Sample(props) {
  const {
    goto,
    configId,
    eventPoint,
    desc
  } = props
  const [form] = Form.useForm();
  const formRef = useRef()
  const [data, setData] = useState([{}])
  const [detailData, setDetailData] = useState([])

  const columns = [
    {
      title: '熔断配置id',
      dataIndex: 'id',
      key: 'id',
      render: (text) => <Tag color='cyan'>{text}</Tag>,
    },
    {
      title: '抽样时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '事件id',
      dataIndex: 'eventId',
      key: 'eventId',
    },
    {
      title: '当前命中',  //待定
      key: 'moleculeMaxCount',
      dataIndex: 'moleculeMaxCount',
    },
    {
      title: '当前总数',  //待定
      key: 'tags',
      dataIndex: 'tags',
    },
    {
      title: '规则编号', //待定
      dataIndex: 'maxCountRuleNo',
      key: 'maxCountRuleNo',
    },
    {
      title: '阈值类型',
      dataIndex: 'thresholdType',
      key: 'thresholdType',
    },
    {
      title: '阈值/窗口', //待定
      dataIndex: 'statTimeRange',
      key: 'statTimeRange',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <a
          onClick={() => {
            // setDetailData()  待改
            Modal.info({
              title: '命中详情',
              okText: '返回',
              width: 600,
              content: (
                <>
                  {/* <h3>分子条件</h3> */}
                  <p>逻辑操作：</p>
                  <p>规则编号：</p>
                  <Table dataSource={detailData} columns={detailColumns} style={{ width: '600px' }} />
                </>
              ),
            })
            // message.info(
            //   <Card  title="命中详情">
            //     <p >逻辑操作:</p>
            //     <p >规则编号：</p>
            //     <button onClick={() => message.destroy()} style={{ position: 'absolute', right: 0, top: 0, border: 'none', backgroundColor: 'white' }}>x</button>
            //     <Table dataSource={detailData} columns={detailColumns} scroll={{ x: true, y: 500 }} pagination={false} style={{ width: '750px' }} />
            //   </Card>, 0)
          }}>详情</a>
      ),
    },
  ];

  const detailColumns = [
    {
      title: '条件编号',
      dataIndex: 'configId',
      key: 'configId',
      render: (text) => <Tag color='cyan'>{text}</Tag>,
    },
    {
      title: '条件取值路径',
      dataIndex: 'configId',
      key: 'configId',
      render: (text) => <Tag color='cyan'>{text}</Tag>,
    },
    {
      title: '当笔结果',
      dataIndex: 'configId',
      key: 'configId',
      render: (text) => <Tag color='cyan'>{text}</Tag>,
    },
    {
      title: '条件逻辑',
      dataIndex: 'configId',
      key: 'configId',
      render: (text) => <Tag color='cyan'>{text}</Tag>,
    },
    {
      title: '条件阈值',
      dataIndex: 'configId',
      key: 'configId',
      render: (text) => <Tag color='cyan'>{text}</Tag>,
    },
  ]

  useEffect(() => {
    (async () => {
      if (configId) { 
        const { code, msg, data } = await getSampleList({configId,timeRange:'oneHour'})
        if(code != '0'){
          message.error(msg)
        }else{
          setData(data)
        }
        setData([{configId:'123'}])
      }
    })()
  }, [configId])

  /**
   * 搜索
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log(values)
    const { code, msg, data } = await getSampleList(values)
    if(code != '0'){
      message.error(msg)
    }else{
      setData(data)
    }
  }

  return (
    <div className="counter-details">
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
      >
        <Card title="查询条件">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="timeRange"
                label="时间区间"
                placeholder="请选择时间区间"
                valueEnum={{
                  oneHour: '一小时内',
                  oneDay: '一天内',
                }}
                initialValue='oneHour'
                rules={[
                  { required: true, message: '请输入决策表名称' },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="configId"
                value={configId ? configId : ''}
                label="熔断配置id"
                placeholder="请输入熔断配置id"
                disabled={true}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="eventPoint"
                label="接入点编号"
                placeholder="请输入接入点编号"
                value={eventPoint ? eventPoint : ''}
                disabled={true}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="desc"
                label="熔断描述"
                placeholder="请输入熔断描述"
                disabled={true}
                value={desc? desc : ''}
              />
            </Col>
          </Row>
          <Row justify="center">
            <Col>
              <Button type="primary" htmlType="submit">
                搜索
              </Button>
            </Col>
          </Row>
        </Card>

        <Card title="查询结果">
          <Table columns={columns} dataSource={data} />
        </Card>


        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button
              onClick={() => {
                goto('/circuit-break/config')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default Sample