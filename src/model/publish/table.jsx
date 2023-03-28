import { Space, Button, Tag, Tooltip } from 'antd'
import { getEnv } from '@/utils'
import { isPublishMenu} from '@/utils/publish'
// import localeValues from 'antd/lib/locale/zh_CN'
import './table.ctc.css'
import './table.less'
export const publishColumns = (req, anyRule) => {
  const publishTtitle=isPublishMenu()?'发布单':'旁路验证任务'
  const env = getEnv(req)
  const list = [
    {
      title: `${publishTtitle}编号`,
      dataIndex: 'releaseTarNo',
    },
    {
      title: `${publishTtitle}名称`,
      width: 200,
      dataIndex: 'releaseTarName',
      render: (releaseTarName) => {
        return <span className="wwbw wbba">{releaseTarName}</span>
      },
    },
    {
      title: '数据来源',
      width: 200,
      dataIndex: 'dataSource',
      render: (dataSource) => (dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量'),
    },
    {
      title: '接入点',
      dataIndex: 'epNosDesc',
      width: 150,
      render: (epNosDesc) => {
        const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
        return <span className="wbba wsbs dib w150">{text}</span>
      },
    },
    {
      title: '血缘依赖接入点',
      dataIndex: 'relatedEpNosDesc',
      width: 150,
      render: (relatedEpNosDesc) => {
        if (relatedEpNosDesc == '-' || relatedEpNosDesc.length == 0) return <></>
        const text = relatedEpNosDesc.join('\n\r')
        if (relatedEpNosDesc.length <= 5) {
          return <span className="wbba wsbs dib w150">{text}</span>
        } else if (relatedEpNosDesc.length > 5) {
          //血缘关联CP点太多的话，只取5个，鼠标移上去显示更多
          const sortDesc = relatedEpNosDesc.slice(0, 5).join('\n\r')
          return (
            <div className="relateEpTip">
              <Tooltip title={text}>
                <span className="wbba wsbs dib w150">{sortDesc}</span>
              </Tooltip>
            </div>
          )
        }
      },
    },
    {
      title: '旁路时长(分钟)',
      dataIndex: 'time',
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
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
      title: '执行方式',
      dataIndex: 'isSync',
      render: (isSync) => {
        if (isSync === true) return <span>正式</span>
        else if (isSync === false) return <span>观察</span>
        else return '-'
      },
    },
    {
      title: `${publishTtitle}状态`,
      dataIndex: 'statusDesc',
      width: 120,
      render: (text) => {
        return <span className="wspre">{text}</span>
      },
    },

  ]

  /*从发布管理入口进入的，有查看、终止发布按钮
  从旁路验证入口进入的，有查看、验收通过按钮
  */
  if (isPublishMenu()) {
    list.push(    {
      title: '操作',
      key: 'action',
      render: (text, record) => (
        <div className="w140">
          <Space size="middle">
            <Button type="primary" size="small">
              <a className="lookrow">查看</a>
            </Button>
            {
              record.statusDesc === '待审核' && (
                <Button type="primary" size="small">
                  <a className="cancelAudit">终止发布</a>
                </Button>
              )
            }
          </Space>
        </div>
      ),
    })
  } else {
    list.push(    {
      title: '操作',
      key: 'action',
      render: (text, record) => (
        <div className="w120">
          <Space size="middle">
            <Button type="primary" size="small">
              <a className="lookrow">查看</a>
            </Button>
            {record.statusDesc == '已发布' && (
              <Button type="primary" size="small">
                <a className="updaterow">验收通过</a>
              </Button>
            )}
          </Space>
        </div>
      ),
    })
  }
  const detail = [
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
          <span className="wspre fwb">
            {whitespace}
            <Tag color="blue">{ruleNo}</Tag>
          </span>
        ) : (
          <Tag color="blue" className="fwb">
            {ruleNo}
          </Tag>
        )
      },
    },
    {
      title: '规则类型',
      dataIndex: 'ruleCartTypeDesc',
      render: (text) => {
        return <span className="wspre">{text}</span>
      },
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
    },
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
  const detailForNSE = [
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
          <span className="wspre fwb">
            {whitespace}
            <Tag color="blue">{ruleNo}</Tag>
          </span>
        ) : (
          <Tag color="blue" className="fwb">
            {ruleNo}
          </Tag>
        )
      },
    },
    {
      title: '类型',
      dataIndex: 'ruleCartTypeDesc',
      render: (text) => {
        return <span className="wspre">{text}</span>
      },
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
    },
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

  const detailForCart = [
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
    },
    {
      title: '规则类型',
      dataIndex: 'ruleCartType',
      render: (text) => {
        return <span className="wspre">{text}</span>
      },
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
    },
    {
      title: '操作人',
      dataIndex: 'createUserName',
    },
    {
      title: '操作时间',
      dataIndex: 'createAt',
    },
  ]
  const approvelist = [
    {
      title: '发布单编号',
      dataIndex: 'releaseTarNo',
    },
    {
      title: '发布单名称',
      width: 200,
      dataIndex: 'releaseTarName',
      render: (releaseTarName) => {
        return <span className="wwbw wbba">{releaseTarName}</span>
      },
    },
    {
      title: '接入点',
      dataIndex: 'epNos',
      render: (epNos) => {
        const text = epNos.length > 0 && epNos.join('\n\r')
        return <span className="wspre">{text}</span>
      },
    },
    {
      title: '旁路时长(分钟)',
      dataIndex: 'time',
    },
    {
      title: '所属平台',
      dataIndex: 'platform',
    },
    {
      title: '所属团队',
      dataIndex: 'teamdesc',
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
      dataIndex: 'status',
      width: 120,
      render: (text) => {
        return <span className="wspre">{text}</span>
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
  return {
    list,
    detail,
    detailForNSE,
    detailForCart,
    approvelist,
  }
}
