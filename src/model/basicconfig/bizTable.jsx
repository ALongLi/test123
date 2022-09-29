/*
 * @Author: ziqian.wang
 * @Date: 2021/6/7
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import { Space, Button } from 'antd'
import './bizTable.ctc.css'

export const bizListColumns = (basicConfigEditRule, basicConfigDeleteRule) => {
  const bizColumns = [
    {
      title: '业务线名称',
      dataIndex: 'bizName',
    },
    {
      title: '业务线数字编号',
      dataIndex: 'bizNo',
      sorter: (a, b) => a.bizNo > b.bizNo,
    },
    {
      title: '备注',
      dataIndex: 'memo',
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: () => (
        <div className="w40">
          <Space>
            {basicConfigEditRule && (
              <Button type="primary" className="bgcF1C40F bdcF1C40F mr0" size="small" name="edit">
                <a className="lookrow" name="edit">
                  修改
                </a>
              </Button>
            )}
            {basicConfigDeleteRule && (
              <Button type="danger" size="small">
                <a className="lookrow" name="delete">
                  删除
                </a>
              </Button>
            )}
          </Space>
        </div>
      ),
    },
  ]

  return {
    bizColumns,
  }
}
