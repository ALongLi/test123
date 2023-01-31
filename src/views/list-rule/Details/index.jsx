import React, { useState, useCallback, useEffect } from 'react'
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
  notification,
  TreeSelect,
  Modal,
} from 'antd'
// import SceneLog from '../../Components/SceneLog'
import { add,edit } from '@/services/list-rule'
import { checkQualified,deepClone } from '@/utils/common'
import { compile, parse } from '@/services/script'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { validUnitList } from '@/config/bwconfig'
import { querystring } from '@ctrip/nfes-util'
import styles from './index.module.scss'
import './index.ctc.css'
import { useSetState } from 'ahooks'
import index from '@/components/CodeEditor/CodeEditorModal'

const { Option } = Select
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

const layoutValid = {
  labelCol: {
    xs: { span: 16 },
    sm: { span: 4 },
  },
  wrapperCol: {
    xs: { span: 8 },
    sm: { span: 20 },
  },
}

const formItemLayout2 = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
// const { Option } = Select
const { TextArea } = Input



const Details = (props) => {
  const { details, goto, type = 'add', ruleVersion } = props
  const [form] = Form.useForm()
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'BWLIST_RULE',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo:type=='edit'?querystring('ruleNo', location.href):'',
    ruleVersion:querystring('ruleVersion', location.href)
  })
  const [inputParams, setInputParams] = useState([])
  const [hisCurrent, setHisCurrent] = useState({ index: 0, code: '' })
  
  useEffect(() => {
     historyChange(0)
  }, [])
  const historyText = (index) => {
    if (!details.historyVos || !details.historyVos[index]) {
      return {
        index,
        code:''
      }
    }
    const deepData=deepClone( details.historyVos)
    const { updateUserName, common, type, version, valid,validUnit, scriptBody } = deepData[index]
    return {
      index,
      code: `/*
      *修改人：${updateUserName}
      *变更描述：${common}
      *状态：${type}
      *版本：${version}
      *有效期：${valid}
      *时间单位：${validUnit}
       */
      ${scriptBody}
      `
    }
  }


  const historyChange = (index) => {
    const obj = historyText(index)
    setHisCurrent(obj)
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let res
    if (type === 'edit') {
      res = await edit({
        ...values,
        valid:parseInt(values.valid),
        hisId:props.query.ruleVersion
      })
    } else if (type === 'add' || type === 'copy') {
      res = await add({
        ...values,
        valid:parseInt(values.valid),
      })
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/list-rule')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }
  /**
   * 测试
   *@param {String} value  编辑器输入得内容
   */
  const onTest = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
      })
      if (res2.code === '0') {
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
        })
        setIsModalVisible(true)
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }

  return (
    <div className={styles.fmDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          validUnit: '1',
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="配置编号:"
                name="ruleNo"
              >
                <Input placeholder="请输入配置编号" disabled={type === 'edit'} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="名单库编号:"
                name="listNo"
                rules={[
                  { required: true, message: '请输入名单库编号' },
                ]}>
                <Input placeholder="请输入名单库编号" disabled={type === 'edit'} />
              </FormItem>
            </Col>
            {type === 'edit' && (
              <Col span={24}>
                <FormItem label="版本号:" name="version">
                  <label>{details.version}</label>
                </FormItem>
              </Col>
            )}

            <Col span={24}>
              <div className="df">
                <FormItem
                  {...layoutValid}
                  label="有效期:"
                  name="valid"
                  style={{ width: '50%' }}
                  rules={[{ required: true, message: '请输入有效期' }]}>
                  <Input />
                </FormItem>
                <FormItem name="validUnit" rules={[{ required: true, message: '请输入有效期' }]}>
                  {/* <Input placeholder="请输入有效期" /> */}
                  <Select
                    defaultValue="0"
                    style={{ width: '100px' }}
                    options={validUnitList}></Select>
                </FormItem>
              </div>
            </Col>
            <Col span={24}>
              <FormItem label="配置描述:" name="ruleDesc">
                <TextArea placeholder="请输入配置描述" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="脚本信息" name="scriptBody">
          <FormItem
            label=""
            name="scriptBody"
            {...formItemLayout2}
            rules={[{ required: true, message: '请输入脚本信息' }]}>
            <CodeEditor side={false} onCompile={onCompile} onTest={onTest} />
          </FormItem>
        </Card>
        {type === 'edit' && (
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="变更描述:"
                name="comment"
                rules={[{ required: true, message: '请输入变更描述' }]}>
                <TextArea placeholder="请输入变更描述" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        )}
        <Card title="历史记录" name="historyVos">
          {details.historyVos?.length > 0 && (
            <div className="df">
              <div className="w70b mr30">
                <CodeEditor
                 // options={{readOnly:true}}
                  showFooter={false}
                  showHead={false}
                  side={false}
                  value={hisCurrent.code}
                />
              </div>
              <div className="w25b">
                {details.historyVos.map((item, index) => {
                  const { type, updateUserName, updateTime } = item
                  return (
                    <div
                      key={`history+${index}`}
                      style={{ backgroundColor: hisCurrent.index == index ? '#e8e8e8' : null }}
                      className={styles.hisRight}
                      onClick={() =>historyChange(index)}>
                      <span
                        className="fwb"
                        style={{ color: type == '线上版本' ? '#088000' : '#6d6d6d' }}>
                        {type}
                      </span>
                      {`-${updateTime}-${updateUserName}`}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </Card>
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/list-rule')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}></ModalTest>
    </div>
  )
}

export default Details
