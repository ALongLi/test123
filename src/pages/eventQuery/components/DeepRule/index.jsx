import React, { useState, useEffect } from 'react'
import { Card, Radio, Row, Col, Table, Modal, Segmented } from 'antd'
import GraphView from '@/components/Graph2'
import NewAndOr from '@/components/NewAndOr'
import { useSelector } from 'react-redux'
import { resultCode } from '@/views/config/dataType'
import AuthWrapper from '@/components/AuthWrapper'
import queryString from 'query-string'
import { getSimEventDetail } from '@/services/emulation'
import {LeftType} from '@/config/common'
import { getDetail } from '@/services/strategy-manage/rule-depth'
export default function Index(props) {
  const query=queryString.parse(location.search)
  const [isModalVisible,setIsModalVisible]=useState(false)
  const [deepRuleHit, setDeepRuleHit] = useState('hit') //默认命中
  const [data,setData]=useState({})
  const [deepRuleList,setDeepRuleList]=useState([])
  const [snapshotData,setSnapshotData]=useState({})

  const handleCancel = () => {
    setIsModalVisible(false)
  }

  const handleSnapClick = (snapshot, highlightID) => {
    snapshot.highlightID = highlightID

    const conditionObj = JSON.parse(snapshot.conditionExpression)
    conditionObj.conditions.forEach((item) => {
      item.conditions.forEach((item2) => {
        const { id, leftValue,leftType:type } = item2
        if (highlightID[id] != undefined) {
          // 高亮的id，运行了，找到运行时的值，快速规则
          if(type==LeftType.ATTRIBUTE){
            item2.runtimeValue = data.eventQueryDetailVo?.riskFact?.attributes?.[leftValue]?.value
          }
          if(type==LeftType.FEATURE){
            item2.runtimeValue = data.eventQueryDetailVo?.riskFact?.features?.[leftValue]?.value
          }
         
        }
      })
    })

    snapshot.conditionExpression = JSON.stringify(conditionObj)
    setSnapshotData(snapshot)
    
    setIsModalVisible(true)
  }

  const filtRuleDetail = () => {
    //选中全部，直接返回数组
    if(deepRuleHit=='all'){
      //全部
      return deepRuleList
    }
    const newdata=deepRuleList.filter((item)=>{
      return item.finalResult==true
    })
    return newdata
  }

  useEffect(() => {
    const geteventbody = async () => {
      const { code, body } = await getSimEventDetail({ eventId: query.eventId })
      if (code == '0') {
        setData(body)
        let deepruleList = []
        const simDeepRuleResults = body.eventQueryDetailVo?.riskFact?.simDeepRuleResults || {}
        for (let key in simDeepRuleResults) {
          const item = simDeepRuleResults[key]
          deepruleList.push({
            ruleNo: key,
            ...item.riskResult,
            conditionResults: item.conditionResult.conditionResults,
            finalResult: item.conditionResult.finalResult,
            ruleVersion:item.ruleVersion
          })
        }
        setDeepRuleList(deepruleList)
      }
      //}
    }
    geteventbody()
  }, [])
  return (
    <>
      <Card
        title="深度规则"
        variant="borderless"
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
            <Segmented
              value={deepRuleHit}
              options={[
                { label: '全部', value: 'all' },
                { label: '命中', value: 'hit' },
              ]}
              className="segmented_content"
              onChange={(value) => {
                setDeepRuleHit(value)
              }}
            />
          </Col>

          <Table
            dataSource={filtRuleDetail()}
            pagination={false}
            rowKey={'ruleNo'}
            columns={[
              {
                title: '规则编号',
                dataIndex: 'ruleNo',
                render: (text, record) => {
                  return (
                    <a
                      href={`/strategy-manage/rule-depth/detailsView?ruleNo=${text}`}
                      target="_blank"
                      rel="noreferrer">
                      {text}
                    </a>
                  )
                },
              },
              {
                title: '风险分值',
                dataIndex: 'riskLevel',
              },
              {
                title:'风险码',
                dataIndex:'riskCodes'
              },
              {
                title: '决策码',
                dataIndex: 'decisionCodes',
              },
              {
                title: '事件快照',
                dataIndex: 'dataType',
                ellipsis: true,
                render: (text, record) => (
                  // 快速规则查看权限
                  <AuthWrapper auth={['B00000183']}>
                    <a
                      onClick={async() => {
                        //handleSnapClick(record?.snapshot, record?.fastRuleConditionIds)
                        const {body,code}=await getDetail({
                          ruleNo:record.ruleNo,
                          ruleVersion:record.ruleVersion,
                        })
                        
                        if(code=='0'){
                          handleSnapClick(body,record.conditionResults)
                          // setSnapshotData({
                          //   ...body,
                          //   conditionResults:record.conditionResults
                          // })
                         
                        }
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
          <NewAndOr
            data={snapshotData?.conditionExpression}
            highlightID={snapshotData?.highlightID}
            mode="exec"
          />
        </Modal>
      </Card>
    </>
  )
}
