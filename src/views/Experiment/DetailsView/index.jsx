import CommonHistoryList from '@/components/CommonHistoryList'
import NewAndOr from '@/components/NewAndOr'
import { getExperimentDetail, getExperimentTypeList } from '@/services/experiment'
import { isCanOption } from '@/utils/member'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { Button, Card, Col, Collapse, Descriptions, Row, Table, Tag, Tooltip } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const { Panel } = Collapse

const EXEC_TYPE_LABEL = {
  INCREMENT: '增量执行',
  SKIP: '不执行',
}

function DetailsView({ goto, roles }) {
  const [searchParams] = useSearchParams()
  const experimentNo = searchParams.get('experimentNo') || searchParams.get('ruleNo') || ''
  const ruleVersion = searchParams.get('ruleVersion') || ''

  const [details, setDetails] = useState({})
  const [ruleOptions, setRuleOptions] = useState([])
  const [experimentTypeList, setExperimentTypeList] = useState([])
  const andOrRef = useRef()

  useEffect(() => {
    getExperimentTypeList().then(setExperimentTypeList)
  }, [])

  useEffect(() => {
    if (!experimentNo) return
    const param = ruleVersion ? { experimentNo, ruleVersion } : { experimentNo }
    getExperimentDetail(param).then((res) => {
      if (res.code === '0') {
        setDetails(res.body)
        const firstConfig =
          res.body.configInfos?.[0]?.configInfo ||
          res.body.subjectDetails?.[0]?.configDetail
        if (firstConfig) {
          const allRules = [
            ...(firstConfig.addRuleNos || []).map((no) => ({ ruleNo: no, execType: 'INCREMENT' })),
            ...(firstConfig.removeRuleNos || []).map((no) => ({ ruleNo: no, execType: 'SKIP' })),
            ...(firstConfig.deepRuleNos || []).map((no) => ({ ruleNo: no })),
            ...(firstConfig.addRules || []).map((r) => ({ ...r, execType: 'INCREMENT' })),
            ...(firstConfig.removeRules || []).map((r) => ({ ...r, execType: 'SKIP' })),
            ...(firstConfig.deepRules || []).map((r) => ({ ...r })),
          ]
          setRuleOptions(allRules)
        }
      }
    })
  }, [experimentNo, ruleVersion])

  const syncMode = details.mode === 'SYNC' ? 'YES' : 'NO'

  const experimentTypeDesc =
    experimentTypeList.find((t) => t.name === details.experimentType)?.desc ??
    details.experimentType ??
    '-'

  const getConfigColumns = () => [
    { title: '深度规则名称', dataIndex: 'ruleNo' },
    { title: '深度规则描述', dataIndex: 'ruleDesc' },
    { title: '所属规则集', dataIndex: 'ruleSetNo' },
    { title: '风险分', dataIndex: 'riskLevel' },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
      render: (val, record) => {
        const paths = val ?? record.decisionCode
        return Array.isArray(paths)
          ? paths.map((v) => <div key={v}>{v}</div>)
          : paths || '-'
      },
    },
    ...(syncMode === 'YES'
      ? [
          {
            title: '执行类型',
            dataIndex: 'execType',
            render: (val) => EXEC_TYPE_LABEL[val] || '-',
          },
        ]
      : []),
    {
      title: '操作',
      key: 'option',
      width: 80,
      render: (_, record) => (
        <a
          href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
          target="_blank"
          rel="noreferrer">
          查看
        </a>
      ),
    },
  ]

  /** 支持 configInfo（addRuleNos）与详情接口 configDetail（addRules 完整对象）两种结构 */
  const getTableDataSource = (configBlock) => {
    if (!configBlock) return []
    if (syncMode === 'YES') {
      if (Array.isArray(configBlock.addRules) || Array.isArray(configBlock.removeRules)) {
        return [
          ...(configBlock.addRules || []).map((r) => ({ ...r, execType: 'INCREMENT' })),
          ...(configBlock.removeRules || []).map((r) => ({ ...r, execType: 'SKIP' })),
        ]
      }
      const addRuleNos = configBlock.addRuleNos || []
      const removeRuleNos = configBlock.removeRuleNos || []
      return [
        ...addRuleNos.map((no) => ({ ruleNo: no, execType: 'INCREMENT' })),
        ...removeRuleNos.map((no) => ({ ruleNo: no, execType: 'SKIP' })),
      ]
    }
    if (Array.isArray(configBlock.deepRules)) {
      return configBlock.deepRules
    }
    const deepRuleNos = configBlock.deepRuleNos || []
    return deepRuleNos.map((no) => ({ ruleNo: no }))
  }

  // configInfos（保存结构）/ subjectDetails（详情接口）/ 顶层 configDetail 兼容
  const scenesData = (() => {
    if (details.configInfos?.length) {
      return details.configInfos.map((item, index) => ({
        sceneIndex: index,
        sceneName: `场景 ${index + 1}`,
        configInfo: item.configInfo,
        sceneCodes: item.configInfo?.sceneCodes ?? item.sceneCodes ?? [],
      }))
    }
    if (details.subjectDetails?.length) {
      return details.subjectDetails.map((item, index) => {
        const fromFields = item.sceneCodes ?? item.configDetail?.sceneCodes
        const arr = Array.isArray(fromFields) ? fromFields : []
        const sceneCodes =
          arr.length > 0 ? arr : item.subjectNo ? [item.subjectNo] : []
        return {
          sceneIndex: index,
          sceneName: item.subjectNo || '-',
          configInfo: item.configDetail || {},
          sceneCodes,
        }
      })
    }
    if (details.configDetail) {
      return [
        {
          sceneIndex: 0,
          sceneName: '场景 1',
          configInfo: details.configDetail,
          sceneCodes: details.configDetail.sceneCodes ?? [],
        },
      ]
    }
    return []
  })()

  return (
    <>
      <Card title="基础信息">
        <Descriptions column={1} labelStyle={{ width: 200 }}>
          <Descriptions.Item label="实验编号">{details.experimentNo || '-'}</Descriptions.Item>
          <Descriptions.Item label="CP点">
            {Array.isArray(details.epNos) ? details.epNos.join('、') : details.epNos || details.epNo || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="实验主体类型">{experimentTypeDesc}</Descriptions.Item>
          <Descriptions.Item
            label={
              <span>
                是否需要与线上配置保持同步
                <Tooltip title="自动同步线上版本规则，在此基础上新增或下线一部分规则">
                  <QuestionCircleOutlined
                    style={{ marginLeft: 6, color: 'rgba(0,0,0,.45)', fontSize: 14, cursor: 'help' }}
                  />
                </Tooltip>
              </span>
            }>
            {details.mode === 'NO_SYNC' ? '否' : details.mode === 'SYNC' ? '是' : '-'}
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <span>
                优先级
                <Tooltip title="数字越小，优先级越高">
                  <QuestionCircleOutlined
                    style={{ marginLeft: 6, color: 'rgba(0,0,0,.45)', fontSize: 14, cursor: 'help' }}
                  />
                </Tooltip>
              </span>
            }>
            {details.priority ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label="实验描述">{details.experimentDesc || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card
        title={
          <span>
            实验条件
            <Tooltip title="满足条件则执行实验版本">
              <QuestionCircleOutlined style={{ marginLeft: 6, color: 'rgba(0,0,0,.45)', fontSize: 14, cursor: 'help' }} />
            </Tooltip>
          </span>
        }>
        <NewAndOr
          andOrRef={andOrRef}
          data={details?.conditionExpression || ''}
          configNo={experimentNo}
          configVersion=""
          configType="experiment"
          epNo={details?.epNo || ''}
          highlightID={[]}
          isRuleFlag
          mode="view"
        />
      </Card>

      <Card title="配置信息">
        {scenesData.length > 0 &&
             scenesData.map((scene, index) => {
              const codes = scene.sceneCodes ?? []
              const renderSceneLabel = (c) =>
                typeof c === 'object' && c !== null
                  ? c.sceneDesc ?? c.name ?? c.sceneCode ?? c.code ?? '-'
                  : c ?? '-'
              return (
                <>
                  <Row gutter={[8, 8]} style={{ marginBottom: 16, marginTop: index > 0 ? 16 : 0 }}>
                    <Col span={24} style={{ display: 'flex', alignItems: 'center' }}>
                      <span>
                        实验主体配置：
                      </span>
                      {scene.sceneName ? (
                        <Tag
                          key={scene.sceneIndex}
                          style={{
                            maxWidth: '100%',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                          }}>
                          {scene.sceneName}
                        </Tag>
                      ) : (
                        <span style={{ color: 'rgba(0,0,0,.45)', lineHeight: '32px' }}>-</span>
                      )}
                    </Col>
                  </Row>
                  <Collapse>
                    <Panel header={'实验配置信息'} key={scene.sceneIndex}>
                      <Row>
                        <Col span={3} style={{ textAlign: 'right', lineHeight: '32px' }}>
                          已选列表：
                        </Col>
                        <Col span={21}>
                          <Table
                            dataSource={getTableDataSource(scene.configInfo)}
                            columns={getConfigColumns()}
                            rowKey={(record, idx) =>
                              `${record.ruleNo}-${record.execType ?? 'deep'}-${idx}`
                            }
                            pagination={{ pageSize: 10 }}
                            size="small"
                          />
                        </Col>
                      </Row>
                    </Panel>
                  </Collapse>
                </>
              )
            })}
      </Card>

      <CommonHistoryList
        historyType="EXPERIMENT_CONFIG"
        ruleNo={experimentNo}
        editAuth={isCanOption(roles, ['B00000368'])}
      />

      <div className="details_footer">
        <div className="details_footer_left" />
        <Button onClick={() => goto('/experiment')}>返回列表页</Button>
      </div>
    </>
  )
}

export default DetailsView
