/*
 * @Author: zhenwangYang
 * @Date: 2023-1-20
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览
 */
import React, { useState, useRef } from 'react'
import { Form, Card, Row, Col, Select, Space, Button, message, Input, Modal } from 'antd'
// import { ExclamationCircleOutlined } from '@ant-design/icons'
import EditTableContract from '../../Components/EditTableContractAttr'
import { connect } from 'react-redux'
import { save, getAllScenesInCp } from '@/services/cp-manager/contract-manage'

import { useSetState, useAsyncEffect } from 'ahooks'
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

/**
 *
 * @param {*} list
 * @returns 详情时转化值 用于将后端返回的属性数据转化为UI展示
 */
export const getAttributes = (list) => {
  let newList = list?.map((items, i) => {
    let newAsyncSupplyScenes = {}
    items?.asyncSupplyScenes.forEach((item) => {
      const dataIndex = `asyncSupplyScenes-${item}`
      newAsyncSupplyScenes[dataIndex] = true
    })
    return {
      ...items,
      ...newAsyncSupplyScenes,
      id: `0${i}`,
    }
  })
  return newList || []
}
/**
 *
 * @param {*} list
 * @returns 提交时转化值 用于将值转化为提交后端的数据
 */
const transformAttributes = (list) => {
  let newList = list?.map((item) => {
    const asyncSupplyScenes = []
    const reg = /^asyncSupplyScenes-/g
    Object.keys(item).forEach((ele) => {
      if (ele.indexOf('asyncSupplyScenes-') === 0 || reg.test(ele)) {
        if (item[ele]) {
          const scene = ele.replace(reg, '')
          asyncSupplyScenes.push(scene)
        }
      }
    })
    return {
      attributeCode: item?.attributeCode,
      attributeConfigNo: item?.attributeConfigNo,
      attributeDataType: item?.attributeDataType,
      attributeName: item?.attributeName,
      attributeType: item?.attributeType,
      asyncSupplyScenes,
    }
  })
  return newList || []
}
const Details = (props) => {
  const { details, eventPointSelect, type, goto } = props
  const [form] = Form.useForm()
  const [scenesList, setScenesList] = useState({
    scenesListEnum: {},
    defaultValue: [],
  })
  // 契约-入参信息(基础属性)
  const inputTableRefBasic = useRef()
  const [basicAttributes, setBasicAttributes] = useState(
    () => getAttributes(details?.basicAttributes) || []
  )
  // 契约-入参信息(扩展属性)
  const inputTableRefExtend = useRef()
  const [extendAttributes, setExtendAttributes] = useState(
    () => getAttributes(details.extendAttributes) || []
  )
  // 契约-入参信息(拼接属性)
  const inputTableRefComplex = useRef()
  const [complexAttributes, setInputComplexAttributes] = useState(
    () => getAttributes(details.complexAttributes) || []
  )
  const [editableKeys, setEditableRowKeys] = useSetState({
    basicAttributesKeys: [],
    extendAttributesKeys: [],
    complexAttributesKeys: [],
  })

  /**
   * 保存或者暂存
   * @param {*} values
   */

  const submit = async (values) => {
    await handleSubmit({
      ...values,
      temporaryTag: false,
    })
  }
  const holdSubmit = async () => {
    let values = await form.validateFields()
    await handleSubmit({
      ...values,
      temporaryTag: true,
    })
  }
  const handleSubmit = async (values) => {
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    let res = await save({
      ...values,
      attributesItems: [
        ...transformAttributes(basicAttributes),
        ...transformAttributes(extendAttributes),
        ...transformAttributes(complexAttributes),
      ],
      id: details?.id,
      configNo: details?.configNo,
    })
    // Loading.hide()
    if (res.code === '0') {
      message.success('操作成功')
      goto('/cp-manager/contract-manage')
    }
  }
  useAsyncEffect(async () => {
    if (details?.epNo) {
      await getAllScenesInCpFun(details?.epNo)
    }
  }, [])
  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    if (res.code === '0') {
      let scenesListEnum = {}
      let defaultValue = []
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
      setScenesList({
        scenesListEnum,
        defaultValue,
      })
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
        {/* 契约-入参信息(基础属性) */}
        <EditTableContract
          title="契约-入参信息(基础属性)"
          tableRef={inputTableRefBasic}
          dataSource={basicAttributes}
          setDataSource={setBasicAttributes}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              basicAttributesKeys: val,
            })
          }}
          editableKeys={editableKeys?.basicAttributesKeys}
          scenesList={scenesList}
        />
        {/* 契约-入参信息(扩展属性) */}
        <EditTableContract
          title="契约-入参信息(扩展属性)"
          tableRef={inputTableRefExtend}
          dataSource={extendAttributes}
          setDataSource={setExtendAttributes}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              extendAttributesKeys: val,
            })
          }}
          editableKeys={editableKeys?.extendAttributesKeys}
          scenesList={scenesList}
        />
        {/* 契约-入参信息(拼接属性) */}
        <EditTableContract
          title="契约-入参信息(拼接属性)"
          tableRef={inputTableRefComplex}
          dataSource={complexAttributes}
          setDataSource={setInputComplexAttributes}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              complexAttributesKeys: val,
            })
          }}
          editableKeys={editableKeys?.complexAttributesKeys}
          scenesList={scenesList}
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
            <Button onClick={holdSubmit}>暂存</Button>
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
    enumList: { eventPointSelect, teamRiskDomainSelect },
    userInfo: { roles },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect, roles }
}
export default connect(mapStateToProps)(Details)
