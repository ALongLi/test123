import React, { useState } from 'react'
import { Card, Radio, Row, Col, Table, Modal } from 'antd'
import GraphView from '@/components/Graph2'
import { useSelector } from 'react-redux'
import { resultCode } from '@/views/config/dataType'
export default function Index(props) {
  const { dataSource, sync, tabKey,decisionResult = [] } = props
  const authDomains = useSelector(({ common }) => common?.userInfo?.authDomains)

  const authDomainMap = authDomains.reduce((pre, next) => {
    let authItem = next.split('-')
    pre[authItem[0]] = `${authItem[1]}(${authItem[0]})`
    return pre
  }, {})
  const fastRule = dataSource?.fastRuleMap?.[sync] || {}
  const riskDomainList = Object.keys(fastRule)
    .map((key) => ({
      label: authDomainMap[key],
      value: key,
    }))
    .filter((item) => item.label)
  console.log('riskDomainList',riskDomainList)
  const [domainVal, setDomainVal] = useState(riskDomainList?.[0]?.value || '')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [snapshotData, setSnapshotData] = useState(null)
  const domainChange = (e) => {
    setDomainVal(e.target.value)
  }
  const handleSnapClick = (snapshot, highlightID) => {
    snapshot.highlightID = highlightID

    const conditionObj = JSON.parse(snapshot.conditionExpression)
    conditionObj.conditions.forEach((item) => {
      item.conditions.forEach((item2) => {
        const { id, leftValue } = item2
        if (highlightID.includes(id)) {
          // 高亮的id，运行了，找到运行时的值，快速规则
          item2.runtimeValue = dataSource?.riskFact?.properties[leftValue]
        }
      })
    })

    snapshot.conditionExpression = JSON.stringify(conditionObj)
    setSnapshotData(snapshot)
    setIsModalVisible(true)
  }
  const handleCancel = () => {
    setIsModalVisible(false)
  }
  return (
    <>
      <Card
        title="快速规则"
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
        <Row justify="end">
          <Col
            span={24}
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginBottom: '15px',
            }}>
            <Radio.Group
              defaultValue={riskDomainList?.[0]?.value}
              value={domainVal}
              buttonStyle="solid"
              optionType="button"
              options={riskDomainList}
              onChange={domainChange}></Radio.Group>
          </Col>
          <Table
            dataSource={fastRule[domainVal]}
            pagination={false}
            rowKey={(record) => record?.rule?.ruleNo}
            columns={[
              {
                title: '规则编号',
                dataIndex: 'paramName',
                render: (text, record) => {
                  return record?.rule?.ruleNo
                },
              },
              {
                title: '规则名称',
                dataIndex: 'paramName',
                render: (text, record) => {
                  return record?.rule?.ruleDesc
                },
              },
              {
                title: '决策结果',
                dataIndex: 'paramName',
                render: (text, record) => {
                  const key = record?.ruleResult?.riskResult?.riskResult
                  return decisionResult?.filter((item) => item.value === key)?.[0]?.label || key
                },
              },
              {
                title: '风险分值',
                dataIndex: 'paramName',
                render: (text, record) => {
                  return record?.ruleResult?.riskResult?.riskLevel
                },
              },

              {
                title: '决策码',
                dataIndex: 'paramDesc',
                render: (text, record) => {
                  const _ = record?.ruleResult?.riskResult?.riskCodes
                  return (
                    <>
                      {Array.isArray(_)
                        ? _.map((item) => (
                            <div color="blue" key={item}>
                              {item}
                            </div>
                          ))
                        : _}
                    </>
                  )
                },
              },
              {
                title: '事件快照',
                dataIndex: 'dataType',
                ellipsis: true,
                render: (text, record) => (
                  <a
                    onClick={() => {
                      handleSnapClick(record?.snapshot, record?.fastRuleConditionIds)
                    }}>
                    快照
                  </a>
                ),
              },
            ]}
          />
        </Row>

        <Modal
          title="快照"
          open={isModalVisible}
          onOk={handleCancel}
          width={1000}
          footer={null}
          onCancel={handleCancel}>
          <GraphView
            // id="graph-strategy-event"
            id={'graph-strategy-event' + tabKey}
            graphData={snapshotData?.conditionExpression}
            highlightID={snapshotData?.highlightID}
            mode="view"
            className="mih500 graphBorder w100b graph-strategy-event-container"
          />
        </Modal>
      </Card>
    </>
  )
}
