import ProTable from '@ant-design/pro-table'
import { Modal, Table, Tooltip } from 'antd'
import { useState } from 'react'

import { getDetailLink } from '@/utils/common'
import GraphDiffModal from './GraphDiffModal'
import './index.scss'
import { QuestionCircleOutlined } from '@ant-design/icons'
import ReactDiffViewer from 'react-diff-viewer-esm'
import { isTeant } from '@/utils'

export default function CurrreleaseTarDiff({ siteReport, onRowLikeDiff, leftDiff, rightDiff }) {
  const { reportDetails, functionContextLossDetails } = siteReport
  const [ruleType, setRuleType] = useState('')
  const [graphSampleId, setGraphSampleId] = useState('')
  const [sampleDataSource, setSampleDataSource] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [tracelogVisible, setTracelogVisible] = useState(false)
  // const [, setRowData] = useState({})

  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })

  const handleTableChange = (pagination) => {
    setPagination(pagination)
  }
  const getRowSpan = (data, index, obj) => {
    const currentPageData = data.slice(
      (pagination.current - 1) * pagination.pageSize,
      pagination.current * pagination.pageSize
    )

    const currentItem = currentPageData[index]
    if (!currentItem) return 0

    if (
      // index === 0 ||
      currentPageData[index]?.isAssociationReleaseOrder !=
      currentPageData[index - 1]?.isAssociationReleaseOrder
    ) {
      let rowSpan = 1
      for (let i = index + 1; i < currentPageData.length; i++) {
        if (
          currentPageData[i].isAssociationReleaseOrder ==
          currentPageData[index].isAssociationReleaseOrder
        ) {
          rowSpan++
        } else {
          break
        }
      }
      obj.props.rowSpan = rowSpan
    } else {
      obj.props.rowSpan = 0
    }
    return obj
  }
  const isRiskLabelTenant = window.tenantAndDomain?.rsk_tenant_id === 'risklabel'
  const columnsFeatAttr = [
    {
      title: '差异类型',
      dataIndex: 'isAssociationReleaseOrder',
      width: 350,
      // render: (text, { isAssociationReleaseOrder, reasonConfigs }) => {
      //   if (isAssociationReleaseOrder) {
      //     return '配置变更引起的差异'
      //   } else {
      //     return (
      //       <span>
      //         非配置变更引起的差异
      //         {/* <Tooltip title="系统无法关联到具体发布单的差异事件，建议关注">
      //           <QuestionCircleOutlined />
      //         </Tooltip> */}
      //       </span>
      //     )
      //   }
      // },

      render: (text, record, index) => {
        const obj = {
          children: text ? (
            '当前发布单配置变更'
          ) : (
            <>
              <span>
                未关联发布单
                <Tooltip title="系统无法关联到具体发布单的差异事件，建议关注">
                  <QuestionCircleOutlined />
                </Tooltip>
              </span>
            </>
          ),
          props: {},
        }
        // Calculate rowSpan
        getRowSpan(reportDetails, index, obj)
        return obj
      },
    },
    {
      title: '差异原因',
      dataIndex: 'reasonConfigs',
      width: 350,
      render: (text, { isAssociationReleaseOrder, reasonConfigs }) => {
        if (isAssociationReleaseOrder) {
          return (
            <div className="flex">
              {/* 为空的未关联发布单做一下区别展示 */}
              <div className="w-[70px]">配置变更：</div>
              <div>
                {reasonConfigs.map((item, index) => {
                  return (
                    <>
                      <div>
                        {item.typeDesc}：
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
            <div className="flex">
              {/* 为空的未关联发布单做一下区别展示 */}
              <div>
                {reasonConfigs.map((item, index) => {
                  return (
                    <>
                      <div>
                        {item.typeDesc}：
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
      title: isRiskLabelTenant ? '风险标签' : '接入点',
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
      render: (value, row) => {
        if (isTeant) {
          return row.originEventId
        }
        return (
          <a
            href={`/event-query/detailsView?eventId=${row?.originEventId}`}
            target="_blank"
            rel="noreferrer">
            {row.originEventId}
          </a>
        )
      },
    },
    {
      title: '旁路事件ID',
      dataIndex: 'bypassEventId',
      render: (value, row) => {
        if (isTeant) {
          return row.bypassEventId
        }
        return (
          <a
            href={`/event-query/detailsView?eventId=${row?.bypassEventId}`}
            target="_blank"
            rel="noreferrer">
            {row.bypassEventId}
          </a>
        )
      },
    },
    // 标签租户不展示
    ...(!isRiskLabelTenant
      ? [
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
            title: '差异明细',
            dataIndex: 'originEventId',
            fixed: 'right',
            width: 150,
            render: (text, row) => (
              <a
                onClick={async () => {
                  const { originEventId, bypassEventId } = row
                  await onRowLikeDiff(
                    {
                      ...row,
                      orginEventId: originEventId,
                    },
                    {
                      target: {
                        className: 'lookrow',
                      },
                    }
                  )
                }}>
                查看
              </a>
            ),
          },
        ]
      : []),
    {
      title: '差异分析路径',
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
      render: (value, row) => {
        if (isTeant) {
          return row.bypassEventId
        }
        return (
          <a
            href={`/event-query/detailsView?eventId=${row?.bypassEventId}`}
            target="_blank"
            rel="noreferrer">
            {row.bypassEventId}
          </a>
        )
      },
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
        <div className="content px-[10px] pb-0 diffBorder mb-[10px] border-revert">
          <div className=" py-[8px] fs16 fwb  text-orange-400">当前发布单需关注</div>

          {reportDetails && reportDetails.length > 0 && (
            <>
              <div className="diff-item-title">
                配置变更差异抽样
                <Tooltip title="系统关联到当前发布单引起的差异事件">
                  <QuestionCircleOutlined />
                </Tooltip>
              </div>

              <ProTable
                // headerTitle={
                //   <>
                //     配置变更差异抽样
                //     <Tooltip title="系统关联到当前发布单引起的差异事件">
                //       <QuestionCircleOutlined />
                //     </Tooltip>
                //   </>
                // }
                className={'pro_table_wrap'}
                dataSource={reportDetails}
                columns={columnsFeatAttr}
                // pagination={false}
                pagination={pagination}
                onChange={handleTableChange}
                bordered
                options={false}
                search={false}
                // toolBarRender={false}
                rowKey={'key'}
              />
            </>
          )}
          {functionContextLossDetails && functionContextLossDetails.length > 0 && (
            <>
              <div className="diff-item-title">函数上下文获取失败</div>

              <ProTable
                dataSource={functionContextLossDetails}
                className={'pro_table_wrap'}
                columns={columnsFunc}
                pagination={false}
                bordered
                options={false}
                search={false}
                // toolBarRender={false}
                rowKey={'key'}
              />
            </>
          )}
        </div>
      )}

      <Modal
        width={1200}
        title="差异详情"
        open={modalVisible}
        maskClosable={false}
        destroyOnHidden={true}
        destroyOnClose={true} //关闭时销毁 Modal 里的子元素,每次打开modal ,table组件重新渲染
        onOk={() => {
          //
        }}
        onCancel={() => {
          setModalVisible(false)
        }}
        footer={false}
        zIndex={90}>
        <div className="of_auto">
          <Table
            dataSource={sampleDataSource}
            columns={columns}
            pagination={{ pageSize: 5 }}
            bordered></Table>

          {leftDiff && rightDiff && (
            <div className="mt20 diffBorder ofa mah600">
              <ReactDiffViewer
                showDiffOnly={false}
                leftTitle={'生产版本'}
                rightTitle={'旁路版本'}
                oldValue={JSON.stringify(leftDiff, null, 4)}
                newValue={JSON.stringify(rightDiff, null, 4)}
              />
            </div>
          )}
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
