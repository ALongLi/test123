import { Space, Button, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import './table.ctc.css'
import { getEnv, isTeant } from '@/utils'
import { getConfigInfosec } from '@/config/website'

// 旁路验证报告的表格项
export const reportColumns = (req, isNSETarNO) => {
  const env = getEnv(req)
  const list = [
    {
      title: '旁路验证时间',
      dataIndex: 'verifyTime',
      width: 200,
      render: (_, record) => {
        return (
          <span>
            {record.startReportTime}
            <b>至</b>
            {record.endReportTime}
          </span>
        )
      },
      onCell: (val, index) => {
        const { mergeFirstObj } = val
        let rowSpanVal = 0
        if (mergeFirstObj.index == 0) {
          //这一行是首行，需要合并余下的行
          rowSpanVal = mergeFirstObj.list > 0 ? mergeFirstObj.list : 0
        }
        if (index == 0 && mergeFirstObj.index != 0) {
          //当遇到分页，因为前一页合了一部分，需要把剩余的合并了
          rowSpanVal = mergeFirstObj.list - mergeFirstObj.index
        }
        return {
          rowSpan: rowSpanVal,
        }
      },
      // render(_, row) {
      //   return {
      //     children: <span dangerouslySetInnerHTML={{ __html: row.verifyTime }}></span>,
      //     props: {
      //       rowSpan: row.rowSpan,
      //     },
      //   }
      // },
      //return <span className="wspre">{text}</span>
      // return <span dangerouslySetInnerHTML={{__html:text}}></span>
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
    },
    {
      title: (
        <Tooltip title="旁路验证请求数量">
          <span>
            总量
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'totalCount',
      render: (text) => {
        return <span className="fwb">{text}</span>
      },
    },
    {
      title: (
        <Tooltip title="旁路验证时间段内生产执行结果同旁路验证执行结果不一致;(包括决策分、决策结果、决策码任意存在差异，则都会标记为差异)">
          <span>
            差异量
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'diffCount',
      render: (text) => {
        return (
          <span className="fwb " style={{ color: text == 0 ? '' : 'red' }}>
            {text}
          </span>
        )
      },
    },
    {
      title: (
        <Tooltip title="生产执行结果，决策分>=200以上的请求/总请求">
          <span>
            生产拒绝率
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'onlineRejectRate',
      render: (onlineRejectRate) => {
        return <span className="fwb">{onlineRejectRate}</span>
      },
    },
    {
      title: (
        <Tooltip title="旁路执行结果,决策分>=200以上的请求/总请求">
          <span>
            旁路拒绝率
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'bypassRejectRate',
      render: (text, { onlineRejectRate, bypassRejectRate }) => {
        return (
          <span
            className="fwb "
            style={{ color: onlineRejectRate == bypassRejectRate ? '' : 'red' }}>
            {bypassRejectRate}
          </span>
        )
      },
    },
    {
      title: (
        <Tooltip title="在差异量中一分钟抽样一笔">
          <span>
            差异抽样
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      key: 'action',
      render: (record) => (
        <div className="w40">
          <Space size="middle">
            {record.diffItems.length > 0 && (
              <Button type="primary" size="small">
                <a className="lookrow">查看</a>
              </Button>
            )}
          </Space>
        </div>
      ),
    },
  ]

  const subList = [
    {
      title: '旁路验证时间',
      dataIndex: 'verifyTime',
      width: 200,
      render: (_, record) => {
        return (
          <span>
            {record.startReportTime}
            <b>至</b>
            {record.endReportTime}
          </span>
        )
      },
      onCell: (val, index) => {
        const { mergeFirstObj } = val
        let rowSpanVal = 0
        if (mergeFirstObj.index == 0) {
          //这一行是首行，需要合并余下的行
          rowSpanVal = mergeFirstObj.list > 0 ? mergeFirstObj.list : 0
        }
        if (index == 0 && mergeFirstObj.index != 0) {
          //当遇到分页，因为前一页合了一部分，需要把剩余的合并了
          rowSpanVal = mergeFirstObj.list - mergeFirstObj.index
        }
        return {
          rowSpan: rowSpanVal,
        }
      },
      // render(_, row) {
      //   return {
      //     children: <span dangerouslySetInnerHTML={{ __html: row.verifyTime }}></span>,
      //     props: {
      //       rowSpan: row.rowSpan,
      //     },
      //   }
      // },
      //return <span className="wspre">{text}</span>
      // return <span dangerouslySetInnerHTML={{__html:text}}></span>
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
    },
    {
      title: (
        <Tooltip title="旁路验证请求数量">
          <span>
            总量
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'totalCount',
      render: (text) => {
        return <span className="fwb">{text}</span>
      },
    },
    {
      title: (
        <Tooltip title="旁路验证时间段内生产执行结果同旁路验证执行结果不一致;(包括决策分、决策结果、决策码任意存在差异，则都会标记为差异)">
          <span>
            子事件差异量
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'diffCount',
      render: (text) => {
        return (
          <span className="fwb " style={{ color: text == 0 ? '' : 'red' }}>
            {text}
          </span>
        )
      },
    },
    {
      title: (
        <Tooltip title="在差异量中一分钟抽样一笔">
          <span>
            差异抽样
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      key: 'action',
      render: (record) => (
        <div className="w40">
          <Space size="middle">
            {record.diffItems.length > 0 && (
              <Button type="primary" size="small">
                <a className="lookrow">查看</a>
              </Button>
            )}
          </Space>
        </div>
      ),
    },
  ]
  if (isNSETarNO) {
    //nse发布单再加三列
    list.push(
      ...[
        {
          title: (
            <Tooltip title="区别于default的异常个数(服务查询异常，参数异常等)">
              <span>
                异常个数
                <QuestionCircleOutlined className="ml3" />
              </span>
            </Tooltip>
          ),
          dataIndex: 'expCount',
        },
        {
          title: (
            <Tooltip title="异常个数对应的事件数去重">
              <span>
                异常事件数
                <QuestionCircleOutlined className="ml3" />
              </span>
            </Tooltip>
          ),
          dataIndex: 'expEventCount',
        },
        {
          title: (
            <Tooltip title="异常事件中一分钟抽样一笔">
              <span>
                异常事抽样
                <QuestionCircleOutlined className="ml3" />
              </span>
            </Tooltip>
          ),
          key: 'action',
          render: (record) => (
            <div className="w40">
              <Space size="middle">
                {record?.expEventCount > 0 && (
                  <Button type="primary" size="small">
                    <a className="errorEvent">查看</a>
                  </Button>
                )}
              </Space>
            </div>
          ),
        },

        {
          title: (
            <Tooltip>
              <span>
                旁路结果校验不通过量
                {/* <QuestionCircleOutlined className="ml3" /> */}
              </span>
            </Tooltip>
          ),
          key: 'resultValidateFailCount',

          render: (record) => (
            <span className="fwb" style={{ color: '#ff0033' }}>
              {record?.resultValidateFailCount}
            </span>
          ),
        },
        {
          title: (
            <Tooltip>
              <span>
                结果校验抽样
                {/* <QuestionCircleOutlined className="ml3" /> */}
              </span>
            </Tooltip>
          ),
          key: 'action',
          render: (record) => (
            <div className="w40">
              <Space size="middle">
                {record?.resultValidateFailCount > 0 && (
                  <Button type="primary" size="small">
                    <a className="resultEvent">查看</a>
                  </Button>
                )}
              </Space>
            </div>
          ),
        },
      ]
    )
  }
  const detail = [
    {
      title: '抽样时间',
      dataIndex: 'requestTime',
    },
    {
      title: '生产事件ID',
      dataIndex: 'orginEventId',
      width: 150,
      render: (text, record) => {
        if (isTeant) return text

        const url =
          record.newEngine == false
            ? `${getConfigInfosec(env)}/event/${text}`
            : `/event-query/detailsView?eventId=${text}&actionKey=5`
        return (
          <a href={url} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      },
    },
    {
      title: '旁路事件ID',
      dataIndex: 'bypassEventId',
      width: 150,
      render: (text, record) => {
        if (isTeant) return text

        const url =
          record.newEngine == false
            ? `${getConfigInfosec(env)}/event/${text}`
            : `/event-query/detailsView?eventId=${text}&actionKey=5`
        return (
          <a href={url} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      },
    },
    {
      title: '分值(生产)',
      dataIndex: '',
      render: (_, text) => {
        if (text.originMutiRiskLevel)
          return (
            <span>
              {text.originMutiRiskLevel}/{text.originRiskLevel}
            </span>
          )
        return <span>{text.originRiskLevel}</span>
      },
    },
    {
      title: '分值(旁路)',
      dataIndex: '',
      render: (_, text) => {
        if (text.bypassMutiRiskLevel)
          return (
            <span>
              {text.bypassMutiRiskLevel}/{text.bypassRiskLevel}
            </span>
          )
        return <span>{text.bypassRiskLevel}</span>
      },
    },
    {
      title: '差异明细',
      dataIndex: '',
      render: (_, text) => {
        return (
          <Button type="primary" size="small">
            <a className="lookrow">查看</a>
          </Button>
        )
      },
    },
  ]

  const eventErrDetail = [
    {
      title: '抽样时间',
      dataIndex: 'requestTime',
    },
    {
      title: '异常事事件ID',
      dataIndex: 'eventId',
      render: (text) => {
        if (isTeant) return text
        return (
          <a href={`/event-query/detailsView?eventId=${text}`} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      },
    },
  ]

  const resultErrDetail = [
    {
      title: '抽样时间',
      dataIndex: 'requestTime',
    },
    {
      title: '旁路eventID',
      dataIndex: 'bypassEventId',
      render: (text) => {
        if (isTeant) return text

        return (
          <a href={`/event-query/detailsView?eventId=${text}`} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      },
    },
    {
      title: '校验详情',
      dataIndex: 'errors',
      render: (text) => {
        return text?.join(',')
      },
    },
  ]
  const detailForTarNo = [
    {
      title: '旁路开始时间',
      dataIndex: 'verifyStartTime',
    },
    {
      title: '旁路结束时间',
      dataIndex: 'verifyEndTime',
    },
    {
      title: '抽样总量',
      dataIndex: 'totalCount',
      render: (text, { totalCount, tripTotalCount, releaseTarNo, ...rest }) => {
        return releaseTarNo && <span className="fwb cFF0000">{text}</span>
      },
    },
    {
      title: '差异总量',
      dataIndex: 'diffCount',
      render: (text, { diffCount, tripDiffCount, releaseTarNo, ...rest }) => {
        return releaseTarNo && <span className="fwb cFF0000">{text}</span>
      },
    },
    {
      title: '旁路报告',
      dataIndex: 'releaseTarNo',
      render: (text, { tripTotalCount, totalCount, ...record }) => {
        if (totalCount > 0) {
          return (
            <a href={`/publish/report?releaseOrderNo=${text}`} target="blank">
              查看
            </a>
          )
        }
        return (
          <span>
            报告生成中，
            <span className="text-orange-400">旁路请求量过少，可能需要增加旁路观察时间</span>
          </span>
        )
      },
    },
  ]
  const ganntForDesc = [
    {
      title: '关联发布单',
      dataIndex: 'releaseTarNo',
    },
    {
      title: '旁路验证时间',
      dataIndex: 'verifyEndTime',
      render: (val, record) => {
        return (
          <span>
            {record.verifyStartTime}至{record.verifyEndTime}
          </span>
        )
      },
    },
    {
      title: 'CP点',
      dataIndex: 'epNos',
      render: (val) => {
        return <span className="wspre">{val.join('\n\r')}</span>
      },
    },
  ]
  return {
    list,
    subList,
    detail,
    detailForTarNo,
    ganntForDesc,
    eventErrDetail,
    resultErrDetail,
  }
}
