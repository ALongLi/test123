/*
 * @Author: binbinyu
 * @Date: 2023-10-17 15:39:47
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-05-20 13:21:25
 * @FilePath: \cloudweb\src\components\flow\columns.js
 * @Description: 
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved. 
 */
import { MinusCircleOutlined } from '@ant-design/icons'
import './columns.ctc.css'
export function getColumns(obj) {
  const initColumns = [
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
      ellipsis: true,
    },
    {
      title: '规则名称',
      dataIndex: 'ruleDesc',
      ellipsis: true,
    },
    {
      title: '风险分',
      dataIndex: 'riskLevel',
      ellipsis: true,
    },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
      width: 200,
      render: (code, record) => {
        if (code != '-' && code.length > 0) {
          return <span className="wsbs">{code.join('\n\r')}</span>
        }
      },
    },
    {
      title: '操作',
      key: 'option',
      width: 60,
      render: (_, record) => {
        return [
          <>
            <a
              key="edit"
              href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          </>,
        ]
      },
    },
  ]
  const fieldsColumns = [
    // {
    //   title: '决策类型',
    //   dataIndex: 'action',
    // },
    {
      title: '名单库编号',
      dataIndex: 'no',
    },
    {
      title: '属性',
      dataIndex: 'prop',
    },
    {
      title: '有效期',
      dataIndex: 'time',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 80,
      render: () => {
        return null
      },
    },
  ]

  return {
    initColumns,
    fieldsColumns,
  }
}
