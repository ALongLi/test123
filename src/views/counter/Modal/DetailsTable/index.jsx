import React from 'react'
import { Modal } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
function index(props) {
  const { isModalVisible, setIsModalVisible, data = [] } = props
  const handleCancel = () => {
    setIsModalVisible(false)
  }

  return (
    <Modal title="明细数据" open={isModalVisible} footer={null} onCancel={handleCancel}>
      <ProDescriptions title="" column={2}>
        {data.map((item, i) => {
          return (
            <ProDescriptions.Item
              key={i}
              span={2}
              valueType="text"
              // contentStyle={{
              //   maxWidth: '80%',
              // }}
              styles={{
                content: {
                  maxWidth: '80%',
                },
              }}
              ellipsis
              label={item.key}>
              {item.val}
            </ProDescriptions.Item>
          )
        })}
      </ProDescriptions>
    </Modal>
  )
}

export default index
