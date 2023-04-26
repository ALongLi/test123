import { Tag } from 'antd'
import ProTable from '@ant-design/pro-table'
// import { Button } from 'antd'
import '../ActionEditTable/index.scss'
import './index.ctc.css'
import './index.scss'
const Index = (props) => {
  const { dataSource } = props
  const columnsQmq = [
    {
      title: 'QMQ主题',
      dataIndex: 'topic',
      ellipsis: true,
    },
    {
      title: '消息内容',
      dataIndex: 'body',
      ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsEmail = [
    {
      title: '收件人',
      dataIndex: 'receivers',
      ellipsis: true,
    },
    {
      title: '邮件主题',
      dataIndex: 'subject',
      ellipsis: true,
    },
    {
      title: '邮件内容',
      dataIndex: 'content',
      ellipsis: true,
      valueType: 'textarea',
    },
  ]
  const columnsCounter = [
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      ellipsis: true,
    },
    {
      title: '维度',
      dataIndex: 'dataMap',
      ellipsis: true,
      render(_, { dataMap }) {
        console.log('record', dataMap)
        return dataMap.map(({ key, value }) => {
          return (
            <>
              <Tag>
                {key.replace('dataMap.', '')} : {value}{' '}
              </Tag>{' '}
              <br />
            </>
          )
        })
      },
    },
    {
      title: '有效期',
      dataIndex: 'ttl',
      ellipsis: true,
    },
    {
      title: '描述',
      dataIndex: 'listHitDetail',
      ellipsis: true,
    },
  ]
  return (
    <div className="action-table mt10">
      {dataSource?.dataSourceQmq?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsQmq}
          headerTitle="发送QMQ消息"
          dataSource={dataSource?.dataSourceQmq}
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceEmail?.length > 0 && (
        <ProTable
          rowKey="id"
          columns={columnsEmail}
          dataSource={dataSource?.dataSourceEmail}
          headerTitle="发送邮件"
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
      {dataSource?.dataSourceEngine?.length > 0 && (
        <ProTable
          rowKey="id"
          dataSource={dataSource?.dataSourceEngine || []}
          columns={columnsCounter}
          headerTitle="推送引擎名单库"
          search={false}
          options={false}
          pagination={false}
          bordered
        />
      )}
    </div>
  )
}
export default Index
