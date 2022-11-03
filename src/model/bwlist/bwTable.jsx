import { Space, Button, AutoComplete } from 'antd'
import './bwTable.ctc.css'

/**
 * @description BwList of Home Page
 * @author ziqian.wang
 * @since 2021/3/26
 */
export const bwListColumns = (bwScenesDefineRule) => {
  const list = [
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      width: 200,
      sorter: (a, b) => a.listNo.localeCompare(b.listNo, 'zh-CN'),
    },
    {
      title: '名单库名称',
      dataIndex: 'listName',
      width: 200,
      sorter: (a, b) => a.listName.localeCompare(b.listName, 'zh-CN'),
    },
    {
      title: '来源',
      dataIndex: 'source',
      width: 200,
      sorter: (a, b) => a.source.localeCompare(b.source, 'zh-CN'),
    },
    {
      title: '规则配置编号',
      dataIndex: 'ruleNo',
      width: 200,
      sorter: (a, b) => a.ruleNo - b.ruleNo,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
    },
    {
      title: '业务线',
      dataIndex: 'bizLineDesc',
      width: 100,
    },
    {
      title: '准确率',
      dataIndex: 'accuracy',
      width: 100,
    },
    {
      title: '风险场景',
      dataIndex: 'riskSceneDesc',
      width: 100,
    },
    {
      title: '风险标签',
      dataIndex: 'riskLabelDesc',
      width: 100,
    },
    {
      title: '加密方式',
      dataIndex: 'enTypeDesc',
      width: 100,
    },
    {
      title: '创建人',
      dataIndex: 'dataCreatedName',
      width: 120,
      sorter: (a, b) => a.dataCreatedName.localeCompare(b.dataCreatedName, 'zh-CN'),
    },
    {
      title: '创建时间',
      dataIndex: 'dataCreatedTime',
      width: 200,
      sorter: (a, b) =>
        new Date(a.dataCreatedTime).getTime() - new Date(b.dataCreatedTime).getTime(),
    },
    {
      title: '更新人',
      dataIndex: 'dataUpdateName',
      width: 120,
      sorter: (a, b) => a.dataUpdateName.localeCompare(b.dataUpdateName, 'zh-CN'),
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      width: 200,
      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      fixed: 'right',
      align: 'left',
      render: (text, record) => (
        <div className="w40">
          <Space size="middle">
            {bwScenesDefineRule && (
              <Button type="primary" size="small" className="bgcF1C40F bdcF1C40F">
                <a className="lookrow" name="edit">
                  编辑
                </a>
              </Button>
            )}
            <Button type="primary" size="small">
              <a className="lookrow" name="check">
                查看
              </a>
            </Button>
          </Space>
        </div>
      ),
    },
  ]

  return {
    list,
  }
}
