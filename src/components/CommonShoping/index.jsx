import React from 'react'
import { addRelease, checkBeforeSave, copyReleaseAndAddCart } from '@/services/feature-manage'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { message, Modal } from 'antd'
import { getPublicAssetUrl } from '@/utils'
import './index.scss'

function Index(props) {
  const { record, ruleCartType, reload, ruleNo, ruleVersion } = props

  /**
   * 加入待发布清单
   *  @param {object} record
   */
  const handleAddRelease = async () => {

    if (record.status == 'RELEASE') {
      // 历史版本发布
      const checkRes = await checkBeforeSave({ ruleNo: ruleNo, historyType: record?.historyId?.type })
      if (checkRes.success) {
        const content = checkRes.body == 'NO_DRAFT' ? '点击确认后，将自动为您生成草稿版本，并自动提交至待发布清单。' : '点击确认后，现存草稿版本将会被替换，并自动提交至待发布清单。'
        Modal.confirm({
          title: '确认要发布此版本？',
          icon: <ExclamationCircleOutlined />,
          content: content,
          okText: '确认',
          cancelText: '取消',
          onOk: async (close) => {
            let res = await copyReleaseAndAddCart({
              historyId: record.historyId.id,
              historyType: record.historyId.type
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
    } else {
      // 普通发布
      Modal.confirm({
        title: '确认添加到待验证清单吗？',
        icon: <ExclamationCircleOutlined />,
        content: '',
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
  }

  return record?.canAddCart ? (
    <a
      className="icon-shoppong"
      //   disabled={record?.canAddCart}
      style={{ backgroundImage: `url(${getPublicAssetUrl('/img/gwc.jpg')})` }}
      key="add"
      id="btnShoping"
      onClick={() => handleAddRelease(record)}
    />
  ) : null
}
export default Index
