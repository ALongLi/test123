import CommonHistoryList from '@/components/CommonHistoryList'
import MyEditor from '@/components/MyEditor'
import NewAndOr from '@/components/NewAndOr'
import { getDetail } from '@/services/business-contract/bizScene'
import { generateNoPrefix, generateUUID } from '@/utils'
import { checkQualified } from '@/utils/common'
import { convertStrToExpression } from '@/utils/expression'
import { isCanOption } from '@/utils/member'
import {
  processInputValidators
} from '@/views/contract/contract-scene/Details'
import ProForm from '@ant-design/pro-form'
import { Button, Card, Col, Form, Input, Row, Select, Space, Tabs } from 'antd'
import { useState } from 'react'
import { Alert, Comparison, EditTableScene, TestModal } from '@/views/contract/component'
import styles from './index.module.scss'
const { TextArea } = Input

const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}

/** 单条越权：描述 + NewAndOr，ref 按行 index 注册到 refsArr */
function UnauthorizedRuleRow({ index, dataStr, epNo, configNo }) {
  return (
    <NewAndOr
      data={dataStr || ''}
      epNo={epNo}
      configNo={configNo}
      configVersion=""
      configType="BIZ_SCENE_CONTRACT"
      highlightID={[]}
      mode='view'
    />
  )
}

const Details = (props) => {
  const { query, goto, roles } = props
  let { type } = query
  const [form] = Form.useForm()
  const unauthorizedConditionList = Form.useWatch('unauthorizedCondition', form) || []
  const loopDataSource = (data) => {
    return data.map((item) => {
      const id = item.id || generateUUID()
      if (item.children?.length > 0) {
        const newChildren = loopDataSource(item.children)
        return {
          ...item,
          id,
          required: item.required ,
          children: newChildren,
        }
      } else {
        return {
          ...item,
          id,
          required: item.required ,
          disabled: true,
        }
      }
    })
  }

  const [details, setDetail] = useState(() => {
    const newRickText = props.details.richTextDesc?.replace('<br>', '') || '' //把第一行的<br>替换掉，这个换行符是自动生成的
    let is_finite =true
    if(newRickText.indexOf('\n')>-1){
      //有换行符是要显示的
      is_finite=true
    }else{
      //就一行，判断下这里面有没内容
      is_finite= />(.+)<\/p>/.test(newRickText) //判断是否有值
    }

    const requestFields = processInputValidators(props.details.requestFields || [])
    const resultFields = processInputValidators(props.details.resultFields || [])
    return {
      ...props.details,
      is_finite,
      condition: props.details.condition ? convertStrToExpression(props.details.condition) : {},
      requestFields: loopDataSource(requestFields || []),
      resultFields: loopDataSource(resultFields || []),
      exceptionRequestAlertConfig: props.details.exceptionRequestAlertConfig?.length
      ? props.details.exceptionRequestAlertConfig
      : [
          {
            alertConditions: [{ id:generateNoPrefix(), type: 'GTE_VALUE', nparam:"", xparam:"" }],
            emails: null,
            mobiles: null,
            chatGroups: [],
            tpGroups: null,
            level: "4",
            accounts: [],
            owner: '',
            frequency: 'ONE_HOUR',
            timeRange: [],
          },
        ],
    }
  })

  const [isTestModalOpen, setIsTestModalOpen] = useState(false)
  const handleOpenTestModal = () => {
    setIsTestModalOpen(true)
  }

  // 调取后端detail接口，获取“批量添加为待下线”操作后的数据
  const refreshFieldTables = async () => {
    const res = await getDetail({
      configNo: details.configNo || query.ruleNo,
      version: '',
    })
    if (res?.code !== '0') return

    const requestFields = loopDataSource(processInputValidators(res.body?.requestFields || []))
    const resultFields = loopDataSource(processInputValidators(res.body?.resultFields || []))
    setDetail((prev) => ({
      ...prev,
      requestFields,
      resultFields,
    }))
    form.setFieldsValue({
      requestFields,
      resultFields,
    })
  }

  return (
    <div className={styles.fmDetails}>
      <ProForm
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        form={form}
        {...layout}
        initialValues={{
          ...details,
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={true}></Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="契约编码:"
                name="configNo"
                rules={[
                  { required: true, message: '请输入契约编码' },
                  { validator: checkQualified },
                ]}>
                <Input disabled={true} />
              </FormItem>
            </Col>
            {/* <Col span={24}>
              <FormItem label="父级契约编码:" name="parentConfigNo">
                <Select
                  placeholder="父级契约编码"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={true}></Select>
              </FormItem>
            </Col> */}
            <Col span={24}>
              <FormItem
                label="业务契约描述:"
                name="desc"
                rules={[{ required: true, message: '请输入业务契约描述' }]}>
                <TextArea
                  placeholder="请输入业务契约描述"
                  rows={4}
                  maxLength={256}
                  disabled={true}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        {/* <Card title="条件配置">
          <FormItem name="condition" {...formItemLayout}>
            <Expression title="" name="scene" type={'view'} />
          </FormItem>
        </Card> */}
        <Card
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>字段配置</span>
              <Button type="primary" onClick={handleOpenTestModal}>
                测试
              </Button>
            </div>
          }>
          <Tabs
            defaultActiveKey="1"
            type="card"
            items={[
              {
                label: '入参配置',
                key: '1',
                children: (
                  <div>
                    <FormItem label="" name="requestFields" {...formItemLayout}>
                      <EditTableScene
                        validateType="REQUEST"
                        query={query}
                        epNo={details.epNo}
                        form={form}
                        type={'view'}
                        showBatchPendingOffline={
                          !query?.ruleVersion && isCanOption(roles, ['B00000274'])
                        }
                        onRefreshFields={refreshFieldTables}
                      />
                    </FormItem>
                  </div>
                ),
              },
              {
                label: '出参配置',
                key: '2',
                children: (
                  <div>
                    <FormItem label="" name="resultFields" {...formItemLayout}>
                      <EditTableScene
                        validateType="RESPONSE"
                        query={query}
                        epNo={details.epNo}
                        form={form}
                        type={'view'}
                        showBatchPendingOffline={
                          !query?.ruleVersion && isCanOption(roles, ['B00000274'])
                        }
                        onRefreshFields={refreshFieldTables}
                      />
                    </FormItem>
                  </div>
                ),
              },
              {
                label: '越权请求配置',
                key: '3',
                children: (
                  <div>
                    <Form.List name="unauthorizedCondition">
                      {(fields, { add, remove }) => (
                        <>
                          {fields.map((field, index) => (
                            <Card
                              key={field.key}
                              size="small"
                              style={{ marginBottom: 16 }}
                              title={`越权规则 ${index + 1}`}
                          >
                              <Row gutter={[16, 12]}>
                                <Col span={24}>
                                  <FormItem
                                    label="描述"
                                    name={[field.name, 'desc']}
                                    style={{ marginBottom: 8 }}
                                    labelCol={{ span: 2 }}
                                    wrapperCol={{ span: 10 }}>
                                    <Input placeholder="请输入描述" allowClear style={{width: 200}} />
                                  </FormItem>
                                </Col>
                                <Col span={24}>
                                  <UnauthorizedRuleRow
                                    index={index}
                                    dataStr={unauthorizedConditionList[index]?.unauthorizedCondition}
                                    epNo={details?.epNo}
                                    configNo={details?.configNo}
                                  />
                                </Col>
                              </Row>
                            </Card>
                          ))}
                        </>
                      )}
                    </Form.List>
                  </div>
                ),
              },
              {
                label: '决策结果一致率比对',
                key: '4',
                children: (
                  <div>
                    <Comparison name="decisionConsistencyConfigs" form={form} mode='view' />
                  </div>
                ),
              },
              {
                label: '请求异常告警',
                key: '5',
                forceRender: true,
                children: (
                  <Card>
                    <Alert name="exceptionRequestAlertConfig" />
                  </Card>
                ),
              }
            ]}
          />
        </Card>
        {details.is_finite && (
          <Card title="契约备注">
            <MyEditor readOnly value={details.richTextDesc} />
          </Card>
        )}

        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button
              type="primary"
              onClick={() => {
                goto('/business-contract/scene')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <CommonHistoryList
        historyType="BIZ_SCENE_CONTRACT"
        ruleNo={details?.configNo}
        editAuth={isCanOption(roles, ['B00000274'])}
      />
      <TestModal
        isTestModalOpen={isTestModalOpen}
        setIsTestModalOpen={setIsTestModalOpen}
        details={props.details}
      />
    </div>
  )
}

export default Details
