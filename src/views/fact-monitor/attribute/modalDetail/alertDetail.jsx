import React, { useEffect, useRef, useState } from 'react'
import { Modal } from 'antd'

import { AlertCon } from '@/components/FactMonitor/Metric/alert'

const AlertDetailPage = (props) => {
  const {
    onSave,
    type,
    attributeCode,
    enumData,
    modalDetail = {},
    modalVisible,
    alertData = null,
    editedData = {},
  } = props || {}
  const { alertConfigs = [] } = modalDetail || {}
  const [curEditData, setCurEditData] = useState([])
  const [attrList, setAtttrList] = useState([])
  // 需要将 alertConfigs 处理一下返回到组件中
  const { customMonitor = {} } = modalDetail || {}

  const metricRef = useRef(null)

  useEffect(() => {
    const alertEditData = alertData
      ? [{ alertConfigs: alertData }]
      : [{ alertConfigs: alertConfigs }]
    setCurEditData(alertEditData)

    const attrListOld = enumData && enumData?.attrExpType ? enumData?.attrExpType : []
    const attrListDetail =
      editedData?.customItems?.length > 0
        ? editedData?.customItems?.map((item) => ({
          key: item.code,
          value: item.code,
          label: item.name,
        }))
        : customMonitor?.customItems?.length > 0
          ? customMonitor?.customItems?.map((item) => ({
            key: item.code,
            value: item.code,
            label: item.name,
          }))
          : []

    const attrListNew = attrListOld?.concat(attrListDetail)
    setAtttrList(attrListNew)
  }, [])
  const handleOk = () => {
    if (type === 'view') {
      Modal.destroyAll()
      return
    }
    const items = metricRef.current.getData()

    const alertItems =
      items && items.length > 0 && items?.[0].alertConfigs && items?.[0].alertConfigs.length > 0
        ? items[0].alertConfigs
        : []

    setCurEditData(items)
    onSave(alertItems) //
    Modal.destroyAll() // Close the modal
  }

  return (
    <>
      {modalVisible && (
        <Modal
          title="报警设置"
          open={true} // Assuming the modal is always visible
          onOk={handleOk}
          width="90%"
          forceRender
          onCancel={() => Modal.destroyAll()} // Close the modal when the user clicks "Cancel"
        >
          <AlertCon
            value={curEditData && curEditData.length > 0 ? curEditData : []}
            enumData={enumData}
            attrList={attrList}
            metricRef={metricRef}
            type={type}
          />
        </Modal>
      )}
    </>
  )
}

export default AlertDetailPage
