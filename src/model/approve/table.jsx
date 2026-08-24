import { isTeant } from '@/utils/index'
import { Space, Button, Tag } from 'antd'

const detailColumn = [
  {
    title: '规则编号',
    dataIndex: 'ruleNo',
    render: (ruleNo, record) => {
      let whitespace = '  '
      if (record.level) {
        for (let i = 0; i < record.level; i++) {
          whitespace += whitespace
        }
      }
      return record.level ? (
        <span className="whitespace-pre font-bold">
          {whitespace}
          <Tag color="blue">{ruleNo}</Tag>
        </span>
      ) : (
        <Tag color="blue" className="font-bold">
          {ruleNo}
        </Tag>
      )
    },
  },
  {
    title: '规则类型',
    dataIndex: 'ruleCartTypeDesc',
    render: (text) => {
      return <span className="whitespace-pre">{text}</span>
    },
  },
  // {
  //   title: '所属平台',
  //   dataIndex: 'platform',
  // },
  // {
  //   title: '所属团队',
  //   dataIndex: 'teamdesc',
  // },
  {
    title: '操作人',
    dataIndex: 'updateUserName',
  },
  {
    title: '规则版本',
    dataIndex: 'ruleVersion',
    render: (text, record) => {
      return !!text && text != '-' ? (
        <a href={record.linkUrl} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        '-'
      )
    },
  },
  {
    title: '启用状态',
    dataIndex: 'enable',
    render: (enable, record) => (record.ruleCartType === 'D_FLOW' ? '-' : enable),
  },
  {
    title: '操作时间',
    dataIndex: 'updateAt',
  },
  {
    title: '操作',
    key: 'action',
    render: (text, record) => (
      <div className="w120">
        <Space size="middle">
          {record.ruleCartType != 'D_FLOW' && (
            <Button type="primary" size="small">
              <a className="rowdiff">规则差异</a>
            </Button>
          )}
        </Space>
      </div>
    ),
  },
]
const detailForNSEColumn = (recordClickState = {}) => [
  {
    title: '名称',
    dataIndex: 'ruleNo',
    render: (ruleNo, record) => {
      let whitespace = '  '
      if (record.level) {
        for (let i = 0; i < record.level; i++) {
          whitespace += whitespace
        }
      }
      return record.level ? (
        <span className="whitespace-pre font-bold">
          {whitespace}
          <Tag color="blue">{ruleNo}</Tag>
        </span>
      ) : (
        <Tag color="blue" className="font-bold">
          {ruleNo}
        </Tag>
      )
    },
  },
  {
    title: '规则',
    dataIndex: 'ruleCartTypeDesc',
    render: (text) => {
      return <span className="whitespace-pre">{text}</span>
    },
  },
  // {
  //   title: '所属平台',
  //   dataIndex: 'platform',
  //   hideInTable: isTeant,
  // },
  // {
  //   title: '所属团队',
  //   dataIndex: 'teamdesc',
  //   hideInTable: isTeant,
  // },
  {
    title: '操作人',
    dataIndex: 'updateUserName',
  },
  {
    title: '规则版本',
    dataIndex: 'ruleVersion',
    render: (text, record) => {
      return !!text && text != '-' ? (
        <a href={record.linkUrl} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        '-'
      )
    },
  },
  {
    title: '启用状态',
    dataIndex: 'enable',
    render: (enable, record) => (record.ruleCartType === 'D_FLOW' ? '-' : enable),
  },
  {
    title: '操作时间',
    dataIndex: 'updateAt',
  },
  {
    title: '操作',
    key: 'action',
    render: (text, record) => (
      <div className="w120">
        <Space size="middle">
          {record.ruleCartType != 'D_FLOW' && (
            <Button
              type="primary"
              size="small"
              style={
                recordClickState?.[record?.key || record?.id] == true
                  ? { backgroundColor: 'red', borderColor: 'red' }
                  : null
              }>
              <a className="rowdiff">规则差异</a>
            </Button>
          )}
        </Space>
      </div>
    ),
  },
]
const approvelistColumn = (publishType) => [
  {
    title: '发布单编号',
    dataIndex: 'releaseTarNo',
    render: (text, record) => {
      return (
        <Space>
          <span className="whitespace-pre">{text}</span>
          {record?.isRollbackOrder && <Tag color="red">回滚</Tag>}
          {record?.isAutoCreated === '1' && <Tag color="blue">自动创建</Tag>}
        </Space>
      )
    },
  },
  {
    title: '发布单名称',
    width: 200,
    dataIndex: 'releaseTarName',
    render: (releaseTarName) => {
      return <span className="break-words break-all">{releaseTarName}</span>
    },
  },
  {
    title: '接入点',
    dataIndex: 'epNosDesc',
    render: (epNosDesc) => {
      const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
      return <span className="whitespace-pre">{text}</span>
    },
    hideInTable: isTeant,
  },
  {
    title: '旁路时长(分钟)',
    dataIndex: 'time',
  },
  // {
  //   title: '所属平台',
  //   dataIndex: 'platform',
  //   hideInTable: isTeant,
  // },
  {
    title: '所属团队',
    dataIndex: 'releaseTarNo',
    render: (value, record) => {
      return record.teamdesc
    },
    width: 120,
    hideInTable: publishType == 0,
  },
  {
    title: '风险域',
    dataIndex: 'riskDomain',
    hideInTable: isTeant || publishType == 1,
  },
  {
    title: '创建人',
    dataIndex: 'createUserName',
    width: 120,
  },
  {
    title: '创建时间',
    dataIndex: 'createAt',
    width: 120,
  },
  {
    title: '更新人',
    dataIndex: 'updateUserName',
    width: 120,
  },
  {
    title: '更新时间',
    dataIndex: 'updateAt',
    width: 120,
  },
  {
    title: '发布状态',
    dataIndex: 'statusDesc',
    width: 120,
    render: (text) => {
      return <span className="whitespace-pre">{text}</span>
    },
  },
  {
    title: '操作',
    key: 'action',
    render: (text, record) => (
      <div className="w100">
        <Space size="middle">
          <Button type="primary" size="small">
            <a className="lookrow">查看</a>
          </Button>
        </Space>
      </div>
    ),
  },
]
export { detailColumn, detailForNSEColumn, approvelistColumn }
