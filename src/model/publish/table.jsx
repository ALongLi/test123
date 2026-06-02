import { Space, Button, Tag, Tooltip } from 'antd'
// import { getEnv, platformEnum,platform } from '@/utils'
import { isPublishMenu } from '@/utils/publish'
import { dataSourceSelectArr } from '@/config/bypass'
import './table.less'
import { isTeant } from '@/utils/index'
import AuthWrapper from '@/components/AuthWrapper'
const publishTtitle = isPublishMenu() ? '发布单' : '旁路验证任务'

const list = (publishType) => {
  const list = [
    {
      title: `${publishTtitle}编号`,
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
      title: `${publishTtitle}名称`,
      width: 200,
      dataIndex: 'releaseTarName',
      render: (releaseTarName) => {
        return <span className="break-words break-all">{releaseTarName}</span>
      },
    },
    {
      title: '数据来源',
      width: 200,
      dataIndex: 'dataSource',
      render: (dataSource) => {
        // (dataSource === 'AUTONOMOUS_PUSH' ? '手动推送' : '实时流量')
        return dataSourceSelectArr.filter((item) => item?.value === dataSource)?.[0]?.desc || '-'
      },
    },
    // 来源租户字段
    {
      title: '来源租户',
      width: 200,
      dataIndex: 'relatedTenants',
      render: (value) => {
        return value?.map((item) => item.name).join(',') || '-'
        // return Array.isArray(value) ? value?.join(',') : value
      },
      hideInTable: !isTeant,
    },
    {
      title: '接入点',
      dataIndex: 'epNosDesc',
      width: 150,
      render: (epNosDesc) => {
        const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
        return <span className="break-all whitespace-break-spaces inline-block w150">{text}</span>
      },
      hideInTable: isTeant,
    },
    {
      title: '血缘依赖接入点',
      dataIndex: 'relatedEpNosDesc',
      width: 150,
      render: (relatedEpNosDesc) => {
        if (relatedEpNosDesc == '-' || relatedEpNosDesc.length == 0) return <></>
        const text = relatedEpNosDesc.join('\n\r')
        if (relatedEpNosDesc.length <= 5) {
          return <span className="break-all whitespace-break-spaces inline-block w150">{text}</span>
        } else if (relatedEpNosDesc.length > 5) {
          //血缘关联CP点太多的话，只取5个，鼠标移上去显示更多
          const sortDesc = relatedEpNosDesc.slice(0, 5).join('\n\r')
          return (
            <div className="relateEpTip">
              <Tooltip title={text}>
                <span className="break-all whitespace-break-spaces inline-block w150">
                  {sortDesc}
                </span>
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
        return <span className="whitespace-pre">{text}</span>
      },
    },
  ]

  /*从发布管理入口进入的，有查看、终止发布按钮
    从旁路验证入口进入的，有查看、验收通过按钮
    */
  if (isPublishMenu()) {
    list.push({
      title: '操作',
      key: 'action',
      width: 300,
      render: (text, record) => (
        <div className="w140">
          <Space size="middle">
            <Button type="primary" size="small">
              <a className="lookrow">查看</a>
            </Button>
            {record.statusDesc === '待审核' && (
              <Button type="primary" size="small">
                <a className="cancelAudit">终止发布</a>
              </Button>
            )}
            {record?.canRollBack === true && (
              <Tooltip title="回滚当前发布单。默认将配置回滚到上一个版本，若无历史版本，则会禁用当前版本。">
                <Button type="primary" size="small">
                  <a className="rollback">回滚</a>
                </Button>
              </Tooltip>
            )}
            {record?.canRollBack === true && (
              <AuthWrapper auth={['M00000122']}>
                <Tooltip title="回滚当前发布单以及之后发布的所有变更。">
                  <Button type="primary" size="small">
                    <a className="batchRollback">批量回滚</a>
                  </Button>
                </Tooltip>
              </AuthWrapper>
            )}
          </Space>
        </div>
      ),
    })
  } else {
    list.push({
      title: '操作',
      key: 'action',
      render: (text, record) => (
        <div className="w140">
          <Space size="middle">
            <Button type="primary" size="small">
              <a className="lookrow">查看</a>
            </Button>
            {record.statusDesc === '待审核' && (
              <Button type="primary" size="small">
                <a className="cancelAudit"> 取消审核</a>
              </Button>
            )}
          </Space>
        </div>
      ),
    })
  }
  return list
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

const detailForNSE = (recordClickState = {}) => {
  return [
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
      title: '类型',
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
    {
      title: '所属风险域',
      dataIndex: 'riskDomain',
      hideInTable: isTeant,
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
}

const detailForCart = [
  {
    title: '规则编号',
    dataIndex: 'ruleNo',
  },
  {
    title: '规则类型',
    dataIndex: 'ruleCartType',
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
    dataIndex: 'createUserName',
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
  },
]
const publishColumns = {
  list,
  detail,
  detailForNSE,
  detailForCart,
}
export { publishColumns }
