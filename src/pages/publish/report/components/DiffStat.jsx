import React, { useEffect, useState } from 'react'
import { querystring } from '@ctrip/nfes-util'
import { byPassSample, getByPassDiff } from '@/services/bypass'
import { Table, Modal } from 'antd'
import ProTable from '@ant-design/pro-table'

import { useSetState } from 'ahooks'
import './index.scss'

const ruleTypeEnum = {
  fastRule: '规则',
  feature: '特征',
  scenes: '场景契约',
  attribute: '属性',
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
  const {platform}=props
  const [dataSource, setDataSource] = useState([])
  const [sampleDataSource, setSampleDataSource] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  // const [, setRowData] = useState({})
  const [state, setState] = useSetState({
    title: '',
    subTitle: '',
  })
  useEffect(() => {
    const releaseTarNo = querystring('releaseOrderNo', location.href)
    console.log({ releaseTarNo })
    ;(async () => {
      const { body } = await getByPassDiff(releaseTarNo,platform)
      let formatBody = body.map((e) => e.details).flat()
      const arr = []
      formatBody.forEach((item) => {
        arr.push(item)
        if (item.details) {
          item.details.forEach((e) => {
            arr.push({
              ...e,
              parentType: item.ruleType,
              scenesNo: item.ruleName,
            })
          })
        }
      })

      setDataSource(arr)
    })()
  }, [platform])

  const columns = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      key: 'epNo',
      render: (value, row, index) => {
        //在render中所有的合并都仅仅相对所有的 epNo 这一列来说，index从O开始计算
        const obj = {
          children: value,
          props: {},
        }
        const arrResult = mergeCells(dataSource, 'epNo')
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
      title: '操作类型',
      dataIndex: 'operateType',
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
    },
    {
      title: '旁路计算值1',
      dataIndex: 'byPassValue1',
      render: (value, row) => {
        if (row.ruleType === 'scenes') {
          const obj = {
            children: '请求量：' + row.byPassRequestCount,
            props: { colSpan: 2 },
          }
          return obj
        } else {
          return value
        }
      },
    },
    {
      title: '旁路计算值2',
      dataIndex: 'byPassValue2',
      render: (value, row) => {
        if (row.ruleType === 'scenes') {
          const obj = {
            children: '',
            props: { colSpan: 0 },
          }
          return obj
        } else {
          return value
        }
      },
    },
    {
      title: '生产计算值1',
      dataIndex: 'onlineValue1',
      render: (value, row) => {
        if (row.ruleType === 'scenes') {
          const obj = {
            children: '请求量：' + row.onlineRequestCount,
            props: { colSpan: 2 },
          }
          return obj
        } else {
          return value
        }
      },
    },
    {
      title: '生产计算值2',
      dataIndex: 'onlineValue2',
      render: (value, row) => {
        if (row.ruleType === 'scenes') {
          const obj = {
            children: '请求量：' + row.onlineRequestCount,
            props: { colSpan: 0 },
          }
          return obj
        } else {
          return value
        }
      },
    },
    {
      title: '操作',
      render: (text, row) =>
        row.ruleType != 'scenes' && (
          <a
            onClick={async () => {
              const { epNo, ruleName, ruleType, scenesNo = '' } = row
              const releaseTarNo = querystring('releaseOrderNo', location.href)

              const { body } = await byPassSample({
                epNo,
                releaseTarNo,
                ruleNo: ruleName,
                // ruleNo:"lxy_rule",
                ruleType,
                scenesNo,
              })
              setSampleDataSource(body)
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
            {
              title: '事件时间',
              dataIndex: 'requestTime',
            },
            {
              title: '事件ID',
              dataIndex: 'requestTime',
              render: (value, row) => row?.bypassSample?.eventId,
            },
            {
              title: state.subTitle,
              width: 120,
              render: (value, row) => (
                <span className="result-w150">{row?.bypassSample?.ruleResult}</span>
              ),
            },
            {
              title: '详情',
              dataIndex: 'requestTime',
              width: 78,
              render: (value, row) => (
                <a
                  href={`/event-query/detailsView?eventId=${row?.bypassSample?.eventId}`}
                  target="_blank"
                  rel="noreferrer">
                  详情
                </a>
              ),
            },
          ],
        },
        {
          title: '生产',
          children: [
            {
              title: '事件时间',
              dataIndex: 'requestTime',
            },
            {
              title: '事件ID',
              dataIndex: 'requestTime',
              render: (value, row) => row?.onlineSample?.eventId,
            },
            {
              title: state.subTitle,
              width: 120,
              render: (value, row) => (
                <span className="result-w150">{row?.onlineSample?.ruleResult}</span>
              ),
            },
            {
              title: '详情',
              width: 78,
              dataIndex: 'requestTime',
              render: (value, row) => (
                <a
                  href={`/event-query/detailsView?eventId=${row?.onlineSample?.eventId}`}
                  target="_blank"
                  rel="noreferrer">
                  详情
                </a>
              ),
            },
          ],
        },
      ],
    },
  ]
  return (
    <>
      <div className="content">
        <div className="mb10  fs16 fwb mt20">差异详情统计</div>
        {/* <ProTable></ProTable>*/}
        <ProTable
          dataSource={dataSource}
          columns={columns}
          pagination={false}
          bordered
          options={false}
          search={false}
          toolBarRender={false}
          headerTitle=""
          rowKey={'key'}></ProTable>
      </div>

      <Modal
        width={1200}
        title="抽样"
        visible={modalVisible}
        maskClosable={false}
        onOk={() => {
          //
        }}
        onCancel={() => {
          setModalVisible(false)
        }}
        zIndex={1001}>
        <div className="of_auto">
          <Table
            dataSource={sampleDataSource}
            columns={sampleColumns}
            pagination={false}
            bordered></Table>
        </div>
      </Modal>
    </>
  )
}
