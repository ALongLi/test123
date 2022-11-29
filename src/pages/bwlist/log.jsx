import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm, Card } from 'antd'
import React, { useRef, useState } from 'react'
import { MyHocPage } from '@/components/BasePage'
import { getHisById } from '@/services/bwlist'
import ProDescriptions from '@ant-design/pro-descriptions'
import { useAsyncEffect } from 'ahooks'

function TableList({ goto, query }) {
  const [bwlistLog, setBwlistLog] = useState({})
  const { id } = query
  const initColumns = [
    {
      title: '姓名',
      dataIndex: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
    },
    {
      title: '值',
      dataIndex: 'value',
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
    },
    {
      title: '规则版本',
      dataIndex: 'version',
    },
    {
      title: '操作',
      dataIndex: 'op',
    },
    {
      title: '数据来源',
      dataIndex: 'dataFrom',
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
    },
  ]

  useAsyncEffect(async () => {
    const result = await getHisById({
      id,
    })
    if (result.code == '0') {
      setBwlistLog(result.body)
    }
  }, [])

  return (
    <>
      <Card title="基本信息" bordered={false} style={{marginBottom:"30px"}}>
        <ProDescriptions
          dataSource={bwlistLog}
          column={2}
          columns={[
            {
              title: '姓名',
              dataIndex: 'name',
            },
            {
              title: '标记',
              dataIndex: '',
            },
            {
              title: '类型',
              dataIndex: 'type',
            },
            {
              title: '名单库',
              dataIndex: 'listNo',
            },
            {
              title: '规则',
              dataIndex: 'ruleNo',
            },
            {
              title: '规则版本',
              dataIndex: 'ruleVersion',
            },
            {
              title: '命中详情',
              dataIndex: 'hitDetail',
            },
            {
              title: '命中详情',
              dataIndex: 'hitDetail',
            },
            {
              title: '来源',
              dataIndex: 'dataFrom',
            },
            {
              title: '开始时间',
              dataIndex: 'startTime',
            },
            {
              title: '结束时间',
              dataIndex: 'endTime',
            },
          ]}></ProDescriptions>
          </Card>
          <Card title="查询结果" bordered={false}>
          <ProTable
          headerTitle=""
          columns={initColumns}
          dataSource={bwlistLog.entityList || []}
          pagination={{
            pageSize: 100,
          }}
          manualRequest={false}
          scroll={{
            x: 1500,
          }}
          tableAlertRender={false}
          search={false}></ProTable>
            </Card>
 
    </>
  )
}

export default MyHocPage(TableList)
