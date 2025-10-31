import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  message,
  Switch,
  Row,
  Space,
  Input,
  Select,
  Checkbox,
} from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Expression } from '@/components/index'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp, saveCircuit, getDetailById, genConfigNo } from '@/services/circuit-break'
import {
  convertExpressionToStr,
  convertExpressionToStrEmpty,
  convertStrToExpression,
} from '@/utils/expression'
import { ruleTypeList } from '@/utils/enum'
import { useSelector } from 'react-redux'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { genTpGroup } from '@/services/circuit-break'
import { queryFeiShuGroupList, createFeiShuGroup } from '@/services/fact-monitor/definition'
const { warning } = Modal
const { Option } = Select
const FormItem = Form.Item
const { TextArea } = Input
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

function Detail(props) {
  const {
    details, //细节数据，不是新增的话
    goto,
    type = 'add',
    id,
    eventPoint,
    eventPointWrite,
    authDomains,
  } = props
  console.log('details---', details)
  const newAuthDomains = {}
  const newAuthDomainsArr = [{ key: 'all', value: '全部风险域' }, ...authDomains]
  console.log('newAuthDomainsArr--', newAuthDomainsArr)
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  newAuthDomainsArr?.map((inItem) => {
    newAuthDomains[inItem?.key] = inItem?.key + '-' + inItem?.value
  })
  console.log('newAuthDomains--', newAuthDomains)
  const [form] = Form.useForm()
  // const [form] = Form.useFormInstance();
  const [ruleEnable, setRuleEnable] = useState(false)
  const [sceneCodeEnum, setSceneCodeEnum] = useState([])
  const [thresholdType, setThresholdType] = useState('absolute')
  const [cacheKeyData, setcacheKeyData] = useState([])
  const [selectedDomains, setSelectedDomains] = useState([])
  const [selectedScene, setSelectedScene] = useState([])
  const [allUser, setAllUser] = useState([])
  const [allTpGroup, setAllTpGroup] = useState([])
  const [fsGroupOptions, setFsGroupOptions] = useState([])
  const [fsModalOpen, setFsModalOpen] = useState(false)
  const [fsForm] = Form.useForm()
  const [tpReceiversNormalized, setTpReceiversNormalized] = useState(false)
  useEffect(() => {
    ; (async () => {
      if (type == 'add') {
        const { code, body, message: msg } = await genConfigNo()
        if (code == '0') {
          form.setFieldsValue({
            configNo: body,
          })
        } else {
          message.error(msg)
        }
      }
    })()
  }, [type])

  useEffect(() => {
    id ? setThresholdType(details?.thresholdType) : null
      ; (async () => {
        const { code, body, message: msg } = await getAllScenes()
        const newBody = [{ key: 'all', value: '全部场景' }, ...body]
        if (code == '0') {
          let newObj = {}
          newBody.forEach((item) => {
            newObj[item?.key] = { text: item?.value }
          })

          setSceneCodeEnum(newObj)
        }
      })()
  }, [])

  useEffect(() => {
    (async () => {
      const monitorEnum = await getMonitorEnum()
      const tpGroupRes = await genTpGroup()
      const fsRes = await queryFeiShuGroupList()
      setAllUser(monitorEnum.body?.allUser || [])
      setAllTpGroup(tpGroupRes?.body?.map(item => ({
        label: item.groupName,
        value: item.groupId
      })) || [])
      const feishuGroups = (fsRes?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
      setFsGroupOptions(feishuGroups)

      // 初始化时将 alarmGroups 拆分为 飞书群/TP群
      if (!tpReceiversNormalized) {
        const fsSet = new Set(feishuGroups.map(o => o.value))
        const fastAll = details?.fastRuleConfig?.alarmGroups || []
        const deepAll = details?.deepRuleConfig?.alarmGroups || []
        const fastFs = []
        const fastTp = []
        const deepFs = []
        const deepTp = []
        fastAll.forEach(id => (fsSet.has(id) ? fastFs.push(id) : fastTp.push(id)))
        deepAll.forEach(id => (fsSet.has(id) ? deepFs.push(id) : deepTp.push(id)))
        form.setFieldsValue({
          fastRuleFSGroups: fastFs,
          fastRuleTPGroups: fastTp,
          deepRuleFSGroups: deepFs,
          deepRuleTPGroups: deepTp,
        })
        setTpReceiversNormalized(true)
      }
    })()
  }, [])
  // useEffect(() => {
  //   (async () => {
  //     if (id) { //设置初始值
  //       const { code, msg, data } = await getDetailById(id)
  //       if (code != '0') {
  //         message.error(msg)
  //       }
  //       form.setFieldsValue({
  //         ...data,
  //         ...JSON.parse(data.hitCondition),
  //         ...JSON.parse(data.monitorCondition),
  //       })
  //       // thresholdType
  //       // data.thresholdType != 'absolute' ? setThresholdType('percentage') : null
  //       setcacheKeyData(data.cacheKey)
  //       //setRuleEnable(data.circuitBreakEnabled)
  //     }
  //   })()
  // }, [id])

  //根据cp点切换场景
  async function fetchSelect(value) {
    form.setFieldValue('scenes', undefined)
    setSelectedScene([])
    const res = await getAllScenesInCp({ epNo: value })
    const { body = [] } = res
    const newBody = [{ key: 'all', value: '全部场景' }, ...body]
    if (res.code == '0') {
      let newObj = {}
      newBody.forEach((item) => {
        newObj[item?.key] = { text: item?.value }
      })
      setSceneCodeEnum(newObj)
    }
  }
  const handleDomainChange = (value) => {
    // setSelectedDomains(value.includes('all') ? ['all'] : value);
    if (value.includes('all')) {
      // 如果选择了 'all-全部'，则清空已选择的其他项
      setSelectedDomains(['all'])
      form.setFieldValue('riskDomains', ['all'])
    } else {
      // 否则更新选择的值
      console.log('Domains222', selectedDomains)
      setSelectedDomains(value.filter((v) => v !== 'all'))
    }
  }
  const handleSeceneChange = (value) => {
    // setSelectedDomains(value.includes('all') ? ['all'] : value);
    if (value.includes('all')) {
      // 如果选择了 'all-全部'，则清空已选择的其他项

      setSelectedScene(['all'])
      form.setFieldValue('scenes', ['all'])
    } else {
      setSelectedScene(value.filter((v) => v !== 'all'))
    }
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log(values)
    const { cacheKeyDeep = [], cacheKeyFast = [], fastRuleFSGroups = [], fastRuleTPGroups = [], fastRuleAlarmUsers = [], deepRuleFSGroups = [], deepRuleTPGroups = [], deepRuleAlarmUsers = [] } = values
    // 监控条件 分母
    const monitorCondition = convertExpressionToStrEmpty(values?.monitorCondition)

    // 统计指标 分子  快速规则
    const deepHitCondition = convertExpressionToStrEmpty(values?.deepHitCondition)

    // 统计指标 分子  深度规则
    const fastHitCondition = convertExpressionToStrEmpty(values?.fastHitCondition)

    const params = {
      ...values,
      monitorCondition,
      fastRuleConfig: {
        cacheKey: cacheKeyFast,
        hitCondition: fastHitCondition,
        alarmGroups: [...fastRuleFSGroups, ...fastRuleTPGroups],
        alarmUsers: fastRuleAlarmUsers,
      },
      deepRuleConfig: {
        cacheKey: cacheKeyDeep,
        hitCondition: deepHitCondition,
        alarmGroups: [...deepRuleFSGroups, ...deepRuleTPGroups],
        alarmUsers: deepRuleAlarmUsers,
      },
    }
    const { scenes, riskDomains } = values
    if (scenes?.includes('all')) {
      params.scenes = null
    } else {
      params.scenes = scenes
    }
    if (riskDomains?.includes('all')) {
      params.riskDomains = null
    } else {
      params.riskDomains = riskDomains
    }
    if (type == 'edit') {
      params.id = id
    }
    delete params.monitorCondition_condition
    delete params.monitorCondition_expr
    delete params.fastHitCondition_condition
    delete params.fastHitCondition_expr
    delete params.deepHitCondition_condition
    delete params.deepHitCondition_expr
    delete params.deepHitCondition
    delete params.fastHitCondition
    delete params.cacheKeyDeep
    delete params.cacheKeyFast
    delete params.fastRuleAlarmUsers
    delete params.fastRuleAlarmGroups
    delete params.deepRuleAlarmUsers
    delete params.deepRuleAlarmGroups
    delete params.fastRuleFSGroups
    delete params.fastRuleTPGroups
    delete params.deepRuleFSGroups
    delete params.deepRuleTPGroups

    console.log('params---', params)

    const { code, message: msg } = await saveCircuit(params)
    if (code == '0') {
      message.success('保存成功')
      goto('/circuit-break/config')
    } else {
      warning({
        title: `保存失败`,
        content: <>{msg}</>,
      })
    }
  }

  // 自定义筛选逻辑，同时基于 label 和 value 进行搜索
  const customFilterOption = (inputValue, option) => {
    const inputValueLowerCase = inputValue.toLowerCase();
    return (
      option.label.toLowerCase().includes(inputValueLowerCase) ||
      option.value.toLowerCase().includes(inputValueLowerCase)
    );
  };
  return (
    <div className="counter-details">
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          monitorCondition: convertStrToExpression(details?.monitorCondition),
          fastHitCondition: convertStrToExpression(details?.fastRuleConfig?.hitCondition),
          deepHitCondition: convertStrToExpression(details?.deepRuleConfig?.hitCondition),
          cacheKeyFast: details?.fastRuleConfig?.cacheKey,
          cacheKeyDeep: details?.deepRuleConfig?.cacheKey,
          fastRuleAlarmUsers: details?.fastRuleConfig?.alarmUsers,
          fastRuleAlarmGroups: details?.fastRuleConfig?.alarmGroups,
          deepRuleAlarmUsers: details?.deepRuleConfig?.alarmUsers,
          deepRuleAlarmGroups: details?.deepRuleConfig?.alarmGroups,
          scenes: details && details?.scenes == null ? ['all'] : details?.scenes,
          riskDomains: details && details?.riskDomains == null ? ['all'] : details?.riskDomains,
          // indicator:[]
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="配置编号:"
                name="configNo"
                rules={[{ required: true, message: '配置编号' }]}>
                <Input placeholder="请输入配置编号" disabled />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="站点:"
                name="platform"
                rules={[{ required: true, message: '请选择风险域' }]}>
                <Select
                  placeholder="请选择站点"
                  showSearch
                  style={{ width: '100%' }}
                  value={selectedDomains}
                  options={webSite.list}
                  disabled={type == 'view' || type == 'edit' ? true : false}>
                </Select>
              </FormItem>
            </Col>
            {/* 1023 熔断引擎新增 */}
            {/* <Col span={24}>
              <FormItem
                label="熔断引擎:"
                name="yinqin"
                rules={[{ required: true, message: '请选择熔断引擎' }]}>
                <Select
                  placeholder="请选择熔断引擎"
                  showSearch
                  style={{ width: '100%' }}
                  disabled={type == 'view' ? true : false}
                  onChange={(value) => {
                    fetchSelect(value)
                  }}>
                  {eventPoint.list.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col> */}
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  disabled={type == 'view' || type == 'edit' ? true : false}
                  onChange={(value) => {
                    fetchSelect(value)
                  }}>
                  {eventPointWrite?.writeList?.map((v) => {
                    return (
                      <Option key={v.key} value={v.key}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="场景:"
                name="scenes"
                rules={[{ required: true, message: '请选择场景' }]}>
                <Select
                  placeholder="请选择场景"
                  showSearch
                  style={{ width: '100%' }}
                  mode="multiple"
                  onChange={handleSeceneChange}
                  value={selectedScene}
                  disabled={type == 'view' || type == 'edit' ? true : false}>
                  {Object.keys(sceneCodeEnum)?.map((v) => {
                    return (
                      <Option
                        key={v}
                        value={v}
                        disabled={selectedScene?.includes('all') && v !== 'all'}>
                        {v}-{sceneCodeEnum[v].text}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomains"
                rules={[{ required: true, message: '请选择风险域' }]}>
                <Select
                  placeholder="请选择风险域"
                  showSearch
                  style={{ width: '100%' }}
                  mode="multiple"
                  value={selectedDomains}
                  onChange={handleDomainChange}
                  disabled={type == 'view' || type == 'edit' ? true : false}>
                  {Object.keys(newAuthDomains)?.map((k) => {
                    return (
                      <Option
                        key={k}
                        value={k}
                        disabled={selectedDomains?.includes('all') && k !== 'all'}>
                        {newAuthDomains[k]}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>

            {/* <Col span={24}>
              <FormItem
                label="规则域:"
                name="ruleDomain"
                rules={[{ required: true, message: '请选择规则域' }]}>
                <Select placeholder="请选择规则域" showSearch style={{ width: '100%' }} disabled={type == 'view' ? true : false} >
                  {ruleTypeList?.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.value}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col> */}
            <Col span={24}>
              <FormItem label="开启熔断:" name="circuitBreakEnabled" valuePropName="checked">
                <Switch disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem label="统计窗口:" name="statTimeRange">
                <Input addonAfter="分钟" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            {/* <Col span={24}>
              <FormItem label="规则类型:" name="computeType">
                <Select
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type == 'view' ? true : false}
                  options={[
                    {
                      value: 'SYNC',
                      label: '同步',
                    },
                    {
                      value: 'ASYNC',
                      label: '异步',
                    },
                  ]}
                />
              </FormItem>
            </Col> */}
            <Col span={24}>
              <FormItem label="阈值类型:" name="thresholdType">
                <Select
                  defaultValue={'absolute'}
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type == 'view' ? true : false}
                  onChange={(value) => {
                    form.setFieldsValue({ absoluteThreshold: '', threshold: '' }) //切换的时候清空下值
                    setThresholdType(value)
                  }}
                  options={[
                    {
                      value: 'absolute',
                      label: ' 绝对值（笔数）',
                    },
                    {
                      value: 'percentage',
                      label: '百分比（比例）',
                    },
                  ]}
                />
              </FormItem>
            </Col>
            {thresholdType == 'percentage' && (
              <Col span={24}>
                <FormItem label="最小请求量:" name="requestVolume">
                  <Input addonAfter="笔" disabled={type == 'view' ? true : false} />
                </FormItem>
              </Col>
            )}
            {thresholdType == 'absolute' && (
              <Col span={24}>
                <FormItem label={'熔断阈值(笔数):'} name="absoluteThreshold">
                  <Input addonAfter="笔" disabled={type == 'view' ? true : false} />
                </FormItem>
              </Col>
            )}
            {thresholdType == 'percentage' && (
              <Col span={24}>
                <FormItem label={'熔断阈值(百分比):'} name="threshold">
                  <Input addonAfter="%" disabled={type == 'view' ? true : false} />
                </FormItem>
              </Col>
            )}
            <Col span={24}>
              <FormItem label="描述:" name="desc" rules={[{ message: '请输入备注' }]}>
                <TextArea placeholder="请输入备注" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Card title="监控条件(分母)">
          <FormItem name="monitorCondition" {...formItemLayout}>
            <Expression title="" key="monitor" name="monitorCondition" type={type} />
          </FormItem>
        </Card>

        <Card title="统计指标(分子)-快速规则">
          <FormItem
            name="fastHitCondition"
            label="指标"
            {...formItemLayout}
            rules={[{ required: true, message: '请完成快速规则统计指标' }]}>
            <Expression title="" key="fast" name="fastHitCondition" type={type} />
          </FormItem>

          <FormItem label="去重" {...formItemLayout}>
            <Form.List name="cacheKeyFast">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space
                      key={field.key}
                      style={{ display: 'flex', marginBottom: 8 }}
                      align="baseline">
                      <Form.Item {...field} label="值表达式">
                        <Input disabled={type == 'view' ? true : false} />
                      </Form.Item>
                      <MinusCircleOutlined
                        style={{ marginLeft: '15px' }}
                        onClick={() => remove(field.name)}
                        disabled={type == 'view' ? true : false}
                      />
                    </Space>
                  ))}

                  <Form.Item>
                    <Button
                      type="primary"
                      style={{ width: '185px', marginLeft: '68px' }}
                      onClick={() => add()}
                      block
                      icon={<PlusOutlined />}
                      disabled={type == 'view' ? true : false}>
                      新增
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </FormItem>
          <FormItem
            name="fastRuleAlarmUsers"
            label="告警人员"
          // {...formItemLayout}
          >
            <Select mode='multiple' options={allUser} disabled={type == 'view' ? true : false} filterOption={customFilterOption} />
          </FormItem>
          <FormItem label="告警飞书群">
            <div style={{ display: 'flex', gap: 8 }}>
              <Form.Item name="fastRuleFSGroups" noStyle>
                <Select style={{ flex: 1 }} mode='multiple' options={fsGroupOptions} disabled={type == 'view' ? true : false} filterOption={customFilterOption} />
              </Form.Item>
              {type != 'view' && (
                <Button type="link" onClick={() => setFsModalOpen(true)}>新增</Button>
              )}
            </div>
          </FormItem>
          <FormItem
            name="fastRuleTPGroups"
            label="告警TP群"
          >
            <Select mode='multiple' options={allTpGroup} disabled={type == 'view' ? true : false} filterOption={customFilterOption} />
          </FormItem>

          {/* 1023熔断新增类型*/}
          {/* <FormItem
                label="类型:"
                name="leixing"
                rules={[{ required: true, message: '请选择熔断类型' }]}>
                <Select
                  placeholder="请选择熔断类型"
                  showSearch
                  style={{ width: '100%' }}
                  disabled={type == 'view' ? true : false}
                  onChange={(value) => {
                    fetchSelect(value)
                  }}>
                  {eventPoint.list.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem> */}
        </Card>
        <Card title="统计指标(分子)-深度规则">
          <FormItem
            name="deepHitCondition"
            label="指标"
            {...formItemLayout}
            rules={[{ required: true, message: '请完成深度规则统计指标' }]}>
            <Expression title="" key="deep" name="deepHitCondition" type={type} />
          </FormItem>

          <FormItem label="去重" {...formItemLayout}>
            <Form.List name="cacheKeyDeep">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space
                      key={field.key}
                      style={{ display: 'flex', marginBottom: 8 }}
                      align="baseline">
                      <Form.Item {...field} label="值表达式">
                        <Input disabled={type == 'view' ? true : false} />
                      </Form.Item>
                      <MinusCircleOutlined
                        style={{ marginLeft: '15px' }}
                        onClick={() => remove(field.name)}
                        disabled={type == 'view' ? true : false}
                      />
                    </Space>
                  ))}

                  <Form.Item>
                    <Button
                      type="primary"
                      style={{ width: '185px', marginLeft: '68px' }}
                      onClick={() => add()}
                      block
                      icon={<PlusOutlined />}
                      disabled={type == 'view' ? true : false}>
                      新增
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </FormItem>
          <FormItem
            name="deepRuleAlarmUsers"
            label="告警人员"
          // {...formItemLayout}
          >
            <Select mode='multiple' options={allUser} disabled={type == 'view' ? true : false} filterOption={customFilterOption} />
          </FormItem>
          <FormItem label="告警飞书群">
            <div style={{ display: 'flex', gap: 8 }}>
              <Form.Item name="deepRuleFSGroups" noStyle>
                <Select style={{ flex: 1 }} mode='multiple' options={fsGroupOptions} disabled={type == 'view' ? true : false} filterOption={customFilterOption} />
              </Form.Item>
              {type != 'view' && (
                <Button type="link" onClick={() => setFsModalOpen(true)}>新增</Button>
              )}
            </div>
          </FormItem>
          <FormItem
            name="deepRuleTPGroups"
            label="告警TP群"
          >
            <Select mode='multiple' options={allTpGroup} disabled={type == 'view' ? true : false} filterOption={customFilterOption} />
          </FormItem>
        </Card>
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            {type != 'view' && (
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            )}
            <Button
              onClick={() => {
                goto('/circuit-break/config')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
      <Modal
        title="新建飞书群聊"
        open={fsModalOpen}
        onCancel={() => setFsModalOpen(false)}
        onOk={async () => {
          const values = await fsForm.validateFields()
          const res = await createFeiShuGroup({ groupId: values.groupId, groupName: values.groupName })
          if (res?.code === '0') {
            const refresh = await queryFeiShuGroupList()
            const feishuGroups = (refresh?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
            setFsGroupOptions(feishuGroups)
            setFsModalOpen(false)
            fsForm.resetFields()
          }
        }}
      >
        <Form form={fsForm} layout="vertical">
          <Form.Item label="群ID" name="groupId" rules={[{ required: true, message: '请输入群ID' }]}>
            <Input placeholder="请输入群ID" />
          </Form.Item>
          <Form.Item label="群名称" name="groupName" rules={[{ required: true, message: '请输入群名称' }]}>
            <Input placeholder="请输入群名称" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Detail
