import ProForm, { ProFormList, ProFormText } from '@ant-design/pro-form'
import {
  Button,
  Card,
  Col,
  Form,
  message,
  Modal,
  Popconfirm,
  Row,
  Space,
  Tabs,
  Tooltip,
} from 'antd'
import { useRef, useState } from 'react'

import { withNavigation } from '@/components/BasePage'
import { getTenantSites } from '@/services/common'
import { detailTenantConfig, saveTenantConfig, tenantDetail } from '@/services/tenant/user/index'
import { CopyOutlined, DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { cloneDeep } from 'lodash-es'
import ProDescriptions from '@ant-design/pro-descriptions'

const layout = {
  labelCol: {
    flex: '100px',
  },
}
const customLayout = {
  labelCol: {
    flex: '60px',
  },
  wrapperCol: {
    span: 18,
  },
}
function Detail({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()

  const { code: tenantCode } = query
  const [sitesList, setSitesList] = useState([])
  const [detail, setDetail] = useState([])
  const [allTenantConfig, setAllTenantConfig] = useState([])
  const [activeKey, setActiveKey] = useState('')
  const [formChangeFlag, setFormChangeFlag] = useState(false)

  useAsyncEffect(async () => {
    const { body, code, message: msg } = await getTenantSites()
    const sitesList = body.map((item) => ({
      label: item.name,
      key: item.name,
    }))

    const initActiveKey = sitesList[0].key

    getDetail(initActiveKey)
    setActiveKey(initActiveKey)
    setSitesList(sitesList)
  }, [])

  useAsyncEffect(async () => {
    const { body, code, message: msg } = await tenantDetail(tenantCode)
    if (code != 0) {
      message.error(msg)
    }
    let data = body || {}
    // let data = {}
    setDetail(data)
  }, [])

  const getDetail = async (siteName) => {
    const { body: tenantBody } = await detailTenantConfig(tenantCode)
    const { tenantConfig } = tenantBody
    form.setFieldsValue({
      // params: tenantConfig[siteName] || [],
      params: tenantConfig[siteName]?.length > 0 ? tenantConfig[siteName] : [{}],
    })
    setAllTenantConfig(tenantConfig)
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const params = {
      tenantConfig: {
        [activeKey]: values.params,
      },
      tenantCode,
    }
    const { code, message: msg } = await saveTenantConfig(params)
    if (code === '0') {
      message.success(msg)
      setFormChangeFlag(false)

      getDetail(activeKey)
      // goto('/tenant/data/source')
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
        onFinish={submit}
        // initialValues={}
        validateTrigger="onChange"
        onValuesChange={(changedValues, allValues) => {
          setFormChangeFlag(true)
          form.validateFields()
        }}>
        <Card title="配置管理" className="">
          <ProDescriptions
            dataSource={detail}
            columns={[
              {
                title: '租户码',
                dataIndex: 'code',
              },
              {
                title: '租户简称',
                dataIndex: 'abbreviation',
              },
              {
                title: '租户名称',
                dataIndex: 'name',
              },
            ]}></ProDescriptions>

          <Tabs
            defaultActiveKey="1"
            activeKey={activeKey}
            style={{ marginBottom: 32 }}
            items={sitesList}
            onChange={(value) => {
              if (formChangeFlag) {
                // 表单值发生变化，清空表单
                Modal.confirm({
                  title: '表单值发生变化',
                  content: '表单值发生变化，请保存后再切换站点？',
                  onOk: () => {
                    // setFormChangeFlag(false)
                  },
                  onCancel: () => {
                    setFormChangeFlag(false)
                    form.setFieldsValue({
                      params: allTenantConfig[value]?.length > 0 ? allTenantConfig[value] : [{}],
                    })
                    setActiveKey(value)
                  },
                })
              } else {
                form.setFieldsValue({
                  params: allTenantConfig[value]?.length > 0 ? allTenantConfig[value] : [{}],
                })
                setActiveKey(value)
              }
            }}
          />

          <ProFormList
            name={'params'}
            label="配置信息"
            initialValue={[
              {
                key: '',
                value: '',
                remark: '',
              },
            ]}
            // itemContainerRender={(doms) => {
            //   return <ProForm.Group>{doms}</ProForm.Group>
            // }}
            rules={[
              {
                validator(rule, value, callback) {
                  if (value.length > 0) {
                    const keys = value.map((item) => item.key)
                    if (new Set(keys).size !== keys.length) {
                      callback('key值不能重复')
                    } else {
                      callback()
                    }
                  } else {
                    callback()
                  }
                },
              },
            ]}
            itemRender={({ listDom, action, ...rest }) => {
              return (
                <Row align="bottom">
                  <Col span={24}>{listDom}</Col>
                  {/* <Col span={2}>{action}</Col> */}
                </Row>
              )
            }}
            creatorButtonProps={{
              position: 'bottom',
              creatorButtonText: '添加一行配置',
            }}
            alwaysShowItemLabel>
            {(f, index, action) => {
              const row = action?.getCurrentRowData()

              return (
                <>
                  <Row gutter={[16, 16]} key={index}>
                    <Col span={7}>
                      <ProFormText
                        name="key"
                        label={`key`}
                        rules={[
                          {
                            required: true,
                            message: '不能为空',
                          },
                          // {
                          //   validator(rule, value, callback) {
                          //     debugger
                          //     if (value.length > 0) {
                          //       callback()
                          //     } else {
                          //       callback()
                          //     }
                          //   },
                          // },
                        ]}
                      />
                    </Col>
                    <Col span={7}>
                      <ProFormText
                        name="value"
                        key="value"
                        label="value"
                        rules={[
                          {
                            required: true,
                            message: '不能为空',
                          },
                        ]}
                      />
                    </Col>
                    <Col span={7}>
                      <ProFormText name="desc" key="remark" label="备注" />
                    </Col>
                    <Col>
                      <Space
                        style={{
                          color: 'rgba(0, 0, 0, 0.6)',
                          marginLeft: '8px',
                        }}>
                        {
                          <>
                            <Tooltip title="新增一条">
                              <PlusCircleOutlined
                                style={{
                                  fontSize: '18px',
                                  marginTop: '8px',
                                }}
                                onClick={() => {
                                  // const row = actionRef.current?.getList()

                                  action.add?.({ key: '', value: '' }, index + 1)
                                }}
                              />
                            </Tooltip>
                            {
                              <>
                                <Tooltip title="复制">
                                  <CopyOutlined
                                    style={{
                                      marginTop: '8px',
                                      fontSize: '18px',
                                    }}
                                    onClick={() => {
                                      const cloneData = cloneDeep(row)
                                      action.add?.({ ...cloneData }, index + 1)
                                    }}
                                  />
                                </Tooltip>

                                {/* 二层后面的删除必须有if default */}

                                {
                                  <Tooltip title="删除">
                                    <Popconfirm
                                      key="delete"
                                      title={`确认删除吗?`}
                                      okText="确定"
                                      cancelText="取消"
                                      onConfirm={async () => {
                                        action.remove?.(index)
                                      }}>
                                      <DeleteOutlined
                                        style={{
                                          marginTop: '8px',
                                          fontSize: '18px',
                                        }}
                                      />
                                    </Popconfirm>
                                  </Tooltip>
                                }
                              </>
                            }
                          </>
                        }
                      </Space>
                    </Col>
                  </Row>
                </>
              )
            }}
          </ProFormList>
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/tenant/config')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
