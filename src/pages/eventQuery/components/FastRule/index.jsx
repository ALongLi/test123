import React, { useState } from 'react'
import { Card, Radio, Row, Col, Table, Modal, Segmented } from 'antd'
import GraphView from '@/components/Graph2'
import NewAndOr from '@/components/NewAndOr'
import { useSelector } from 'react-redux'
import { resultCode } from '@/views/config/dataType'
import AuthWrapper from '@/components/AuthWrapper'
export default function Index(props) {
  const { dataSource, sync, tabKey, decisionResult = [] } = props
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

  let initialDomian = riskDomainList?.[0]?.value || ''
  if (riskDomainList.length > 1) { //有多个风险域，默认展示有决策结果的风险yu
    let found = false
    for (const domain of Object.keys(fastRule)) {
      if (found) break
      for (const item of fastRule[domain]) {
        if (item.ruleResult?.riskResult && item.ruleResult?.riskResult.riskResult != null) {
          initialDomian = domain
          found = true
          break
        }
      }
    }
  }
  const [domainVal, setDomainVal] = useState(initialDomian)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [snapshotData, setSnapshotData] = useState(null)
  const [fastRuleHit, setFastRuleHit] = useState('hit') //默认命中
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

  const filtFastRuleDetail = () => {
    //选中全部，直接返回数组
    if (fastRuleHit == 'all') {
      return fastRule[domainVal]
    } else {
      //选了命中，只返回有结果的
      return fastRule[domainVal]?.filter((item) => {
        return item.ruleResult?.riskResult != null
      })
    }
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

          <Col
            span={24}
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginBottom: '15px',
            }}>
            <Segmented
              value={fastRuleHit}
              options={[{ label: '全部', value: 'all' }, { label: '命中', value: 'hit' }]}
              className="segmented_content"
              onChange={(value) => { setFastRuleHit(value) }}
            />
          </Col>

          <Table
            dataSource={filtFastRuleDetail()}
            pagination={false}
            rowKey={(record) => record?.rule?.ruleNo}
            columns={[
              {
                title: '规则编号',
                dataIndex: 'paramName',
                render: (text, record) => {
                  return <a href={`/strategy-manage/rule-speed/detailsView?ruleNo=${record?.rule?.ruleNo}`} target="_blank">{record?.rule?.ruleNo}</a>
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
                  // 快速规则查看权限 
                  <AuthWrapper auth={['B00000183']}>
                    <a
                      onClick={() => {
                        handleSnapClick(record?.snapshot, record?.fastRuleConditionIds)
                      }}>
                      快照
                    </a>
                  </AuthWrapper>
                ),
              },
            ]}
          />
        </Row>

        <Modal
          title="快照"
          open={isModalVisible}
          onOk={handleCancel}
          width={'70%'}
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

          {/* <NewAndOr
            data={snapshotData?.conditionExpression}
            highlightID={snapshotData?.highlightID}
            mode="exec"
          /> */}
        </Modal>
      </Card>
    </>
  )
}
