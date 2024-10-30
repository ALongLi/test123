import React, { useEffect, useState } from 'react'
import { Space, Button, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
// import ProTable from '@ant-design/pro-table'
import '../index.ctc.css'
import { getEnv } from '@/utils'
import { getConfigInfosec } from '@/config/website'
import ProTable from '@ant-design/pro-table'
// import ProTable from '@ant-design/pro-table'
export default function SceneTable({
  sceneData,
  radioValue,
  onErrorSampleClick,
  onSceneSampleClick,
  onEventSampleClick,
  onSampleClick,
  ...props
}) {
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
      title: '场景',
      dataIndex: 'scene',
    },
    {
      title: (
        <Tooltip title="旁路验证时间段内的所有请求">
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
                <a className="lookrow" onClick={() => onSampleClick(record)}>
                  查看
                </a>
              </Button>
            )}
          </Space>
        </div>
      ),
    },
    {
      title: (
        <Tooltip title="旁路验证时间段内生产执行结果同旁路验证执行场景不一致">
          <span>
            场景差异量
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      dataIndex: 'sceneDiffCount',
    },
    {
      title: (
        <Tooltip title="在场景差异量中一分钟抽样一笔">
          <span>
            场景差异抽样
            <QuestionCircleOutlined className="ml3" />
          </span>
        </Tooltip>
      ),
      key: 'action',
      render: (record) => (
        <div className="w40">
          <Space size="middle">
            {record?.sceneDiffCount > 0 && (
              <Button type="primary" size="small">
                <a className="errorEvent" onClick={() => onSceneSampleClick(record)}>
                  查看
                </a>
              </Button>
            )}
          </Space>
        </div>
      ),
    },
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
            异常事件抽样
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
                <a className="errorEvent" onClick={() => onErrorSampleClick(record)}>
                  查看
                </a>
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
                <a className="resultEvent" onClick={() => onEventSampleClick(record)}>
                  查看
                </a>
              </Button>
            )}
          </Space>
        </div>
      ),
    },
  ]

  const [dataSources, setDataSources] = useState([])
  const [summaryData, setSummaryData] = useState([])
  useEffect(() => {
    if (radioValue == 'CTRIP') {
      setDataSources(sceneData.sceneCtripReportData)
      setSummaryData(sceneData.sceneCtripSummaryReport)
    } else if (radioValue == 'TRIP') {
      setDataSources(sceneData.sceneTripReportData)
      setSummaryData(sceneData.sceneTripSummaryReport)
    } else if (radioValue == 'TRAVIX') {
      setDataSources(sceneData.sceneTravixReportData)
      setSummaryData(sceneData.sceneTravixSummaryReport)
    }
  }, [radioValue])
  return (
    <>
      <ProTable
        columns={list}
        dataSource={summaryData}
        rowKey="key"
        pagination={false}
        options={false}
        search={false}></ProTable>
      <ProTable
        columns={list}
        headerTitle="时间分段结果"
        dataSource={dataSources}
        rowKey="id"
        pagination={false}
        options={false}
        search={false}></ProTable>
    </>
  )
}
