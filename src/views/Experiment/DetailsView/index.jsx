import CommonHistoryList from '@/components/CommonHistoryList'
import NewAndOr from '@/components/NewAndOr'
import { getExperimentDetail, getExperimentTypeList } from '@/services/experiment'
import { isCanOption } from '@/utils/member'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { Button, Card, Col, Collapse, Descriptions, Input, message, Row, Table, Tag, Tooltip } from 'antd'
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
  const [experimentTypeList, setExperimentTypeList] = useState([])
  const [configSearch, setConfigSearch] = useState({})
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
      }
    })
  }, [experimentNo, ruleVersion])

  const syncMode = details.mode === 'SYNC' ? 'YES' : 'NO'

  const experimentTypeDesc =
    experimentTypeList.find((t) => t.name === details.experimentType)?.desc ??
    details.experimentType ??
    '-'

  const getConfigColumns = () => [
    { title: '深度规则名称', dataIndex: 'ruleNo', width: 160, ellipsis: true },
    { title: '深度规则描述', dataIndex: 'ruleDesc', width: 220, ellipsis: true },
    { title: '所属规则集', dataIndex: 'ruleSetNo', width: 140, ellipsis: true },
    { title: '风险分', dataIndex: 'riskLevel', width: 80 },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
      width: 160,
      ellipsis: true,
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
            width: 100,
            render: (val) => EXEC_TYPE_LABEL[val] || '-',
          },
        ]
      : []),
    {
      title: '操作',
      key: 'option',
      width: 80,
      fixed: 'right',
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

  const scenesData = details.subjectDetails?.length
    ? details.subjectDetails.map((item, index) => ({
        sceneIndex: index,
        sceneName: item.subjectNo || '-',
        configInfo: item.configDetail || {},
        referenceVersion: item.referenceVersion,
      }))
    : []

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
                const allRows = getTableDataSource(scene.configInfo)
                const keyword = (configSearch[index] || '').trim().toLowerCase()
                const rows = keyword
                  ? allRows.filter((row) =>
                      `${row.ruleNo || ''} ${row.ruleDesc || ''}`.toLowerCase().includes(keyword)
                    )
                  : allRows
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
                      {details.mode === 'SYNC' && (
                        <div style={{ display: 'flex', alignItems: 'center', marginLeft: 15 }}>
                          参照配置：
                          <Button type="link" style={{ paddingLeft: 0 }} onClick={() => {
                            if (scene.referenceVersion) {
                              window.open(`/strategy-manage/rule-depths/detailsView?ruleNo=${scene.sceneName}&actionNo=${scene.sceneName}&ruleVersion=${scene.referenceVersion}`)
                            } else {
                              message.warning('参照版本缺失')
                            }
                          }}>
                            {scene.referenceVersion}
                          </Button>
                        </div>
                      )}
                    </Col>
                  </Row>
                  <Collapse>
                    <Panel
                      header={
                        <Row justify="space-between" align="middle">
                          <span>实验配置信息</span>
                          <span
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                            onClick={(e) => e.stopPropagation()}>
                            <span>深度规则:</span>
                            <Input
                              allowClear
                              size="small"
                              style={{ width: 200 }}
                              placeholder="搜索规则名称/描述"
                              value={configSearch[index] || ''}
                              onChange={(e) =>
                                setConfigSearch((prev) => ({
                                  ...prev,
                                  [index]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                // 回车会冒泡到 Collapse 头部触发收起，这里拦掉
                                e.stopPropagation()
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                }
                              }}
                            />
                          </span>
                        </Row>
                      }
                      key={scene.sceneIndex}>
                      <Row>
                        <Col span={3} style={{ textAlign: 'right', lineHeight: '32px' }}>
                          已选列表：
                        </Col>
                        <Col span={21}>
                          <Table
                            dataSource={rows}
                            columns={getConfigColumns()}
                            rowKey={(record, idx) =>
                              `${record.ruleNo}-${record.execType ?? 'deep'}-${idx}`
                            }
                            size="small"
                            scroll={{ x: 940 }}
                            pagination={{
                              showSizeChanger: true,
                              pageSizeOptions: ['10', '20', '50', '100'],
                              showTotal: (total) =>
                                keyword
                                  ? `共 ${total} 条（已选 ${allRows.length} 条）`
                                  : `共 ${total} 条`,
                            }}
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
