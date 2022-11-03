import React from 'react'

/**
 * @description queryLog
 * @author hhwu
 * @since 2021/06/08
 */
export const bwLog = () => {
  const bwListLog = [
    {
      title: '名单库编号',
      width: 200,
      dataIndex: 'relationId',
    },
    {
      title: '日志类型',
      width: 200,
      dataIndex: 'logType',
      render: (val) => {
        const logTypeDesc = val == '0' ? '名单库定义日志' : '场景定义日志'
        return <span>{logTypeDesc}</span>
      },
    },
    {
      title: '操作类型',
      width: 200,
      dataIndex: 'opType',
      render: (val) => {
        let optTypeDesc = val == '0' ? '新增' : val == '1' ? '修改' : '下线'
        return <span>{optTypeDesc}</span>
      },
    },
    {
      title: '操作时间',
      width: 200,
      dataIndex: 'opTime',
    },
    {
      title: '操作人',
      width: 120,
      dataIndex: 'opUser',
    },
    {
      title: '操作内容',
      dataIndex: 'context',
      width: 500,
    },
  ]
  const scenesLog = [
    {
      title: '场景编号1111',
      width: 200,
      dataIndex: 'relationId',
    },
    {
      title: '日志类型',
      width: 200,
      dataIndex: 'logType',
      render: (val) => {
        const logTypeDesc = val == '0' ? '名单库定义日志' : '场景定义日志'
        return <span>{logTypeDesc}</span>
      },
    },
    {
      title: '操作类型',
      width: 200,
      dataIndex: 'opType',
      render: (val) => {
        let optTypeDesc = val == '0' ? '新增' : val == '1' ? '修改' : '下线'
        return <span>{optTypeDesc}</span>
      },
    },
    {
      title: '操作时间',
      width: 200,
      dataIndex: 'opTime',
    },
    {
      title: '操作人',
      width: 120,
      dataIndex: 'opUser',
    },
    {
      title: '操作内容',
      dataIndex: 'context',
      width: 500,
    },
  ]
  return {
    bwListLog,
    scenesLog,
  }
}
