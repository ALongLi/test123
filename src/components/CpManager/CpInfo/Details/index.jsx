import React, { useState, useEffect, useRef } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Select,
  Input,
  Space,
  Button,
  message,
  Checkbox,
  InputNumber,
  notification,
  Modal,
  // Popover,
} from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import EditTableTree from '../../Components/EditTable'
import EditTable from '../../Components/EditTableTree'
import EditTableReleva from '../../Components/EditTableReleva'
import SceneLog from '../../Components/SceneLog'
import { Expression } from '@/components/index'
import { connect } from 'react-redux'
import { getEnv } from '@/utils'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { getConfigInfosec } from '@/config'
import { saveSceneContract } from '@/services/cp-manager'
import { checkQualifiedCp } from '@/utils/common'
import styles from './index.module.scss'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { useSetState } from 'ahooks'
// import SelectTable from '../../Components/SelectTable'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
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
const formItemLayout2 = {
  labelCol: {
    xs: { span: 2 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 22 },
    sm: { span: 22 },
  },
}
const priorityMessage = (
  <div>
    <p>通过:0-80,90-99</p>
    <p>拒绝:200及以上</p>
    <p>事中审核:100-199</p>
    <p>核身:81-89</p>
  </div>
)

const { Option } = Select
const { TextArea } = Input
const env = getEnv()
const url = getConfigInfosec(env) + '/eventPoint'
const loopDataSourceFilter = (data) => {
  return data
    .map((item) => {
      if (item.code) {
        if (item.children) {
          const newChildren = loopDataSourceFilter(item.children)
          return {
            ...item,
            children: newChildren.length > 0 ? newChildren : undefined,
          }
        }
        return item
      }
      return null
    })
    .filter(Boolean)
}
const Details = (props) => {
  const { details, eventPointSelect, type, goto, teamRiskDomainSelect } = props
  const [form] = Form.useForm()
  const tableRelevaRef = useRef()
  // 入参-基础信息
  const [dataSource, setDataSource] = useState(() => details?.inputBasicAttributeTree || [])
  // 入参-扩展信息
  const [inputExtendAttributeTree, setInputExtendAttributeTree] = useState(
    () => details.inputExtendAttributeTree || []
  )
  // 出参-基础信息
  const [outputBasicAttributeTree, setOutputBasicAttributeTree] = useState(
    () => details.outputBasicAttributeTree || []
  )
  // 缓存-数据合并
  const [mergeDataSource, setMergeDataSource] = useState(() => details?.mergeData || [])
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysInputExtend: [],
    editableKeysInputBasic: [],
    editableKeysOutputBasic: [],
    dataMergeKey: [],
  })
  /**
   * 保存
   * @param {*} values
   */
  const submit = async (values) => {
    await tableRelevaRef.current.checkForm()
    console.log(mergeDataSource)
    const { editableKeysInputExtend, editableKeysInputBasic, editableKeysOutputBasic } =
      editableKeys
    const isAction =
      editableKeysInputExtend.length > 0 ||
      editableKeysInputBasic.length > 0 ||
      editableKeysOutputBasic.length > 0
    if (isAction) {
      Modal.confirm({
        title: '确认提交吗？',
        icon: <ExclamationCircleOutlined />,
        content: '有未保存的场景参数信息!!!',
        okText: '确认',
        cancelText: '取消',
        onOk: async (close) => {
          await handleSubmit(values)
          close()
        },
      })
    } else {
      await handleSubmit(values)
    }
  }
  const handleSubmit = async (values) => {
    //Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    let res = await saveSceneContract({
      // ...values,
      timeout: values?.timeout,
      sceneVersion: values?.sceneVersion,
      epNo: values?.epNo,
      remark: values?.remark,
      flowRatio: values?.flowRatio,
      priority: values?.priority,
      sceneCode: values?.sceneCode,
      sceneName: values?.sceneName,
      riskDomain: values?.riskDomain || [],
      inputBasicAttributeTree: loopDataSourceFilter(dataSource),
      inputExtendAttributeTree,
      outputBasicAttributeTree,
      mergeData: mergeDataSource,
      identifyCondition: convertExpressionToStr(values?.identifyCondition),
      id: type === 'edit' ? details?.id : undefined,
    })
    //Loading.hide()
    if (res.code === '0') {
      message.success('保存成功')
      goto('/cp-manager/cp-info')
    } else {
      // message.error(res.message || '保存失败!!!,请重试')
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  /**
   * 标准化校验脚本
   */
  const checkoutScript = () => {
    const epNo = form.getFieldValue('epNo') || details.epNo
    if (epNo) {
      // window.open(`${url}/editNormalizeRule/${epNo}?target=CTRIP`)
      window.open(`/basicconfig/editNormalizeRule?epNo=${epNo}&target=CTRIP`)
    } else {
      message.warning('请选择CP点')
    }
  }
  const mergeInputData = () => {
    // let newData = {}
    // dataSource?.forEach((item) => {
    //   newData[item.code]=`${item.code}|${item.name}`
    // })
    // inputExtendAttributeTree?.forEach((item) => {
    //   newData[item.code] = `${item.code}|${item.name}`
    // })
    const newData = dataSource.concat(inputExtendAttributeTree)
    return newData
  }

  const getSceneCode = () => {
    return form.getFieldValue('sceneCode')
  }

  const getSceneVersion = () => {
    return form.getFieldValue('sceneVersion')
  }

  return (
    <div className={styles.cpDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          riskDomain: details?.riskDomain || [],
          identifyCondition: convertStrToExpression(details?.identifyCondition),
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select
                  placeholder="只能搜索不能录入"
                  showSearch
                  disabled={type === 'view' || type === 'edit'}>
                  {eventPointSelect.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.value}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>

            <Col span={8}>
              <FormItem
                label="场景中文名:"
                name="sceneName"
                rules={[{ required: true, message: '请输入场景中文名' }]}>
                <Input placeholder="请输入场景中文名" disabled={type === 'view'} />
              </FormItem>

              <FormItem label="场景版本:" name="sceneVersion" hidden>
                <Input placeholder="场景版本" hidden />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="场景英文名:"
                name="sceneCode"
                rules={[
                  { required: true, message: '请输入场景英文名' },
                  { validator: checkQualifiedCp },
                ]}>
                <Input
                  placeholder="请输入场景英文名"
                  disabled={type === 'view' || type === 'edit'}
                />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="超时时间:"
                name="timeout"
                rules={[{ required: true, message: '请输入超时时间' }]}>
                <InputNumber
                  placeholder="请输入超时时间(单位ms)"
                  disabled={type === 'view'}
                  min={0}
                  max={60000}
                  style={{ width: '100%' }}
                />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="流量比例:"
                name="flowRatio"
                rules={[{ required: true, message: '请输入流量比例' }]}>
                <InputNumber
                  placeholder="请输入流量比例"
                  disabled={type === 'view'}
                  min={0}
                  max={100}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value.replace('%', '')}
                  style={{ width: '100%' }}
                />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="优先级:"
                name="priority"
                rules={[{ required: true, message: '请输入优先级' }]}>
                <InputNumber
                  placeholder="请输入优先级"
                  disabled={type === 'view'}
                  min={1}
                  max={1000}
                  precision={0}
                  style={{ width: '100%' }}
                  title="数字越小优先级越高，限制范围为1-1000"
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomain"
                {...formItemLayout2}
                rules={[{ required: true, message: '请选择风险域!' }]}>
                <Checkbox.Group disabled={type === 'view'}>
                  {/* <Row>
                     {teamRiskDomainSelect.map((item) => {
                      return (
                        <Col span={6} key={item.key}>
                          <Checkbox value={item.key}>{item.value}</Checkbox>
                        </Col>
                      )
                    })} 
                  </Row> */}
                  {teamRiskDomainSelect.map((item, i) => {
                    return (
                      <div key={i} className={styles.item_row}>
                        <span className={styles.item_lable}>{item.teamName}:</span>
                        <Row gutter={16}>
                          {item.riskDomainList.map((item) => {
                            return (
                              <Col span={4} key={item.key}>
                                <Checkbox value={item.key}>{item.value}</Checkbox>
                              </Col>
                            )
                          })}
                        </Row>
                      </div>
                    )
                  })}
                </Checkbox.Group>
              </FormItem>
            </Col>
            {/* <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomain"
                {...formItemLayout2}
                rules={[{ required: true, message: '请选择风险域!' }]}>
                <SelectTable />
              </FormItem>
            </Col> */}
            <Col span={8}>
              <FormItem label="备注:" name="remark">
                <TextArea
                  placeholder="请输入备注"
                  disabled={type === 'view'}
                  rows={4}
                  maxLength={256}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="场景识别">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="identifyCondition" type={type} />
          </FormItem>
        </Card>
        <EditTable
          title="入参-基础信息"
          sceneCodeFunc={() => getSceneCode()}
          sceneVersionFunc={() => getSceneVersion()}
          dataSource={dataSource}
          setDataSource={setDataSource}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysInputBasic: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysInputBasic}
        />
        <EditTableTree
          title="入参-扩展属性"
          dataSource={inputExtendAttributeTree}
          setDataSource={setInputExtendAttributeTree}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysInputExtend: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysInputExtend}
        />
        {/* <ParamInfo title="出参信息" onDataChange={onDataChange} /> */}
        <EditTable
          title="出参-基础信息"
          dataSource={outputBasicAttributeTree}
          setDataSource={setOutputBasicAttributeTree}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysOutputBasic: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysOutputBasic}
        />
        <EditTableReleva
          title="缓存-数据合并"
          sceneCodeFunc={() => getSceneCode()}
          relevaRef={tableRelevaRef}
          inputDataSource={mergeInputData()}
          dataSource={mergeDataSource}
          setDataSource={setMergeDataSource}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              dataMergeKey: val,
            })
          }}
          editableKeys={editableKeys?.dataMergeKey}
        />
        {type !== 'view' && (
          <div className={styles.cpDetails_footer}>
            <div className={styles.cpDetails_footer_left}></div>
            <Space size={'large'}>
              <Button type="primary" htmlType="submit">
                提交
              </Button>
              <Button
                onClick={() => {
                  goto('/cp-manager/cp-info')
                }}>
                关闭
              </Button>
              <Button onClick={checkoutScript}>标准化校验脚本</Button>
            </Space>
          </div>
        )}
      </Form>
      {type === 'view' && (
        <SceneLog
          param={{
            epNo: details?.epNo,
            sceneCode: details?.sceneCode,
          }}
          goto={goto}
        />
      )}
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect }
}
export default connect(mapStateToProps)(Details)
