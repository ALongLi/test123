// 此页面暂时没有放开
import { useRef, useState } from 'react'

import ProForm, { ProFormSelect, ProFormSwitch } from '@ant-design/pro-form'
import { Button, Card, Col, Form, Row, Space, message } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'

import { EditableProTable } from '@ant-design/pro-table'

import { findBySceneNo, getAllScenes, saveConfig } from '@/services/scenes'
import { debounce } from 'lodash-es'
import styles from './index.module.scss'

import './index.scss'
// import { isCanOption } from '@/utils/member'
import { withNavigation } from '@/components/BasePage'
import { isCanOption } from '@/components/AuthWrapper'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
  },
}

export default withNavigation(({ roles }) => {
  const [detail, setDetail] = useState({})
  // useState
  const [form] = Form.useForm()

  const formRef = useRef()
  const queryFormRef = useRef()

  const [dataSource, setDataSource] = useState(() => detail?.propertyOptions || [])
  const [outDataSource, setOutDataSource] = useState(() => detail?.featureOptions || [])
  const [indicatorSource, setIndicatorSource] = useState(() => detail?.indicatorOptions || [])
  // const [outDataSource, setOutDataSource] = useState(() => detail.fields || [])
  const [editableKeys, setEditableRowKeys] = useState(() => [])
  const [outEditableKeys, setOutEditableKeys] = useState(() => [])
  const [indicatorKeys, setIndicatorKeys] = useState(() => [])

  const propertyCols = [
    {
      title: '属性名称',
      dataIndex: 'key',
      editable: false,
    },
    {
      title: '描述',
      dataIndex: 'label',
      editable: false,
    },
    {
      title: '报文路径',
      dataIndex: 'value',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => {
        if (isCanOption(roles, ['scenes_switch_config:edit'])) {
          return [
            <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.key)
              }}>
              编辑
            </a>,
            <a
              key="delete"
              onClick={() => {
                const filterData = dataSource.filter((item) => item.key !== record.key)
                setDataSource(filterData)
                form.setFieldsValue({
                  propertyOptions: filterData,
                })
              }}>
              删除
            </a>,
          ]
        }
      },
    },
  ]

  const featureCols = [
    {
      title: '特征名称',
      dataIndex: 'key',
      editable: false,
    },
    {
      title: '描述',
      dataIndex: 'label',
      editable: false,
    },
    {
      title: '报文路径',
      dataIndex: 'value',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => {
        if (isCanOption(roles, ['scenes_switch_config:edit'])) {
          return [
            <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.key)
              }}>
              编辑
            </a>,
            <a
              key="delete"
              onClick={() => {
                const filterData = outDataSource.filter((item) => item.key !== record.key)
                setOutDataSource(filterData)
                form.setFieldsValue({
                  featureOptions: filterData,
                })
              }}>
              删除
            </a>,
          ]
        }
      },
    },
  ]
  const indicatorCols = [
    {
      title: '指标名称',
      dataIndex: 'key',
      editable: false,
    },
    {
      title: '描述',
      dataIndex: 'label',
      editable: false,
    },
    {
      title: '报文路径',
      dataIndex: 'value',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => {
        if (isCanOption(roles, ['scenes_switch_config:edit'])) {
          return [
            <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.key)
              }}>
              编辑
            </a>,
            <a
              key="delete"
              onClick={() => {
                const filterData = indicatorSource.filter((item) => item.key !== record.key)
                setOutDataSource(filterData)
                form.setFieldsValue({
                  indicatorOptions: filterData,
                })
              }}>
              删除
            </a>,
          ]
        }
      },
    },
  ]

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    if (detail.scenesNo) {
      const params = {
        id: detail.id,
        scenesNo: detail.scenesNo,
        ...values,
        // propertyOptions: dataSource,
        // featureOptions: outDataSource,
        // indicatorOptions: indicatorSource,
      }
      const { code } = await saveConfig({
        ...params,
      })

      if (code === '0') {
        message.success('保存成功')
        queryFormRef.current.submit?.()
      }
    }
  }
  return (
    <div className={styles.fmDetails}>
      <Card style={{ marginBottom: '20px' }}>
        <ProForm
          layout={'inline'}
          formRef={queryFormRef}
          className="scenes-form"
          rowProps={{
            gutter: [16, 16],
          }}
          submitter={{
            // 配置按钮文本
            searchConfig: {
              submitText: '查询',
            },
            // 配置按钮的属性
            resetButtonProps: {
              style: {
                // 隐藏重置按钮
                display: 'none',
              },
            },
            render: (props, doms) => {
              return doms
            },
          }}
          onFinish={async ({ sceneNo }) => {
            const { body = {} } = await findBySceneNo(sceneNo)
            // id == null显示未启用...
            body.status = body.id == null ? false : true
            setDetail(body)
            setDataSource(body.propertyOptions || [])
            setOutDataSource(body.featureOptions || [])
            setIndicatorSource(body.indicatorOptions || [])
            setIndicatorKeys([])
            setOutEditableKeys([])
            setEditableRowKeys([])
            form.setFieldsValue({
              ...body,
            })
          }}>
          <ProFormSelect
            className="select-item"
            name="sceneNo"
            label="场景"
            fieldProps={{
              showArrow: false,
              showSearch: true,
              className: 'select-item',
              // optionItemRender(item) {
              //   return  item.value + ' ( ' + item.label+' ) ';
              // },
            }}
            request={async () => {
              const { body } = await getAllScenes()

              return body?.map((item) => ({
                label: item.key + '(' + item.value + ')',
                value: item.key,
              }))
            }}
            placeholder="请选择场景"
            rules={[{ required: true, message: '请选择场景' }]}
          />
        </ProForm>
      </Card>
      {/* <Card> */}
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        className="scenes-info"
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={debounce(submit, 500, { leading: true })}
        initialValues={{
          ...detail,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              {/* <ProFormText
                name="status"
                label="状态"
                disabled={true}
              /> */}

              {/* <FormItem
                label="1"
                name="featureOptions"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>

              </FormItem> */}

              <ProFormSwitch
                name="status"
                label="状态"
                fieldProps={{
                  checkedChildren: '开启',
                  unCheckedChildren: '未开启',
                  disabled: true,
                }}
              />
              <ProDescriptions
                dataSource={detail}
                labelStyle={{
                  width: '100px',
                  justifyContent: 'flex-end',
                  flex: '0 0 8.33333333%',
                  maxWidth: '8.33333333%',
                }}
                column={1}
                columns={[
                  {
                    title: '更新人',
                    dataIndex: 'updateUserName',
                    copyable: true,
                  },
                  {
                    title: '更新时间',
                    dataIndex: 'updateAt',
                  },
                ]}
              />
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <FormItem
                label="属性配置:"
                name="propertyOptions"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <EditableProTable
                  rowKey="key"
                  // controlled={true}
                  columns={propertyCols}
                  value={dataSource}
                  onChange={setDataSource}
                  recordCreatorProps={false}
                  //  name="table"
                  editable={{
                    type: 'multiple',
                    editableKeys,

                    onChange: setEditableRowKeys,
                    onValuesChange: (record, recordList) => {
                      setDataSource(recordList)
                      form.setFieldsValue({
                        propertyOptions: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.delete]
                      // 实时保存
                      // return [defaultDom.save, defaultDom.delete, defaultDom.cancel]
                      // return [defaultDom.save, defaultDom.delete]
                    },
                  }}
                />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="特征配置:"
                name="featureOptions"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <EditableProTable
                  rowKey="key"
                  controlled={true}
                  columns={featureCols}
                  value={outDataSource}
                  onChange={setOutDataSource}
                  recordCreatorProps={false}
                  editable={{
                    type: 'multiple',
                    editableKeys: outEditableKeys,

                    onChange: setOutEditableKeys,
                    onValuesChange: (record, recordList) => {
                      setOutDataSource(recordList)
                      form.setFieldsValue({
                        featureOptions: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.delete]
                    },
                  }}
                />
              </FormItem>
            </Col>

            <Col span={24}>
              <FormItem
                label="指标配置:"
                name="indicatorOptions"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <EditableProTable
                  rowKey="key"
                  controlled={true}
                  columns={indicatorCols}
                  value={indicatorSource}
                  onChange={setIndicatorSource}
                  recordCreatorProps={false}
                  editable={{
                    type: 'multiple',
                    editableKeys: indicatorKeys,

                    onChange: setIndicatorKeys,
                    // onCancel: handleOutCancel,
                    onValuesChange: (record, recordList) => {
                      setIndicatorSource(recordList)
                      form.setFieldsValue({
                        indicatorOptions: recordList,
                      })
                    },
                    actionRender: (row, config, defaultDoms) => {
                      return [defaultDoms.delete]
                    },
                  }}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
      </ProForm>
      {/* </Card> */}

      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            htmlType="submit"
            onClick={() => {
              formRef.current.submit?.()
            }}>
            保存
          </Button>
        </Space>
      </div>
    </div>
  )
})
