/*
 * @Author: ziqian.wang
 * @Date: 2021/5/31
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
// import { Space, Button, AutoComplete } from 'antd'
import './actionLogTable.ctc.css'
// import { getEnv } from '@/utils'
// import { getFetchUrl } from '@/config'

export const actionLogListColumns = () => {
  const actionLogColumns = [
    {
      title: '操作时间',
      dataIndex: 'updatedAt',
    },
    {
      title: '操作人',
      dataIndex: 'updateUserName',
    },
    {
      title: '操作内容',
      dataIndex: 'content',
    },
  ]

  return {
    actionLogColumns,
  }
}
