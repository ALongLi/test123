import React, { useRef, useState } from 'react'
import { Card, Typography, Form, Button, Popconfirm, Space, Tag, message, Modal, Table } from 'antd'
import ProForm, {
  QueryFilter,
  ProFormText,
  ProFormSelect,
  ProFormGroup,
} from '@ant-design/pro-form'

const layout = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 10,
  },
}

export default function Index({ goto, roles }) {
  const [details, setDetails] = useState({ actualVal: '1213' })

  const columns = [
    {
      title: '时间窗口',
      dataIndex: 'timeWindow',
    },
    {
      title: '统计项',
      dataIndex: 'statisticItem',
    },
    {
      title: '统计值',
      dataIndex: 'statisticValue',
    },
    {
      title: '明细',
      dataIndex: 'detail',
    },
  ]

  const submit = async (values) => {
    console.log(values)
  }

  return (
    <>
      <Card title="实时查询">
        <ProForm
          {...layout}
          layout="horizontal"
          labelAlign="right"
          submitter={false}
          onFinish={submit}>
          <ProFormText name="tagName" label="Tag名称" readonly={true} />
          <ProFormText name="tagDesc" label="Tag名称" readonly={true} />
          <ProFormText name="reamrk" label="Tag名称" readonly={true} />
          <ProFormSelect
            name="site"
            label="运行站点"
            rules={[{ required: true, message: '请选择运行站点!' }]}
            options={[
              { label: '站点A', value: 'siteA' },
              { label: '站点B', value: 'siteB' },
            ]}
          />
          <ProFormSelect
            name="statisticItem"
            label="统计项"
            options={[
              { label: '站点A', value: 'siteA' },
              { label: '站点B', value: 'siteB' },
            ]}
            rules={[{ required: true }]}
          />
          <ProFormText name="main" label="主体" />
          <Form.Item label="统计窗口" style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <ProFormText name="statistic1" noStyle />
              <ProFormSelect name="statistic2" noStyle />
            </div>
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            style={{ marginLeft: '100px', marginTop: '8px' }}>
            查询
          </Button>
        </ProForm>
      </Card>

      <Card title={'查询结果'}>
        <div className="flex mb10">
          <div className="flex-1 flex items-center">
            <span className="w100 text-right mr8">实际值:</span>
            <span>{details?.actualVal}</span>
          </div>
          <div className="flex-1 flex items-center">
            <span className="w100 text-right mr8">查询时间:</span>
            <span>{details?.queryTime}</span>
          </div>
        </div>
        <Table className="ml40" columns={columns} dataSource={details?.result || []} />
      </Card>

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/profile/tag-manage')
            }}>
            返回列表
          </Button>
        </Space>
      </div>
    </>
  )
}
