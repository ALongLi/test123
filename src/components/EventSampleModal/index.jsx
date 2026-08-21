import { List, Modal, Typography } from 'antd'

const eventLinkPrefix = `${location.origin}/event-query/detailsView?eventId=`

function EventSampleModal({ open, samples = [], onClose }) {
  return (
    <Modal title="抽样" open={open} onOk={onClose} onCancel={onClose}>
      <List
        header={<div>事件</div>}
        locale={{ emptyText: '暂无样本数据' }}
        dataSource={samples}
        renderItem={(item) => (
          <List.Item>
            <Typography.Link href={eventLinkPrefix + item} target="_blank">
              {item}
            </Typography.Link>
          </List.Item>
        )}
      />
    </Modal>
  )
}

export default EventSampleModal
