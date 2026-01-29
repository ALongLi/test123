import React from 'react'
import { logTypeMap, opTypeMap } from '@/config/bwconfig'
import './queryLog.ctc.css'
/**
 * @description queryLog
 * @author hhwu
 * @since 2021/06/08
 */
export const bwLog = (logType) => {
  let logColumn = []
  const bwListLog = [
    {
      title: '名单库编号',
      width: 100,
      dataIndex: 'relationId',
    },
    {
      title: '日志类型',
      width: 150,
      dataIndex: 'logType',
      render: (val) => {
        const logTypeDesc = logTypeMap[val]
        return <span>{logTypeDesc}</span>
      },
    },
    {
      title: '操作类型',
      width: 100,
      dataIndex: 'opType',
      render: (val) => {
        return <span>{opTypeMap[val]}</span>
      },
    },
    {
      title: '操作时间',
      width: 150,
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
      render: (val) => {
        return <span className="break-all">{val}</span>
      },
    },
  ]
  const scenesLog = [
    {
      title: '场景编号',
      width: 100,
      dataIndex: 'relationId',
    },
    {
      title: '日志类型',
      width: 150,
      dataIndex: 'logType',
      render: (val) => {
        const logTypeDesc = logTypeMap[val]
        return <span>{logTypeDesc}</span>
      },
    },
    {
      title: '操作类型',
      width: 100,
      dataIndex: 'opType',
      render: (val) => {
        return <span>{opTypeMap[val]}</span>
      },
    },
    {
      title: '操作时间',
      width: 150,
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
      render: (val) => {
        return <span className="break-all">{val}</span>
      },
    },
  ]
  const batchInputLog = [
    {
      title: '导入文件id',
      width: 100,
      dataIndex: 'relationId',
    },
    {
      title: '日志类型',
      width: 150,
      dataIndex: 'logType',
      render: (val) => {
        const logTypeDesc = logTypeMap[val]
        return <span>{logTypeDesc}</span>
      },
    },
    {
      title: '操作类型',
      width: 100,
      dataIndex: 'opType',
      render: (val) => {
        return <span>{opTypeMap[val]}</span>
      },
    },
    {
      title: '操作时间',
      width: 150,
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
      render: (val) => {
        return <span className="break-all">{val}</span>
      },
    },
  ]
  const atlasLog = [
    {
      title: '操作节点id',
      width: 100,
      dataIndex: 'relationId',
    },
    {
      title: '日志类型',
      width: 150,
      dataIndex: 'logType',
      render: (val) => {
        const logTypeDesc = logTypeMap[val]
        return <span>{logTypeDesc}</span>
      },
    },
    {
      title: '操作类型',
      width: 100,
      dataIndex: 'opType',
      render: (val) => {
        return <span>{opTypeMap[val]}</span>
      },
    },
    {
      title: '操作时间',
      width: 150,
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
      render: (val) => {
        return <span className="break-all">{val}</span>
      },
    },
  ]

  if (logType == '0') {
    logColumn = bwListLog
  } else if (logType == '1') {
    logColumn = scenesLog
  } else if (logType == '2') {
    logColumn = batchInputLog
  } else if (logType == '3') {
    logColumn = atlasLog
  }
  return logColumn
}
