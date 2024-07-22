/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import { MyHocPage } from '@/components/BasePage'
import { DownDetails } from '@/services/common'
import { Button, Card, Col, Form, message, Modal, Row, Select, Space } from 'antd'
import { useRef, useState } from 'react'

import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import { getFeatureMakeupDetail } from '@/services/feature-manage/completion'
import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature'
import { getAttrMakeupDetail, saveAttrMakeup } from '@/services/feature-manage/attr-completion'
// import './index.less'
const FormItem = Form.Item
const { Option } = Select
const layout = {
  labelCol: {
    flex: '150px',
  },
  wrapperCol: {
    span: 10,
  },
}

function Index(props) {
  const {
    goto,
    query: { epNo, type, ruleNo, ruleVersion },
  } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [form] = Form.useForm()
  const formRef = useRef()
  const featureAsyncRef = useRef()
  const [editableKeys, setEditableRowKeys] = useState([])
  const [details, setDetails] = useState({
    epNo,
  })
  const [scenes, setScenes] = useState({})

  useAsyncEffect(async () => {
    if (ruleNo) {
      let { body, code } = await getAttrMakeupDetail({
        configNo: ruleNo,
        ruleVersion,
      })
      // handleScenesInCp(body.epNo)
      if (code === '0') {
        form.setFieldsValue({
          ...details,
          ...body,
        })
        setDetails({
          ...details,
          ...body,
        })

        const { epNo } = body
        const scenesRes = await getAllScenesInCpFun(epNo)
        setScenes(scenesRes)
      }
    }
  }, [])
  const handleScenesInCp = async (epNo) => {
    const res = await getAllScenesInCp({ epNo })
    const { body = [] } = res
    if (res.code == '0') {
      let newObj = {}
      body.forEach((item) => {
        newObj[item?.key] = item?.key + '-' + item?.value

        item.label = item.value
        item.value = item.key
      })
      console.log('newObj--', newObj)
      console.log('list--', body)
      setScenes({ list: body, map: newObj })
    }
  }

  /**
   * 提交
   */
  const onSubmit = async () => {
    let vals = await form.validateFields()
    const data = await featureAsyncRef.current.getData()
    debugger
    // return false
    let res = await saveAttrMakeup({
      ...details,
      ...vals,
      attributes: data,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/feature-manage/attr/completion')
    } else if (res.code == '-4') {
      Modal.info({
        title: '属性导入校验不通过',
        content: (
          <div>
            <span>{`总条数:${res.body.totalCnt}，校验成功:${res.body.successCnt}`}</span>
            <div>
              查看错误信息:
              <a
                onClick={() => {
                  DownDetails({ fileId: res.body.fileId })
                }}>
                下载
              </a>
            </div>
          </div>
        ),
      })
    } else {
      Modal.error({
        title: '系统异常',
        content: res.message,
      })
    }
  }

  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    let scenesListEnum = {}
    let defaultValue = []
    if (res.code === '0') {
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
      // setScenesList({
      //   scenesListEnum,
      //   defaultValue,
      // })
    }
    return {
      scenesListEnum,
      defaultValue,
    }
  }
  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={onSubmit}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <FormItem label="CP点:" name="epNo" rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type === 'view' || type === 'edit'}
                  onChange={async (value) => {
                    // const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    const scenes = await getAllScenesInCpFun(value)
                    setScenes(scenes)

                    // console.log("list--",list,map)
                    // setScenes({list,map})
                  }}
                  // disabled={epNo}
                >
                  {eventPointSelect?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            {/* <Col span={24}>
              <ProFormSwitch
                name="rwProxy"
                layout="vertical"
                label="新建血缘一键补齐"
                tooltip="开启后，cp点下有血缘关联的特征，无需审批，自动加入特征补齐列表"
                rules={[{ required: true, message: '请选择' }]}
                fieldProps={{
                  checkedChildren: '是',
                  unCheckedChildren: '否',
                }}
              />

            </Col> */}
          </Row>
        </Card>
        <EditTableContractFeature
          title="属性异步补全"
          tableRef={featureAsyncRef}
          // dataSource={featureAsync.feature}
          // setDataSource={(value) => {
          //   setFeatureAsync({ ...featureAsync, feature: value })
          // }}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys(val)
          }}
          featureInfos={details?.attributes}
          // featureInfos={ {
          //   [workDomain]: {
          //     features: [],
          //   },
          // }}
          editableKeys={editableKeys}
          scenesList={scenes}
          // features={details.features}
        />

        {type === 'edit' && (
          <Card>
            <Row gutter={16}>
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            </Row>
          </Card>
        )}
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/feature-manage/attr/completion')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}
export default MyHocPage(Index)
