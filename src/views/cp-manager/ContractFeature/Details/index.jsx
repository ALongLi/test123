/*
 * @Author: zhenwangYang
 * @Date: 2023-1-20
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览
 */
import React, { useState, useRef, useEffect } from 'react'
import { Form, Card, Row, Col, Select, Space, Button, message, Input, Modal } from 'antd'
// import { ExclamationCircleOutlined } from '@ant-design/icons'
import EditTableFeature from '../../Components/EditTableContractFeature'
import { connect } from 'react-redux'
import { saveFeatureMakeUp, getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { DownDetails } from '@/services/common'
import { showLoading, hideLoading } from '@/components/SpinLoading'
import { useSetState, useAsyncEffect } from 'ahooks'
import { getEnumMap } from '@/util'
import { useSelector } from 'react-redux'
import './index.scss'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}
const { TextArea } = Input
const { Option } = Select

const Details = (props) => {
  const { details, eventPointSelect, type, goto, attributeDataTypeSelect, ruleNo, ruleVersion } =
    props

  const [form] = Form.useForm()
  const featureAsyncRef = useRef()
  const [featureAsync, setFeatureAsync] = useState({ feature: [], scenes: {} })
  const [editableKeys, setEditableRowKeys] = useState([])
  useEffect(() => {
    ;(async () => {
      let scenes = { scenesListEnum: {}, defaultValue: [] }
      if (details.epNo) {
        scenes = await getAllScenesInCpFun(details.epNo)
      }
      setFeatureAsync({ feature: details.features || {}, scenes })
    })()
  }, [])

  /**
   * 保存或者暂存
   * @param {*} values
   */

  const submit = async (values) => {
    const data = featureAsyncRef.current.getData()
    if (data.code == '-1') {
      return
    }
    await handleSubmit({
      configNo: ruleNo,
      version: ruleVersion,
      comment: values.comment,
      features: data,
    })
  }
  const handleSubmit = async (values) => {
   showLoading()
    let res = await saveFeatureMakeUp(values)
    hideLoading()
    if (res.code === '0') {
      message.success('操作成功')
      goto('/cp-manager/contract-manage')
    } else if (res.code == '-2') {
      Modal.info({
        title: '特征导入校验不通过',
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
    <div className="cm-details">
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select placeholder="只能搜索不能录入" showSearch disabled={true}>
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
          </Row>
        </Card>
        {/* 契约-入参信息(特征异步补全) */}

        <EditTableFeature
          title="特征异步补全"
          tableRef={featureAsyncRef}
          dataSource={featureAsync.feature}
          setDataSource={(value) => {
            setFeatureAsync({ ...featureAsync, feature: value })
          }}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys(val)
          }}
          featureInfos={details.featureInfos || {}}
          editableKeys={editableKeys}
          scenesList={featureAsync.scenes}
          // features={details.features}
        />
        {type === 'edit' && (
          <Card>
            <Row gutter={16}>
              <Col span={8}>
                <FormItem
                  label="变更描述:"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          </Card>
        )}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              提交
            </Button>
            <Button
              onClick={() => {
                goto('/cp-manager/contract-manage')
              }}>
              关闭
            </Button>
            {/* <Button onClick={checkoutScript}>标准化校验脚本</Button> */}
          </Space>
        </div>
      </Form>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect, attributeDataTypeSelect },
    userInfo: { roles },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect, roles, attributeDataTypeSelect }
}
export default connect(mapStateToProps)(Details)
