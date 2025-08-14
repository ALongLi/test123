import { getEventSplitResult } from '@/services/event-query'
import { FlagOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { useAsyncEffect } from 'ahooks'
import React from 'react'

export default function EventSplit({ eventId }) {
  const [splitEventList, setSplitEventList] = React.useState([])
  // 事件拆分结果展示
  const columns = [
    {
      title: '事件类型',
      dataIndex: 'label',
      valueType: 'jsonCode',
      width: 120,
      render: (text, record) => (
        <div>
          {record.eventId === eventId && (
            <FlagOutlined style={{ color: '#f5222d', fontSize: '18px' }} />
          )}
          {record.label}
        </div>
      ),
    },
    {
      title: '事件ID',
      dataIndex: 'eventId',
      valueType: 'jsonCode',
      render: (text, record) => (
        <a
          href={`/event-query/detailsView?eventId=${record.eventId}`}
          target="_blank"
          rel="noopener noreferrer">
          {text}
        </a>
      ),
      width: 200,
    },
    {
      title: '最终结果',
      dataIndex: 'finalResult',
      valueType: 'jsonCode',
    },
    {
      title: '场景分组结果',
      dataIndex: 'finalResultGroupByScene',
      valueType: 'jsonCode',
    },
  ]

  useAsyncEffect(async () => {
    const { body } = await getEventSplitResult(eventId)

    body.splitEventResult.forEach((item) => {
      item.label = '子单事件'
      item.finalResult = JSON.stringify(item.finalResult)
      item.finalResultGroupByScene = JSON.stringify(item.finalResultGroupByScene)
    })
    let splitEventList = [
      {
        ...body.mainEventResult,
        finalResult: JSON.stringify(body.mainEventResult.finalResult),
        finalResultGroupByScene: JSON.stringify(body.mainEventResult.finalResultGroupByScene),
        label: '母单事件',
      },
      ...body.splitEventResult,
    ]
    setSplitEventList(splitEventList)
  }, [eventId])
  return (
    <>
      <ProTable
        rowKey="eventId"
        labelStyle={{
          width: '400px',
          justifyContent: 'flex-end',
        }}
        dataSource={splitEventList}
        // column={1}
        search={false}
        options={false}
        columns={columns}
      />
    </>
  )
}
