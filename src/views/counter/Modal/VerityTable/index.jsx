import React, { useEffect } from 'react'
import { Modal, Table } from 'antd'
function index(props) {
  const {
    isModalVisible,
    setIsModalVisible,
    data: { columns = [], dataSource = [] },
  } = props
  const handleCancel = () => {
    setIsModalVisible(false)
  }
  return (
    <Modal
      title="明细数据"
      visible={isModalVisible}
      footer={null}
      onCancel={handleCancel}
      width={1000}>
      <Table columns={columns} dataSource={dataSource} rowKey={(_, i) => i}></Table>
    </Modal>
  )
}

export default index
