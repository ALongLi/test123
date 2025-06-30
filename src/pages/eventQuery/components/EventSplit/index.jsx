import { getEventSplitResult } from '@/services/event-query'
import { BellOutlined, FlagOutlined } from '@ant-design/icons'
import ProDescriptions from '@ant-design/pro-descriptions'
import { useAsyncEffect } from 'ahooks'
import React from 'react'

export default function EventSplit({ eventId }) {
  const [dataSource, setDataSource] = React.useState({})
  const [splitEventList, setSplitEventList] = React.useState([])
  // 事件拆分结果展示
  const columns = []
  splitEventList.forEach((item, i) => {
    if (i === 0) {
      // 母单
      columns.push({
        title: (
          <>
            <div className="text-center">
              {item.eventId === eventId && (
                <FlagOutlined style={{ color: '#f5222d', fontSize: '18px' }} />
              )}
              母事件({item.eventId})
              <br />
              <a
                href={`/event-query/detailsView?eventId=${item.eventId}`}
                target="_blank"
                className={item.eventId === eventId ? 'red' : ''}
                rel="noopener noreferrer">
                事件详情
              </a>
            </div>
          </>
        ),
        dataIndex: item.eventId,
        valueType: 'jsonCode',
        width: 200,
      })
    } else {
      columns.push({
        title: (
          <>
            <div className="text-center">
              {item.eventId === eventId && (
                <FlagOutlined style={{ color: '#f5222d', fontSize: '18px' }} />
              )}
              子事件({item.eventId})
              <br />
              <a
                href={`/event-query/detailsView?eventId=${item.eventId}`}
                target="_blank"
                rel="noopener noreferrer">
                事件详情
              </a>
            </div>
          </>
        ),
        dataIndex: item.eventId,
        valueType: 'jsonCode',
        width: 200,
      })
    }
  })
  useAsyncEffect(async () => {
    const { body } = await getEventSplitResult(eventId)

    const result = {
      [body.mainEventResult.eventId]: JSON.stringify(body.mainEventResult.finalResult),
    }

    setSplitEventList([body.mainEventResult, ...body.splitEventResult])
    body.splitEventResult.forEach((item) => {
      result[item.eventId] = JSON.stringify(item.finalResult)
    })
    setDataSource(result)
  }, [eventId])
  return (
    <>
      <ProDescriptions
        labelStyle={{
          width: '400px',
          justifyContent: 'flex-end',
        }}
        dataSource={dataSource}
        column={1}
        columns={columns}
      />
    </>
  )
}
