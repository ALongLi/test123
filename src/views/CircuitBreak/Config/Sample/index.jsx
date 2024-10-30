import {
  Form,
  Select,
  Input,
  Card,
  Space,
  Button,
  Row,
  Col,
  Tag,
  Table,
  Modal,
  message,
} from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import ProForm, { ProFormText, ProFormTextArea, ProFormSelect } from '@ant-design/pro-form'
import { getSampleList } from '@/services/circuit-break'
import { thresholdTypeEnum } from '@/config/circiutbreak'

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
  const { goto, configId, eventPoint, desc, thresholdType, configNo } = props
  const [form] = Form.useForm()
  const formRef = useRef()
  const [data, setData] = useState([])
  const [newCols, setNewCols] = useState([])

  const columns = [
    {
      title: '熔断配置ID',
      dataIndex: 'configId',
      key: 'configId',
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
      title: '当前命中',
      key: 'moleculeMaxCount',
      dataIndex: 'moleculeMaxCount',
    },
    {
      title: '规则编号',
      dataIndex: 'maxCountRuleNo',
      key: 'maxCountRuleNo',
    },
    {
      title: '阈值类型',
      dataIndex: 'thresholdType',
      key: 'thresholdType',
      valueEnum: thresholdTypeEnum,
      render: (_, { thresholdType }) => (
        <Tag color={thresholdTypeEnum?.[thresholdType]?.color}>
          {thresholdTypeEnum?.[thresholdType]?.text}
        </Tag>
      ),
    },
    {
      title: '阈值/窗口',
      dataIndex: 'perThreshold',
      key: 'perThreshold',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <a
          onClick={() => {
            console.log('hh', record.molecule, record.denominator)
            // setDetailData()  待改
            Modal.info({
              title: '命中详情',
              okText: '返回',
              width: 800,
              content: (
                <>
                  <p>规则编号：{record.maxCountRuleNo}</p>
                  {record?.fastMolecule && record?.fastMolecule[record?.maxCountRuleNo] && (
                    <>
                      <h3>快速规则-分子条件</h3>
                      <p>逻辑操作：{record?.fastMoleculeLogic}</p>
                      <Table
                        dataSource={record?.fastMolecule[record?.maxCountRuleNo]}
                        columns={detailColumns}
                        style={{ width: '700px' }}
                        scroll={{ y: 300 }}
                      />
                    </>
                  )}
                  {record?.deepMolecule && record?.deepMolecule[record?.maxCountRuleNo] && (
                    <>
                      <h3>深度规则-分子条件</h3>
                      <p>逻辑操作：{record?.deepMoleculeLogic}</p>
                      <Table
                        dataSource={record?.deepMolecule[record?.maxCountRuleNo]}
                        columns={detailColumns}
                        style={{ width: '700px' }}
                        scroll={{ y: 300 }}
                      />
                    </>
                  )}
                  {/* 分母逻辑取值与分子的不一样 */}
                  {record.denominator && record.denominator?.length > 0 && (
                    <>
                      <h3>分母条件</h3>
                      <p>逻辑操作：{record.denominatorLogic}</p>
                      <Table
                        dataSource={record.denominator}
                        columns={detailColumns}
                        style={{ width: '700px' }}
                        scroll={{ y: 300 }}
                      />
                    </>
                  )}
                </>
              ),
            })
          }}>
          详情
        </a>
      ),
    },
  ]

  const detailColumns = [
    {
      title: '条件编号',
      dataIndex: 'code',
      key: 'code',
      render: (text) => <Tag color="cyan">{text}</Tag>,
    },
    {
      title: '条件取值路径',
      dataIndex: 'path',
      key: 'path',
    },
    {
      title: '当笔结果',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '条件逻辑',
      dataIndex: 'logic',
      key: 'logic',
    },
    {
      title: '条件阈值',
      dataIndex: 'threshold',
      key: 'threshold',
    },
  ]

  useEffect(() => {
    setNewCols([...columns])
    if (thresholdType != 'absolute') {
      const newcol = columns
      newcol.splice(4, 0, {
        title: '当前总数',
        key: 'denominatorMaxCount',
        dataIndex: 'denominatorMaxCount',
      })
      setNewCols([...newcol])
    }

    ;(async () => {
      if (configId) {
        const { code, message: msg, body } = await getSampleList({ configId, timeRange: 'oneHour' })
        if (code != '0') {
          message.error(msg)
        } else {
          body.map((item) => {
            item.thresholdType == 'absolute'
              ? (item.perThreshold = item.absoluteThreshold + '笔/' + item.statTimeRange + '分钟')
              : (item.perThreshold = item.threshold + '%/' + item.statTimeRange + '分钟')
          })
          setData(body)
        }
      }
    })()
  }, [configId])

  /**
   * 搜索
   * @param {Object} values
   */
  const submit = async (values) => {
    values.configNo = configNo
    const { code, message: msg, body } = await getSampleList(values)
    if (code != '0') {
      message.error(msg)
    } else {
      body.map((item) => {
        item.thresholdType == 'absolute'
          ? (item.perThreshold = item.absoluteThreshold + '笔/' + item.statTimeRange + '分钟')
          : (item.perThreshold = item.threshold + '%/' + item.statTimeRange + '分钟')
      })
      setData(body)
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
        onFinish={submit}>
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
                initialValue="oneHour"
                rules={[{ required: true, message: '请输入决策表名称' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="configId"
                value={configNo ? configNo : ''}
                label="熔断配置编号"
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
                placeholder=" "
                disabled={true}
                value={desc === 'null' || !desc ? ' ' : desc}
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
          <Table columns={newCols} dataSource={data} />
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
