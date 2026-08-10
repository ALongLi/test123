import DiffEditor from '@/components/CodeEditor/DiffEditor'
import NewAndOr from '@/components/NewAndOr'
import { Col, Row, Table } from 'antd'
import ReactDiffViewer from 'react-diff-viewer-esm'

export default function DiffViewer({
  details,
  diffDesc,
  isNewEgnine = true,
  ruleVersion,
  ruleCartType,
}) {
  let { rightValue, leftValue, scenesScriptDiff } = details
  leftValue = leftValue || {}

  const renderContent = () => {
    const diffList = []
    // 取 left/right 字段并集，保证"只存在于 leftValue 的纯删除字段"也能展示差异
    const allKeys = Array.from(
      new Set([...Object.keys(leftValue), ...Object.keys(rightValue)])
    )
    for (let key of allKeys) {
      if (['ruleContent', 'content', 'valueScript', 'scriptBody'].includes(key)) {
        //scriptBody要走codeEdit组件
        diffList.push(
          <DiffEditor original={leftValue[key]} modified={rightValue[key]}></DiffEditor>
        )
        // break
      } else if ((key == 'conditionExpression' || key == 'condition') && isNewEgnine) {
        // 新引擎才加这个条件表达式显示
        // debugger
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
              {rightValue[key] && (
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
              )}
            </Col>
          </Row>
        )
      } else {
        let past = ''
        // 删除场景下 key 不在 rightValue，current 兜底为空串，让删除差异能显示
        let current = ''
        if (key in rightValue) {
          current =
            typeof rightValue[key] == 'object'
              ? JSON.stringify(rightValue[key], null, 4)
              : String(rightValue[key])
        }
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
              leftTitle={`${diffDesc[key] || key}(生产)`}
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
