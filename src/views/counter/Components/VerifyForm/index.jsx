import React, { useRef, useState, useEffect } from 'react'
import { Form, Button, Select, DatePicker, message, Space, Input, Tag } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import ModalTable from '../../Modal/VerityTable'
import {
  mark,
  valid,
  getVerifyActionKeyOptions,
  getValidList,
  getDimensionsList,
  skip,
} from '@/services/counter'
import { useSelector } from 'react-redux'
import dayjs from 'dayjs'
import { useSetState } from 'ahooks'
import './index.scss'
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

function disabledDate(current) {
  // Can not select days after today and today
  return current && current > dayjs().endOf('day')
}
const Index = (props) => {
  const { details, ruleNo, ruleVersion } = props
  const actionRef = useRef()
  const [form] = Form.useForm()
  const [table, setTable] = useSetState({
    actionKeyOptions: [],
    loading: false,
    data: [],
  })
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const [list, setList] = useState({ columns: [], dataSource: [] })
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [dimensionsList, setDimensionsList] = useState([])
  useEffect(() => {
    ;(async () => {
      if (!details?.flowName) return
      let res = await getVerifyActionKeyOptions({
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
      if (dimensionsRes.code === '0') {
        setDimensionsList(dimensionsRes.body)
      }
    })()
  }, [details?.flowName])
  useEffect(() => {
    queryValidList()
  }, [])
  const principalOptions = dimensionsList?.map((item, index) => {
    return {
      dataIndex: item,
      title: item,
      ellipsis: true,
    }
  })
  const columns = [
    {
      dataIndex: 'actionKey',
      title: '统计项',
      ellipsis: true,
    },
    {
      dataIndex: 'requestTime',
      title: '请求时间',
      ellipsis: true,
    },
    {
      dataIndex: 'platform',
      title: '运行站点',
      ellipsis: true,
      valueEnum: webSite.map,
    },
    {
      dataIndex: 'operator',
      title: '操作人',
      ellipsis: true,
    },

    ...principalOptions,
    {
      dataIndex: 'timeEnd',
      title: '统计截止时间',
      ellipsis: true,
      // render: (_, row) => {
      //   return `${row?.timeStart}-${row?.timeEnd}`
      // },
    },
    {
      dataIndex: 'rowCount',
      title: '数据条数',
      ellipsis: true,
    },
    {
      dataIndex: 'processStatus',
      title: '状态',
      valueEnum: {
        ING: { text: '处理中', status: 'processing' },
        FAIL: {
          text: '失败',
          status: 'Error',
        },
        FINISH: {
          text: '完成',
          status: 'Success',
        },
      },
    },
    {
      title: '操作',
      key: 'operation',
      fixed: 'right',
      width: 200,
      render: (_, record) => {
        return (
          <Space size="middle">
            <a
              key="details"
              disabled={record.processStatus !== 'FINISH'}
              onClick={() => {
                detailsView(record?.titles, record?.data)
              }}>
              查看明细
            </a>
            <a
              key="pass"
              disabled={record.processStatus !== 'FINISH' || record.validStatus !== 'INIT'}
              onClick={() => {
                onPass(record)
              }}>
              验证通过
            </a>
          </Space>
        )
      },
    },
  ]
  //查看明细
  const detailsView = (titles = [], data) => {
    const dataSource = data ? JSON.parse(data) : []
    const columns = titles?.map((item) => {
      return {
        dataIndex: item,
        title: item,
      }
    })
    setIsModalVisible(true)
    setList({
      columns,
      dataSource,
    })
  }
  // 验证通过
  const onPass = async (record) => {
    const hide = message.loading('正在验证')
    let res = await mark({
      serialNo: record?.serialNo,
      markStatus: 0,
    })
    hide()
    if (res.code === '0') {
      message.success('验证成功')
      await queryValidList()
    }
  }
  const onSkip = async () => {
    let res = await skip({
      flowName: ruleNo,
      ruleVersion,
    })
    if (res.code === '0') {
      message.success('验证成功')
      await queryValidList()
    } else {
      message.error(res.message)
    }
  }
  // 查询
  const onFinish = async (values) => {
    console.log('values--', values)
    const { actionKey, platform, endTime, ...params } = values || {}

    const hide = message.loading('正在查询')

    let res = await valid({
      actionKey: actionKey,
      platform: platform,
      params: params,
      endTime: values?.endTime ? dayjs(values?.endTime).format('YYYY-MM-DD HH:mm:ss') : '',
      flowName: details?.flowName,
      flowDesc: details?.flowDesc,
    })
    hide()
    if (res.code === '0') {
      await queryValidList()
    }
  }
  //流量验证历史列表
  const queryValidList = async () => {
    setTable({
      loading: true,
    })
    if (!details?.flowName) return
    let res = await getValidList({
      flowName: details?.flowName,
      ruleVersion,
    })
    if (res.code === '0') {
      const result = res?.body?.map((item) => {
        const principalObj = item?.principal ? JSON.parse(item.principal) : {}

        return Object.keys(principalObj)?.reduce(
          (acc, key) => {
            acc[key] = principalObj?.[key] || ''
            return acc
          },
          { ...item }
        )
      })
      setTable({
        data: result || [],
        loading: false,
      })
    } else {
      setTable({
        data: [],
        loading: false,
      })
    }
  }
  return (
    <div className="con-bg">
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
            //ellipsis: true,
          },
          {
            title: '备注信息',
            dataIndex: 'remark',
          },
        ]}></ProDescriptions>
      <Form form={form} layout="horizontal" {...formItemLayout} onFinish={onFinish}>
        <Form.Item label="运行站点" name="platform" rules={[{ required: true, message: '请选择' }]}>
          <Select
            placeholder="请选择"
            showSearch
            style={{ width: '100%' }}
            allowClear
            options={webSite.list.filter((item) => details?.platform?.includes(item.value))}
          />
        </Form.Item>
        <Form.Item label="统计项" name="actionKey" rules={[{ required: true, message: '请选择' }]}>
          <Select
            allowClear
            style={{ width: '100%' }}
            // optionFilterProp={'label'}
            showSearch>
            {table?.actionKeyOptions?.map((item) => (
              <Option key={item}>{item}</Option>
            ))}
          </Select>
        </Form.Item>
        {/* <Form.Item
          label="统计主体"
          name="principal"
          rules={[{ required: false, message: '请输入' }]}>
          <Input placeholder="多个用逗号隔开,为空查询最近200条" />
        </Form.Item> */}
        {dimensionsList?.map((item, index) => {
          return (
            <Form.Item
              key={index}
              label={item}
              name={item}
              rules={[{ required: false, message: '请输入' }]}>
              <Input placeholder="多个用逗号隔开,为空查询最近200条" />
            </Form.Item>
          )
        })}
        <Form.Item
          label="统计截止时间"
          name="endTime"
          rules={[{ required: false, message: '请选择' }]}>
          <DatePicker
            showTime={{ format: 'HH:mm:ss' }}
            format="YYYY-MM-DD HH:mm:ss"
            disabledDate={disabledDate}
            style={{
              width: '100%',
            }}
          />
        </Form.Item>
        <Form.Item {...buttonItemLayout}>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
            <Button type="primary" onClick={onSkip}>
              跳过验证
            </Button>
            {/* <Button htmlType="button" onClick={onPass}>
              验证通过
            </Button> */}
          </Space>
        </Form.Item>
      </Form>
      <div>
        <ProTable
          bordered
          dataSource={table.data}
          columns={columns}
          search={false}
          toolBarRender={false}
          loading={table.loading}
          // pagination={false}
          options={false}
          rowKey={(_, i) => i}
        />
        <ModalTable
          isModalVisible={isModalVisible}
          setIsModalVisible={setIsModalVisible}
          data={list}
        />
      </div>
    </div>
  )
}

export default Index
