import { diffColorMap } from '@/components/config'
import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { ruleCompare } from '@/services/rename'
import { Button, Col, Drawer, Form, Input, Row, Select, Table, TreeSelect } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import IndicatorRuleCompare from '../IndicatorRuleCompare'
import { useSetState } from 'ahooks'
import { isEqual } from 'lodash-es'
import DiffEditor from '@/components/CodeEditor/DiffEditor'
import ReactDiffViewer from 'react-diff-viewer-esm'

export default function DiffViewer({ details, diffDesc, ruleNo, ruleVersion, ruleCartType }) {
  let { rightValue, leftValue, scenesScriptDiff } = details
  leftValue = leftValue || {}

  const renderContent = () => {
    const diffList = []
    for (let key in rightValue) {
      if (['ruleContent', 'content', 'valueScript', 'scriptBody'].includes(key)) {
        //scriptBody要走codeEdit组件
        diffList.push(
          <DiffEditor original={leftValue[key]} modified={rightValue[key]}></DiffEditor>
        )
        // break
      } else if (key == 'conditionExpression') {
        // 是表达式
        diffList.push(
          <Row gutter={24}>
            <Col span={12} style={{ overflowY: 'auto' }}>
              {leftValue[key] && (
                <NewAndOr
                  data={JSON.stringify(leftValue[key])}
                  // nodeType={clickNode?.leftData?.nodeData?.type}
                  masterFlowNo={details.masterDecisionFlowNo}
                  // configNo={ruleNo}
                  // configVersion={ruleVersion}
                  configType="flowNode"
                  showTips={false}
                  highlightID={[]}
                  mode="diff"
                />
              )}
            </Col>
            <Col span={12} style={{ overflowY: 'auto' }}>
              <NewAndOr
                data={JSON.stringify(rightValue[key])}
                // nodeType={clickNode?.leftData?.nodeData?.type}
                masterFlowNo={details.masterDecisionFlowNo}
                // configNo={ruleNo}
                // configVersion={ruleVersion}
                configType="flowNode"
                showTips={false}
                highlightID={[]}
                mode="diff"
              />
            </Col>
          </Row>
        )
      } else {
        let past = ''
        let current =
          typeof rightValue[key] == 'object'
            ? JSON.stringify(rightValue[key], null, 4)
            : String(rightValue[key])
        if (typeof leftValue[key] == 'object') {
          past = JSON.stringify(leftValue[key], null, 4)
        } else if (leftValue[key] != undefined) {
          past = String(leftValue[key])
        }

        //current='A:eventBody.outBillNo等于<b>XC0049c7</b>\r\nB:<b>eventBody.platform</b>等于<b>android</b>\r\n逻辑：A||B'
        //past='A:eventBody.outBillNo等于<b>XC0049c7</b>\r\nB:<b>eventBody.platform</b>等于<b>android</b>\r\n逻辑：A||B'
        diffList.push(
          <div className="mb20 diffBorder ofa mah500">
            <ReactDiffViewer
              leftTitle={`${diffDesc[key] || key}(线上)`}
              rightTitle={`${diffDesc[key] || key}(旁路)`}
              showDiffOnly={false}
              oldValue={past}
              newValue={current}
            />
          </div>
        )
      }
    }

    if (scenesScriptDiff && scenesScriptDiff.length > 0) {
      //只有场景下有多个脚本框，庆安搞出来的玩意，V1.8
      const colums = [
        {
          title: 'sceneCodes',
          dataIndex: 'sceneCodes',
        },
        {
          title: 'value',
          dataIndex: 'age',
          render: (value, record) => {
            return (
              <ReactDiffViewer
                leftTitle={`left`}
                rightTitle={`right`}
                oldValue={record.left || ''}
                newValue={record.right || ''}
              />
            )
          },
        },
      ]
      const table = (
        <div className="mt20">
          <Table columns={colums} dataSource={scenesScriptDiff} bordered pagination={false} />
        </div>
      )
      diffList.push(table)
    }
    return diffList
  }
  return <>{renderContent()}</>
}
