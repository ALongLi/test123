/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-28
 * @LastEditors: zhenwangYang
 * @Description: 业务契约管理
 */
import React, { useState, useRef } from 'react'
import { Form, Card, Row, Col, Select, Space, Button, message, Input, Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import EditTable from '../../Components/EditTableContractBus'
import EditTableOutput from '../../Components/EditTableOutput'
import { connect } from 'react-redux'
import { save, getAllValueScript } from '@/services/cp-manager/contract-business'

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
 * 树形结构，每一个加上唯一id
 * @param {*} list
 * @returns
 */
//
export const arrayTreeAddId = (list = [], idName = 'id', childrenName = 'children') => {
  if (!Array.isArray(list)) return []
  const recursive = (list, id = 0, level = 1) => {
    return list?.map((v, i) => {
      id++
      v[idName] = `0${i}${id}`
      v['level'] = level
      const child = v[childrenName]
      if (child?.length) {
        let newLevel = level + 1
        recursive(child, id, newLevel)
      }
      return v
    })
  }
  return recursive(list)
}

const Details = (props) => {
  const { details, eventPointSelect,eventPointWrite, type, goto } = props
  console.log("eventPointWrite---详情页",eventPointWrite)
  const [form] = Form.useForm()
  const cpChange = useRef(0)
  // 契约-入参信息
  const inputTableRef = useRef()
  const [dataSource, setDataSource] = useState(() => arrayTreeAddId(details?.inputConfigs) || [])
  const [standardAttributes, setStandardAttributes] = useState({})
  // 契约-出参信息
  const outputTableRef = useRef()
  const [outputBasicAttributeTree, setOutputBasicAttributeTree] = useState(
    () => arrayTreeAddId(details.outPutConfigs) || []
  )
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysInputBasic: [],
    editableKeysOutputBasic: [],
  })
  useAsyncEffect(async () => {
    if (details?.epNo) {
      await getAllValueScriptInCp(details?.epNo)
    }
  }, [])
  const getAllValueScriptInCp = async (epNo) => {
    let res = await getAllValueScript({
      epNo,
    })
    if (res.code === '0') {
      setStandardAttributes(res?.body || {})
    }
  }
  /**
   * 保存或者暂存
   * @param {*} values
   */
  const getInputConfigs = (dataSource, editableKeysInputBasic, inputRowData) => {
    return dataSource?.map((item) => {
      if (editableKeysInputBasic?.includes(item?.id)) {
        return {
          ...item,
          ...inputRowData[item?.id],
        }
      }
      if (item?.children?.length > 0) {
        return {
          ...item,
          children: getInputConfigs(item?.children, editableKeysInputBasic, inputRowData),
        }
      }
      return item
    })
  }
  const submit = async (values) => {
    await inputTableRef?.current?.checkForm()
    await outputTableRef?.current?.checkForm()
    await handleSubmit({
      ...values,
      temporaryTag: false,
    })
  }
  const holdSubmit = async () => {
    let values = await form.validateFields()
    await inputTableRef?.current?.checkForm()
    await outputTableRef?.current?.checkForm()
    await handleSubmit({
      ...values,
      temporaryTag: true,
    })
  }
  const handleSubmit = async (values) => {
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    const inputRowData = inputTableRef?.current?.getRowsData()
    const outputRowData = outputTableRef?.current?.getRowsData()
    const { editableKeysInputBasic, editableKeysOutputBasic } = editableKeys
    const inputConfigs = getInputConfigs(dataSource, editableKeysInputBasic, inputRowData)
    const outPutConfigs = outputBasicAttributeTree?.map((item) => {
      if (editableKeysOutputBasic?.includes(item?.id)) {
        return {
          ...item,
          ...outputRowData[item?.id],
        }
      }
      return item
    })
    let res = await save({
      ...values,
      inputConfigs,
      outPutConfigs,
      id: type === 'edit' ? details?.id : undefined,
      configNo: type === 'edit' ? details?.configNo : undefined,
    })
    // Loading.hide()
    if (res.code === '0') {
      message.success('操作成功')
      goto('/cp-manager/contract-business')
    }
  }
  /**
   * 接入点变化
   */
  const handleCpChange = async (epNo) => {
    if (epNo) {
      await getAllValueScriptInCp(epNo)
      cpChange.current++
      cpChange?.current > 1 &&
        Modal.confirm({
          title: '切换接入点,是否清空契约入参信息和出参信息？',
          icon: <ExclamationCircleOutlined />,
          // content: '',
          okText: '确认',
          cancelText: '取消',
          onOk: async (close) => {
            setDataSource([])
            setOutputBasicAttributeTree([])
            // await getAllScenesInCpFun(epNo)
            close()
          },
          onCancel: async (close) => {
            // await getAllScenesInCpFun(epNo)
            close()
          },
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
                <Select
                  placeholder="只能搜索不能录入"
                  showSearch
                  onChange={handleCpChange}
                  disabled={type === 'view' || type === 'edit'}>
                  {eventPointWrite?.writeList?.map((item) => {
                    return (
                      <Option key={item.key} value={item.code}>
                        {item.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
          </Row>
        </Card>
        <EditTable
          title="契约-入参信息"
          tableRef={inputTableRef}
          dataSource={dataSource}
          setDataSource={setDataSource}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysInputBasic: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysInputBasic}
          standardAttributes={standardAttributes}
        />
        <EditTableOutput
          title="契约-出参信息"
          tableRef={outputTableRef}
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
                goto('/cp-manager/contract-business')
              }}>
              关闭
            </Button>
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
