import ProTable from '@ant-design/pro-table'
import { Modal, Table } from 'antd'
import { useState } from 'react'

import './index.scss'
import { render } from 'react-dom'
import { getDetailLink } from '@/utils/common'
import { diffGraph } from '@/services/bypass'
import GraphDiffModal from './GraphDiffModal'

const ruleTypeEnum = {
  fastRule: '规则',
  feature: '特征',
  scenes: '场景契约',
  attribute: '属性',
  sceneAttribute: '场景属性',
  standardAttribute: '标准属性',
}
export default function CurrreleaseTarDiff({ dataSource }) {
  const [ruleType, setRuleType] = useState('')
  const [graphSampleId, setGraphSampleId] = useState('')
  const [sampleDataSource, setSampleDataSource] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [tracelogVisible, setTracelogVisible] = useState(false)
  // const [, setRowData] = useState({})

  const columnsFeatAttr = [
    {
      title: '差异类型',
      dataIndex: 'type',
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
      hideInTable: true,
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
    },

    {
      title: '差异量',
      dataIndex: 'diffCount',
    },
    {
      title: '差异抽样',
      render: (text, row) => (
        <a
          onClick={async () => {
            const { type, sampleVos } = row

            setSampleDataSource(sampleVos)
            setRuleType(type)

            setModalVisible(true)
          }}>
          查看
        </a>
      ),
    },
  ]

  let columns = []
  const sampleColumns = [
    {
      title: '抽样时间',
      dataIndex: 'requestTime',
      width: 150,
    },
    {
      title: '生产事件ID',
      dataIndex: 'originEventId',
      render: (value, row) => (
        <a
          href={`/event-query/detailsView?eventId=${row?.originEventId}`}
          target="_blank"
          rel="noreferrer">
          {row.originEventId}
        </a>
      ),
    },
    {
      title: '旁路事件ID',
      dataIndex: 'bypassEventId',
      render: (value, row) => (
        <a
          href={`/event-query/detailsView?eventId=${row?.bypassEventId}`}
          target="_blank"
          rel="noreferrer">
          {row.bypassEventId}
        </a>
      ),
    },
    {
      title: '分值（生产）',
      dataIndex: 'onlineLevel',
      width: 120,
    },
    {
      title: '分值（旁路）',
      dataIndex: 'bypassLevel',
      width: 120,
    },
    {
      title: '差异原因',
      dataIndex: 'originEventId',
      render: (text, row) => (
        <div className="flex">
          <div className="w-[80px]">配置变更：</div>

          {row.reasonConfigs.map((item, index) => {
            return (
              <>
                <span>
                  {item.typeDesc}
                  <a
                    key="view"
                    target="_blank"
                    href={getDetailLink(item.configType, item.configName)}
                    rel="noreferrer">
                    {item.configName}
                  </a>
                </span>
              </>
            )
          })}
        </div>
      ),
    },

    {
      title: '差异tracelog',
      dataIndex: 'originEventId',
      fixed: 'right',
      width: 150,
      render: (text, row) => (
        <a
          onClick={async () => {
            const { type, graphSampleId } = row

            setGraphSampleId(graphSampleId)

            setTracelogVisible(true)
          }}>
          查看
        </a>
      ),
    },
  ]

  const funColumns = [
    {
      title: '特征名称',
      dataIndex: 'featureName',
      width: 150,
    },
    {
      title: '特征值',
      dataIndex: 'featureValue',
    },
    {
      title: '旁路事件ID',
      dataIndex: 'bypassEventId',
      render: (value, row) => (
        <a
          href={`/event-query/detailsView?eventId=${row?.bypassEventId}`}
          target="_blank"
          rel="noreferrer">
          {row.bypassEventId}
        </a>
      ),
    },
  ]
  if (ruleType == 'FunctionError') {
    columns = funColumns
  } else {
    columns = sampleColumns
  }

  return (
    <>
      <div className="content">
        <div className="mb10  fs16 fwb mt20 text-orange-400">当前发布单关联差异</div>

        <ProTable
          dataSource={dataSource}
          columns={columnsFeatAttr}
          pagination={false}
          bordered
          options={false}
          search={false}
          toolBarRender={false}
          headerTitle=""
          rowKey={'key'}
        />
      </div>

      <Modal
        width={1200}
        title="差异详情"
        open={modalVisible}
        maskClosable={false}
        destroyOnClose={true} //关闭时销毁 Modal 里的子元素,每次打开modal ,table组件重新渲染
        onOk={() => {
          //
        }}
        onCancel={() => {
          setModalVisible(false)
        }}
        footer={false}
        zIndex={1001}>
        <div className="of_auto">
          <Table
            dataSource={sampleDataSource}
            columns={columns}
            pagination={{ pageSize: 10 }}
            bordered></Table>
        </div>
      </Modal>

      <GraphDiffModal
        tracelogVisible={tracelogVisible}
        setTracelogVisible={setTracelogVisible}
        graphSampleId={graphSampleId}
      />
    </>
  )
}
