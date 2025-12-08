import React, { useEffect, useState } from 'react'
import { querystring } from '@ctrip/nfes-util'
import { byPassSample, getByPassDiff } from '@/services/bypass'
import { Table, Modal } from 'antd'
import ProTable from '@ant-design/pro-table'
import CollapseText from './CollapseText.jsx'

import { useSetState } from 'ahooks'
import './index.scss'
import { isTeant } from '@/utils/index.js'

const ruleTypeEnum = {
  fastRule: '规则',
  feature: '特征',
  scenes: '场景契约',
  attribute: '属性',
  sceneAttribute: '场景属性',
  standardAttribute: '标准属性',
}
//得到公用的合并单元格
function mergeCells(dataSource, type) {
  const objResult = {}
  const arr = [] //将数组重合成3个数组
  const arr1 = [] //每个组的长度
  const arr2 = [0] //每组的位置
  const arrResult = []
  let len = 0
  let typeResult
  dataSource.map((val) => {
    //eslint-disable-next-line no-restricted-syntax
    for (const i in val) {
      if (i == type) {
        typeResult = val[i]
      }
    }
    const objArray = objResult[typeResult] || []
    objArray.push(val)
    objResult[typeResult] = objArray
  })
  //eslint-disable-next-line guard-for-in
  for (const i in objResult) {
    arr.push(objResult[i])
  }
  arr.map((val) => {
    arr1.push(val.length)
    len += val.length
    arr2.push(len)
  })
  arrResult[0] = arr1
  arrResult[1] = arr2
  return arrResult
}
export default function Diffstat(props) {
  const { platform, tenantId } = props
  const [dataSource, setDataSource] = useState({})
  const [ruleType, setRuleType] = useState('')
  const [sampleDataSource, setSampleDataSource] = useState([])
  const [sceneDataSource, setSceneDataSource] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [sceneVisible, setSceneVisible] = useState(false)
  // const [, setRowData] = useState({})
  const [state, setState] = useSetState({
    title: '',
    subTitle: '',
  })

  useEffect(() => {
    const releaseTarNo = querystring('releaseOrderNo', location.href)
    console.log({ releaseTarNo })
    ;(async () => {
      const { body } = await getByPassDiff(releaseTarNo, platform, tenantId)
      //const body = servicedata.body
      const datasource = {}
      for (let key in body) {
        let formatBody = body[key].map((e) => e.details).flat()
        const data = []
        formatBody.forEach((item) => {
          data.push(item)
          if (item.details) {
            item.details.forEach((e) => {
              data.push({
                ...e,
                parentType: item.ruleType,
                scenesNo: item.ruleName,
              })
            })
          }
        })
        datasource[key] = formatBody
      }
      setDataSource(datasource)
    })()
  }, [platform, tenantId])
  const columnsFeatAttr = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      key: 'epNo',
      width: 150,
      render: (value, row, index) => {
        //在render中所有的合并都仅仅相对所有的 epNo 这一列来说，index从O开始计算
        const obj = {
          children: value,
          props: {},
        }
        const { ruleType } = row
        const arrResult = mergeCells(dataSource[ruleType], 'epNo')
        for (let i = 0; i < arrResult[0].length; i++) {
          if (index == arrResult[1][i]) {
            obj.props.rowSpan = arrResult[0][i]
          }
          if (index > arrResult[1][i] && index < arrResult[1][i + 1]) {
            obj.props.rowSpan = 0
          }
        }
        return obj
      },
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
      width: 100,
    },
    {
      title: '操作类型',
      dataIndex: 'operateType',
      width: 100,
      render: (value, row, index) => {
        console.log({ value, row, index })
        if (row.parentType) {
          return <div style={{ textIndent: '2em' }}>{value}</div>
        } else {
          return value
        }
      },
    },
    {
      title: '变更项类型',
      dataIndex: 'ruleType',
      valueEnum: ruleTypeEnum,
      width: 150,
      render: (value, row, index) => {
        console.log({ value, row, index })
        if (row.parentType) {
          return <div style={{ textIndent: '2em' }}>{value}</div>
        } else {
          return value
        }
      },
    },
    {
      title: '变更项名称',
      dataIndex: 'ruleName',
      width: 200,
    },
    {
      title: '生产',
      children: [
        {
          title: '有执行结果',
          dataIndex: 'onlineValue1',
          width: 150,
        },
        {
          title: 'default',
          dataIndex: 'onlineValue2',
          width: 150,
        },
      ],
    },
    {
      title: '旁路',
      children: [
        {
          title: '有执行结果',
          dataIndex: 'byPassValue1',
          width: 150,
        },
        {
          title: 'default',
          dataIndex: 'byPassValue2',
          width: 150,
        },
      ],
    },
    {
      title: '差异量',
      dataIndex: 'diffCount',
    },
    {
      title: '操作',
      render: (text, row) =>
        row.ruleType != 'scenes' && (
          <a
            onClick={async () => {
              const { epNo, ruleName, ruleType, scenesNo = '', requestSource = '' } = row
              const releaseTarNo = querystring('releaseOrderNo', location.href)

              const { body } = await byPassSample({
                epNo,
                releaseTarNo,
                ruleNo: ruleName,
                // ruleNo:"lxy_rule",
                platform,
                ruleType,
                scenesNo,
                requestSource,
              })
              setSampleDataSource(body)
              setRuleType(ruleType)

              // setRowData(row)
              // ruleTypeEnum[ruleType]
              setState({
                title: `(${ruleName}) ${ruleTypeEnum[ruleType]}抽样`,
                subTitle: `${ruleTypeEnum[ruleType]}结果`,
              })
              setModalVisible(true)
            }}>
            抽样
          </a>
        ),
    },
  ]

  const columnSceneAttribute = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      key: 'epNo',
      width: 150,
      render: (value, row, index) => {
        //在render中所有的合并都仅仅相对所有的 epNo 这一列来说，index从O开始计算
        const obj = {
          children: value,
          props: {},
        }
        const { ruleType } = row
        const arrResult = mergeCells(dataSource[ruleType], 'epNo')
        for (let i = 0; i < arrResult[0].length; i++) {
          if (index == arrResult[1][i]) {
            obj.props.rowSpan = arrResult[0][i]
          }
          if (index > arrResult[1][i] && index < arrResult[1][i + 1]) {
            obj.props.rowSpan = 0
          }
        }
        return obj
      },
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
      width: 100,
    },
    {
      title: '生产场景',
      dataIndex: 'onlineScene',
    },

    {
      title: '旁路场景',
      dataIndex: 'bypassScene',
    },

    {
      title: '场景差异数量',
      dataIndex: 'sceneDiffCount',
    },
    {
      title: '场景差异抽样',
      render: (text, row) => {
        return (
          <a
            onClick={async () => {
              const { epNo, ruleName, ruleType, scenesNo = '', requestSource = '' } = row
              const releaseTarNo = querystring('releaseOrderNo', location.href)

              const { body } = await byPassSample({
                epNo,
                releaseTarNo,
                ruleNo: ruleName,
                // ruleNo:"lxy_rule",
                platform,
                ruleType: 'scenes',
                scenesNo,
                requestSource,
              })
              setSceneDataSource(body)
              setSceneVisible(true)
            }}>
            抽样
          </a>
        )
      },
    },

    {
      title: '属性差异数量',
      dataIndex: 'attributeDiffCount',
    },

    {
      title: '属性差异抽样',
      render: (text, row) =>
        row.ruleType != 'scenes' && (
          <a
            onClick={async () => {
              const { epNo, ruleName, ruleType, scenesNo = '', requestSource = '' } = row
              const releaseTarNo = querystring('releaseOrderNo', location.href)

              const { body } = await byPassSample({
                epNo,
                releaseTarNo,
                ruleNo: ruleName,
                // ruleNo:"lxy_rule",
                platform,
                ruleType,
                scenesNo,
                requestSource,
              })
              setSampleDataSource(body)

              setRuleType(ruleType)

              if (ruleType == 'sceneAttribute') {
                setState({
                  title: ` ${ruleTypeEnum[ruleType]}抽样`,
                  subTitle: `${ruleTypeEnum[ruleType]}结果`,
                })
              } else {
                setState({
                  title: `(${ruleName}) ${ruleTypeEnum[ruleType]}抽样`,
                  subTitle: `${ruleTypeEnum[ruleType]}结果`,
                })
              }
              setModalVisible(true)
            }}>
            抽样
          </a>
        ),
    },
  ]
  const columnsRule = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      key: 'epNo',
      width: 150,
      render: (value, row, index) => {
        //在render中所有的合并都仅仅相对所有的 epNo 这一列来说，index从O开始计算
        const obj = {
          children: value,
          props: {},
        }
        const { ruleType } = row
        const arrResult = mergeCells(dataSource[ruleType], 'epNo')
        for (let i = 0; i < arrResult[0].length; i++) {
          if (index == arrResult[1][i]) {
            obj.props.rowSpan = arrResult[0][i]
          }
          if (index > arrResult[1][i] && index < arrResult[1][i + 1]) {
            obj.props.rowSpan = 0
          }
        }
        return obj
      },
    },
    {
      title: '请求来源',
      dataIndex: 'requestSource',
      width: 100,
    },
    {
      title: '操作类型',
      dataIndex: 'operateType',
      width: 100,
      render: (value, row, index) => {
        console.log({ value, row, index })
        if (row.parentType) {
          return <div style={{ textIndent: '2em' }}>{value}</div>
        } else {
          return value
        }
      },
    },
    {
      title: '变更项类型',
      dataIndex: 'ruleType',
      width: 150,
      valueEnum: ruleTypeEnum,
      render: (value, row, index) => {
        console.log({ value, row, index })
        if (row.parentType) {
          return <div style={{ textIndent: '2em' }}>{value}</div>
        } else {
          return value
        }
      },
    },
    {
      title: '变更项名称',
      dataIndex: 'ruleName',
      width: 200,
    },

    {
      title: '生产',
      children: [
        {
          title: '未命中',
          dataIndex: 'onlineValue1',
          width: 150,
        },
        {
          title: '命中',
          dataIndex: 'onlineValue2',
          width: 150,
        },
      ],
    },
    {
      title: '旁路',
      children: [
        {
          title: '未命中',
          dataIndex: 'byPassValue1',
          width: 150,
        },
        {
          title: '命中',
          dataIndex: 'byPassValue2',
          width: 150,
        },
      ],
    },
    {
      title: '差异量',
      dataIndex: 'diffCount',
    },
    {
      title: '操作',
      render: (text, row) =>
        row.ruleType != 'scenes' && (
          <a
            onClick={async () => {
              const { epNo, ruleName, ruleType, scenesNo = '', requestSource = '' } = row
              const releaseTarNo = querystring('releaseOrderNo', location.href)

              const { body } = await byPassSample({
                epNo,
                releaseTarNo,
                ruleNo: ruleName,
                // ruleNo:"lxy_rule",
                platform,
                ruleType,
                scenesNo,
                requestSource,
              })
              setSampleDataSource(body)
              setRuleType(ruleType)

              // setRowData(row)
              ruleTypeEnum[ruleType]
              setState({
                title: `(${ruleName}) ${ruleTypeEnum[ruleType]}抽样`,
                subTitle: `${ruleTypeEnum[ruleType]}结果`,
              })
              setModalVisible(true)
            }}>
            抽样
          </a>
        ),
    },
  ]
  const sampleColumns = [
    {
      title: state.title,
      children: [
        {
          title: '旁路',
          children: [
            // {
            //   title: '事件时间',
            //   dataIndex: 'requestTime',
            // },
            // {
            //   title: '事件ID',
            //   dataIndex: 'requestTime',
            //   render: (value, row) => row?.bypassSample?.eventId,
            // },
            {
              title: state.subTitle,
              width: 120,
              render: (value, row) => (
                <div className="result-w150">
                  <CollapseText content={row?.bypassSample?.ruleResult} />
                </div>
              ),
            },
            {
              title: '详情',
              dataIndex: 'requestTime',
              width: 78,
              render: (value, row) => {
                if (isTeant) return
                return (
                  <a
                    href={`/event-query/detailsView?eventId=${row?.bypassSample?.eventId}`}
                    target="_blank"
                    rel="noreferrer">
                    详情
                  </a>
                )
              },
            },
          ],
        },
        {
          title: '生产',
          children: [
            // {
            //   title: '事件时间',
            //   dataIndex: 'requestTime',
            // },
            // {
            //   title: '事件ID',
            //   dataIndex: 'requestTime',
            //   render: (value, row) => row?.onlineSample?.eventId,
            // },
            {
              title: state.subTitle,
              width: 120,
              render: (value, row) => (
                <div className="result-w150">
                  <CollapseText content={row?.onlineSample?.ruleResult} />
                </div>
              ),
            },
            {
              title: '详情',
              width: 78,
              dataIndex: 'requestTime',
              render: (value, row) => {
                if (isTeant) return

                return (
                  <a
                    href={`/event-query/detailsView?eventId=${row?.onlineSample?.eventId}`}
                    target="_blank"
                    rel="noreferrer">
                    详情
                  </a>
                )
              },
            },
          ],
        },
      ],
    },
  ]
  const sceneColumns = [
    {
      title: '抽样时间',
      dataIndex: 'requestTime',
    },
    {
      title: '旁路事件ID',
      dataIndex: 'eventId',
      render: (_, record) => {
        if (isTeant) {
          return record.bypassSample.eventId
        }
        return (
          <a
            target="_blank"
            href={`/event-query/detailsView?eventId=${record.bypassSample.eventId}`}
            rel="noreferrer">
            {record.bypassSample.eventId}
          </a>
        )
      },
    },
    {
      title: '生产事件ID',
      dataIndex: 'eventId',
      render: (_, record) => {
        if (isTeant) {
          return record.onlineSample.eventId
        }
        return (
          <a
            target="_blank"
            href={`/event-query/detailsView?eventId=${record.onlineSample.eventId}`}
            rel="noreferrer">
            {record.onlineSample.eventId}
          </a>
        )
      },
    },
  ]

  if (ruleType == 'sceneAttribute') {
    sampleColumns.unshift({
      title: '属性名称',
      dataIndex: 'subjectName',
      width: 150,
    })
  }
  const rendderDiff = () => {
    if (Object.keys(dataSource).length == 0) return
    let arr = []
    for (let key in dataSource) {
      if (['feature', 'scenes', 'attribute', 'standardAttribute'].includes(key)) {
        //这些类型用的表格格式
        arr.push(
          <>
            <div className="diff-item-title">变更详情统计{ruleTypeEnum[key]}</div>
            <ProTable
              dataSource={dataSource[key]}
              columns={columnsFeatAttr}
              pagination={false}
              bordered
              options={false}
              search={false}
              toolBarRender={false}
              headerTitle=""
              rowKey={'key'}
            />
          </>
        )
      } else if (['sceneAttribute'].includes(key)) {
        //这些类型用的表格格式
        arr.push(
          <>
            <div className="diff-item-title">变更详情统计{ruleTypeEnum[key]}</div>
            <ProTable
              dataSource={dataSource[key]}
              columns={columnSceneAttribute}
              pagination={false}
              bordered
              options={false}
              search={false}
              toolBarRender={false}
              headerTitle=""
              rowKey={'key'}
            />
          </>
        )
      } else {
        arr.push(
          <>
            <div className="diff-item-title">变更详情统计{ruleTypeEnum[key]}</div>
            <ProTable
              dataSource={dataSource[key]}
              columns={columnsRule}
              pagination={false}
              bordered
              options={false}
              search={false}
              toolBarRender={false}
              headerTitle=""
              rowKey={'key'}
            />
          </>
        )
      }
    }
    return arr.map((item) => {
      return (
        <div className="diff-item-20" key={Math.random()}>
          {item}
        </div>
      )
    })
  }
  return (
    <>
      <div className="content">
        {Object.keys(dataSource).length != 0 && (
          <div className="mb10  fs16 fwb mt20">差异详情统计</div>
        )}
        {rendderDiff()}
      </div>

      <Modal
        width={800}
        title="抽样"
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
        zIndex={1001}>
        <div className="of_auto">
          <Table
            dataSource={sampleDataSource}
            columns={sampleColumns}
            pagination={{ pageSize: 10 }}
            bordered></Table>
        </div>
      </Modal>
      <Modal
        width={800}
        title="场景差异抽样"
        open={sceneVisible}
        maskClosable={false}
        destroyOnHidden={true}
        destroyOnClose={true} //关闭时销毁 Modal 里的子元素,每次打开modal ,table组件重新渲染
        onOk={() => {
          //
        }}
        onCancel={() => {
          setSceneVisible(false)
        }}
        footer={false}
        zIndex={1001}>
        <div className="of_auto">
          <Table
            dataSource={sceneDataSource}
            columns={sceneColumns}
            pagination={{ pageSize: 10 }}
            bordered></Table>
        </div>
      </Modal>
    </>
  )
}
