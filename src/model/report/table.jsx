import { Space, Button } from 'antd'
import './table.ctc.css'
import { getEnv } from '@/utils'
import {getConfigInfosec} from '@/config/website'

export const reportColumns = (req, isNSETarNO) => {
  const env = getEnv(req)
  const list = [
    {
      title: '旁路验证时间',
      dataIndex: 'verifyTime',
      width: 200,
      render: (_, record) => {
        return <span>{record.startReportTime}<b>至</b>{ record.endReportTime}</span>
      },
      onCell: (val, index) => {
        const { mergeFirstObj } = val
        let rowSpanVal = 0
        if (mergeFirstObj.index == 0) {
          //这一行是首行，需要合并余下的行
          rowSpanVal=mergeFirstObj.list > 0 ? mergeFirstObj.list : 0
        }
        if (index == 0 && mergeFirstObj.index!=0) {
          //当遇到分页，因为前一页合了一部分，需要把剩余的合并了
          rowSpanVal=mergeFirstObj.list-mergeFirstObj.index
        }
        return {
          rowSpan:rowSpanVal
        }
      }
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
      title: '总量',
      dataIndex: 'totalCount',
      render: (text) => {
        return <span className="fwb">{text}</span>
      },
    },
    {
      title: '差异量',
      dataIndex: 'diffCount',
      render: (text) => {
        return <span className="fwb cFF0000">{text}</span>
      },
    },
    {
      title: '生产拒绝率',
      dataIndex: 'onlineRejectRate',
      render: (onlineRejectRate) => {
        return <span className="fwb">{onlineRejectRate}</span>
      },
    },
    {
      title: '旁路拒绝率',
      dataIndex: 'bypassRejectRate',
      render: (bypassRejectRate) => {
        return <span className="fwb cFF0000">{bypassRejectRate}</span>
      },
    },
    {
      title: '差异抽样',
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
          title: '异常个数',
          dataIndex: 'expCount',
        },
        {
          title: '异常事件数',
          dataIndex: 'expEventCount',
        },
        {
          title: '异常事件抽样',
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
      render: (text,record) => {
        const url=record.newEngine==false?`${getConfigInfosec(env)}/event/${text}`:`/event-query/detailsView?eventId=${text}&actionKey=5`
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
      render: (text,record) => {
        const url=record.newEngine==false?`${getConfigInfosec(env)}/event/${text}`:`/event-query/detailsView?eventId=${text}&actionKey=5`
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
        return (
             <a href={`/event-query/detailsView?eventId=${text}`} target="_blank" rel="noreferrer">
             {text}
           </a>
        )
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
      render: (text) => {
        return <span className="fwb cFF0000">{text}</span>
      },
    },
    {
      title: '差异总量',
      dataIndex: 'diffCount',
      render: (text) => {
        return <span className="fwb cFF0000">{text}</span>
      },
    },
    {
      title: '旁路报告',
      dataIndex: 'releaseTarNo',
      render: (text, record) => {
        if (record.totalCount > 0) {
          return (
            <a href={`/publish/report?releaseOrderNo=${text}`} target="blank">
              查看
            </a>
          )
        }
        return <span>报告生成中</span>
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
    detail,
    detailForTarNo,
    ganntForDesc,
    eventErrDetail,
  }
}
