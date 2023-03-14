import './table.ctc.css'
// import { getEnv } from '@/utils'
export const historyColumns = (req) => {
  // const env = getEnv(req)
  const list = [
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
      ellipsis: true,
    },
    {
      title: '规则描述',
      dataIndex: 'ruleDesc',
      ellipsis: true,
      render: (ruleDesc) => <span className="wbba">{ruleDesc}</span>,
    },
    {
      title: '版本',
      ellipsis: true,
      dataIndex: 'version',
      render: (text, record) => {
        return (
          <a href={record.linkUrl} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      },
    },
    {
      title: '规则类型',
      ellipsis: true,
      dataIndex: 'ruleTypeDesc',
    },
    {
      title: '启用状态',
      dataIndex: 'enable',
      ellipsis: true,
      render: (_, record) => {
        return record.ruleType != 'D_FLOW' ? (
          <span className="wspre">{record?.enable ? '启用' : '禁用'}</span>
        ) : (
          '-'
        )
      },
    },
    {
      title: '发布单名称',
      dataIndex: 'releaseTarName',
      ellipsis: true,
      render: (releaseTarName) => <span className="wbba">{releaseTarName}</span>,
    },
    {
      title: '发布单编号',
      ellipsis: true,
      dataIndex: 'releaseTarNo',
      render(_, row) {
        return {
          children: (
            <a href={`/publish/list?releaseOrderNo=${row.releaseTarNo}`} target="blank">
              {row.releaseTarNo}
            </a>
          ),
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '接入点',
      ellipsis: true,
      dataIndex: 'epNosDesc',
      width: 200,
      render(_, row) {
        const text = row?.epNosDesc?.length > 0 && row?.epNosDesc?.join('\n\r')
        return {
          children: <span>{text}</span>,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
      render(_, row) {
        return {
          children: row.platform,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
      ellipsis: true,
      render(_, row) {
        return {
          children: row.teamdesc,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '审批人',
      dataIndex: 'auditUserName',
      ellipsis: true,
    },
    {
      title: '审批时间',
      dataIndex: 'auditAt',
      ellipsis: true,
      render: (auditAt, row) => {
        return auditAt
      },
    },
    {
      title: '发布人',
      dataIndex: 'updateUserName',
      ellipsis: true,
      render(_, row) {
        return {
          children: row.updateUserName,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '发布时间',
      dataIndex: 'updateAt',
      ellipsis: true,
      render(_, row) {
        return {
          children: row.updateAt,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
  ]
  const listForNSE = [
    {
      title: '名称',
      dataIndex: 'ruleNo',
      ellipsis: true,
      width: 200,
    },
    {
      title: '描述',
      dataIndex: 'ruleDesc',
      ellipsis: true,
      // render: (ruleDesc) => <span className="wbba">{ruleDesc}</span>,
    },
    {
      title: '版本',
      ellipsis: true,
      dataIndex: 'version',
      render: (text, record) => {
        return (
          <a href={record.linkUrl} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      },
    },
    {
      title: '类型',
      ellipsis: true,
      dataIndex: 'ruleTypeDesc',
    },
    {
      title: '启用状态',
      dataIndex: 'enable',
      ellipsis: true,
      render: (_, record) => {
        return record?.enable !== undefined &&
          record?.enable !== null &&
          record?.ruleType != 'D_FLOW' ? (
          <span className="wspre">{record?.enable ? '启用' : '禁用'}</span>
        ) : (
          '-'
        )
      },
    },
    {
      title: '发布单名称',
      dataIndex: 'releaseTarName',
      ellipsis: true,
      render: (releaseTarName) => <span className="wbba">{releaseTarName}</span>,
    },
    {
      title: '发布单编号',
      ellipsis: true,
      dataIndex: 'releaseTarNo',
      render(_, row) {
        return {
          children: (
            <a href={`/publish/list?releaseOrderNo=${row.releaseTarNo}`} target="blank">
              {row.releaseTarNo}
            </a>
          ),
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '接入点',
      ellipsis: true,
      dataIndex: 'epNosDesc',
      width: 200,
      render(_, row) {
        const text = row?.epNosDesc?.length > 0 && row?.epNosDesc?.join('\n\r')
        return {
          children: <span>{text}</span>,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
      render(_, row) {
        return {
          children: row.platform,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
      ellipsis: true,
      render(_, row) {
        return {
          children: row.teamdesc,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '审批人',
      dataIndex: 'auditUserName',
      ellipsis: true,
    },
    {
      title: '审批时间',
      dataIndex: 'auditAt',
      ellipsis: true,
      render: (auditAt, row) => {
        return auditAt
      },
    },
    {
      title: '发布人',
      dataIndex: 'updateUserName',
      ellipsis: true,
      render(_, row) {
        return {
          children: row.updateUserName,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
    {
      title: '发布时间',
      dataIndex: 'updateAt',
      ellipsis: true,
      render(_, row) {
        return {
          children: row.updateAt,
          props: {
            rowSpan: row.rowSpan,
          },
        }
      },
    },
  ]
  return {
    list,
    listForNSE,
  }
}
