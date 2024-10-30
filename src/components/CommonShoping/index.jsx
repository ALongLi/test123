import React from 'react'
import { addRelease } from '@/services/feature-manage'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { message, Modal } from 'antd'
import './index.scss'

function Index(props) {
  const { record, ruleCartType, reload, ruleNo, ruleVersion } = props
  /**
   * 加入待发布清单
   *  @param {object} record
   */
  const handleAddRelease = () => {
    Modal.confirm({
      title: '确认要发布此版本？',
      icon: <ExclamationCircleOutlined />,
      content: '点击确认后，此版本将会自动提交至待发布清单。',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await addRelease({
          ruleCartType,
          ruleNo,
          ruleVersion
        })
        if (res.code === '0') {
          message.success('添加到待发布清单成功')
          reload()
        } else {
          close()
        }
      },
    })
  }
  return record?.canAddCart ? (
    <a
      className="icon-shoppong"
      //   disabled={record?.canAddCart}
      key="add"
      id="btnShoping"
      onClick={() => {
        handleAddRelease(record)
      }}></a>
  ) : null
}
export default Index
