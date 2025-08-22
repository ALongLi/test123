import ProTable from '@ant-design/pro-table'
import { Modal, Table, Tooltip } from 'antd'
import { useState } from 'react'

import { getDetailLink } from '@/utils/common'
import GraphDiffModal from './GraphDiffModal'
import './index.scss'
import { QuestionCircleOutlined } from '@ant-design/icons'

export default function CurrreleaseTarDiff({ siteReport }) {
  const { reportDetails, functionContextLossDetails } = siteReport

  const [ruleType, setRuleType] = useState('')
  const [graphSampleId, setGraphSampleId] = useState('')
  const [sampleDataSource, setSampleDataSource] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [tracelogVisible, setTracelogVisible] = useState(false)
  // const [, setRowData] = useState({})

  const columnsFeatAttr = [
    {
      title: '差异原因',
      dataIndex: 'reasonConfigs',
      width: 350,
      render: (text, { isAssociationReleaseOrder, reasonConfigs }) => {
        if (isAssociationReleaseOrder) {
          return (
            <div className="flex">
              {/* 为空的未关联发布单做一下区别展示 */}
              <div className="w-[80px]">配置变更：</div>
              <div>
                {reasonConfigs.map((item, index) => {
                  return (
                    <>
                      <div>
                        {item.typeDesc}
                        <a
                          key="view"
                          target="_blank"
                          href={getDetailLink(item.configType, item.configName)}
                          rel="noreferrer">
                          {item.configName}
                        </a>
                      </div>
                    </>
                  )
                })}
              </div>
            </div>
          )
        } else {
          return (
            <span>
              无关联发布单
              <Tooltip title="系统无法关联到具体发布单的差异事件，建议关注">
                <QuestionCircleOutlined />
              </Tooltip>
            </span>
          )
        }
      },

      // render: (text, row, index) => {
      //   const obj = {
      //     children: '111',
      //     props: {},
      //   }

      //   // 合并相同内容的单元格
      //   if (index === 0 || reportDetails[index - 1].reasonConfigs.length != 0) {
      //     const count = reportDetails.filter((item) => item.reasonConfigs.length != 0).length
      //     obj.props.rowSpan = count
      //   } else {
      //     obj.props.rowSpan = 0
      //   }

      //   return obj
      // },
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
      hideInTable: true,
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      // render: (text, row, index) => {
      //   const obj = {
      //     children: text,
      //     props: {},
      //   }
      //   // 合并相同内容的单元格
      //   if (index === 0 || reportDetails[index - 1].epNo !== text) {
      //     const count = reportDetails.filter((item) => item.epNo === text).length
      //     obj.props.rowSpan = count
      //   } else {
      //     obj.props.rowSpan = 0
      //   }

      //   return obj
      // },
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
            setRuleType('other')

            setModalVisible(true)
          }}>
          查看
        </a>
      ),
    },
  ]

  const columnsFunc = [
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
      title: '失败量',
      dataIndex: 'diffCount',
    },
    {
      title: '失败抽样',
      render: (text, row) => (
        <a
          onClick={async () => {
            const { type, sampleVos } = row

            setSampleDataSource(sampleVos)
            setRuleType('函数错误')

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
    // {
    //   title: '差异原因',
    //   dataIndex: 'originEventId',
    //   render: (text, row) => (
    //     <div className="flex">
    //       <div className="w-[80px]">配置变更：</div>

    //       {row.reasonConfigs.map((item, index) => {
    //         return (
    //           <>
    //             <span>
    //               {item.typeDesc}
    //               <a
    //                 key="view"
    //                 target="_blank"
    //                 href={getDetailLink(item.configType, item.configName)}
    //                 rel="noreferrer">
    //                 {item.configName}
    //               </a>
    //             </span>
    //           </>
    //         )
    //       })}
    //     </div>
    //   ),
    // },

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
  if (ruleType == '函数错误') {
    columns = funColumns
  } else {
    columns = sampleColumns
  }

  return (
    <>
      {(functionContextLossDetails?.length > 0 || reportDetails?.length > 0) && (
        <div className="content p10 diffBorder mb-[10px] border-revert">
          <div className="mb10  fs16 fwb  text-orange-400">当前发布单需关注</div>

          {reportDetails && reportDetails.length > 0 && (
            <>
              <ProTable
                headerTitle={
                  <>
                    配置变更差异抽样
                    <Tooltip title="系统关联到当前发布单引起的差异事件">
                      <QuestionCircleOutlined />
                    </Tooltip>
                  </>
                }
                dataSource={reportDetails}
                columns={columnsFeatAttr}
                pagination={false}
                bordered
                options={false}
                search={false}
                // toolBarRender={false}
                rowKey={'key'}
              />
            </>
          )}
          {functionContextLossDetails && functionContextLossDetails.length > 0 && (
            <ProTable
              headerTitle="函数上下文获取失败"
              dataSource={functionContextLossDetails}
              columns={columnsFunc}
              pagination={false}
              bordered
              options={false}
              search={false}
              // toolBarRender={false}
              rowKey={'key'}
            />
          )}
        </div>
      )}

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
