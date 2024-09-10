import { getListLibraryInfo, inputBWList, getInputListNo } from '@/services/bwlist'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import ProForm, {
  DrawerForm,
  ProFormDatePicker,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import { useSetState } from 'ahooks'
import { Button, Card, Col, DatePicker, Form, message, Row, Tag, Modal } from 'antd'
import { useSelector } from 'react-redux'
import moment from 'moment'
import { useEffect, useRef, useState } from 'react'
import { enctyType } from './define/Enum'

const waitTime = (time = 100) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, time)
  })
}
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 16,
  },
}

const paramLayout = {
  labelCol: {
    span: 6,
  },
  wrapperCol: {
    span: 16,
  },
}
export default ({ inputListNo, resetDataSource, bwEnumObj, corps }) => {
  const [useListNo, setListNo] = useState({})
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const [form] = Form.useForm()
  const [isOpen, setIsOpen] = useState(false)
  const [value, setValue] = useState('')
  const [state, setState] = useSetState({
    baseDimension: [],
    extDimension: [],
    showFlag: false,
  })
  const picker = useRef()

  const open = () => {
    setIsOpen(true)
  }
  const close = () => {
    setIsOpen(false)
  }
  const handleBwChange = async (val) => {
    const { body, code } = await getListLibraryInfo(val)
    if (code == 0) {
      const { extDimension, inputDimension, enType, showFlag } = body
      setState({
        baseDimension: inputDimension || [],
        extDimension: extDimension || [],
        showFlag,
      })
      form.setFieldsValue({
        enType,
      })
    }
  }
  const handleChange = (v) => {
    setValue(v)
    picker.current.blur()
  }
  const setDateValue = (v) => {
    setValue(v)
    form.setFieldsValue({
      endValidDate: v,
    })
    setIsOpen(false)
    picker.current.blur()
  }
  useEffect(() => {
    form.setFieldsValue({
      corps: corps,
    })
  }, [corps])
  useEffect(() => {
    setListNo(inputListNo)
  }, [inputListNo])
  return (
    <DrawerForm
      title="人工录入"
      form={form}
      {...layout}
      layout="horizontal"
      labelWrap
      labelAlign="left"
      trigger={<Button type="primary">人工录入</Button>}
      autoFocusFirstInput
      drawerProps={{
        destroyOnClose: true,
      }}
      submitTimeout={2000}
      initialValues={{
        startValidDate: moment(),
      }}
      onFinish={async (values) => {
        // await waitTime(2000)
        console.log(values)
        if (values.startValidDate == moment().format('YYYY-MM-DD')) {
          values.startValidDate = moment().format('YYYY-MM-DD HH:mm:ss')
        }
        values.corps=values.corps.join(',')
        values.endValidDate=`${values.endValidDate} 23:59:59`
        const { code, message: msg } = await inputBWList(values)

        if (code == -2) {
          // 更改了敏感类型如加密方式，二次确认更改
          Modal.confirm({
            title: '确定更改吗',
            icon: <ExclamationCircleOutlined />,
            content: msg,
            okText: '确认',
            cancelText: '取消',
            onOk: async (close) => {
              const { code, message: msg } = await inputBWList({ ...values, ensured: true })
              if (code === '0') {
                message.success('操作成功')
              }
              close()
            },
          })
        }
        if (code == 0) {
          message.success('操作成功')
          resetDataSource()
          return true
        }
        // 不返回不会关闭弹框
      }}>
      <ProFormSelect
        valueEnum={webSite.map}
        name="corps"
        onChange={async (val) => {
          if (val.length == 0) {
            form?.setFieldsValue({
              listNo: '',
            })
            setListNo([])
            return
          }
          const { body } = await getInputListNo(val.join(','))
          for (const key in body) {
            if (Object.hasOwnProperty.call(body, key)) {
              const element = body[key]
              body[key] = `${key}(${element})`
            }
          }
          form?.setFieldsValue({
            listNo: '',
          })
          setListNo(body)
        }}
        fieldProps={{
          mode: 'multiple',
        }}
        label="站点"
        rules={[{ required: true, message: '请选择' }]}
      />
      <ProFormSelect
        valueEnum={useListNo}
        name="listNo"
        onChange={handleBwChange}
        label="名单库编号"
        rules={[{ required: true, message: '请选择' }]}
        fieldProps={{
          showSearch: true,
        }}
      />
      <ProFormDependency name={['listNo']}>
        {({ listNo }) => {
          if (listNo) {
            return (
              <>
                <Card title="基础维度" size="small">
                  <Row>
                    {state.baseDimension.map((item) => {
                      return (
                        <Col key={item.code} span={24}>
                          <ProFormText
                            labelCol={{ span: 8 }}
                            key={item.code}
                            name={['dimension', item.code]}
                            label={item.desc}
                          />
                        </Col>
                      )
                    })}
                  </Row>
                </Card>
                <Card title="扩展维度" size="small">
                  <Row>
                    {state.extDimension.map((item) => {
                      const { code } = item
                      if (code == 'riskScene' || code == 'bizLine') {
                        return (
                          <Col key={item.code} span={12}>
                            <ProFormSelect
                              placeholder={'请选择'}
                              {...paramLayout}
                              key={item.code}
                              name={['extDimension', item.code]}
                              label={item.desc}
                              fieldProps={{
                                options: bwEnumObj[code],
                              }}
                            />
                          </Col>
                        )
                      }
                      return (
                        <Col key={item.code} span={12}>
                          <ProFormText
                            {...paramLayout}
                            key={item.code}
                            name={['extDimension', item.code]}
                            label={item.desc}
                          />
                        </Col>
                      )
                    })}
                  </Row>
                </Card>
              </>
            )
          }
          return null
        }}
      </ProFormDependency>

      <ProFormSelect
        name="enType"
        tooltip="仅针对名单库身份证、手机号、邮箱维度"
        disabled
        label="加密类型"
        fieldProps={{
          options: enctyType,
        }}
      />
      <ProFormDatePicker
        name="startValidDate"
        label="生效日期"
        fieldProps={{
          format: 'YYYY-MM-DD',
          disabledDate: (currentDate) => {
            // 小于今天
            return currentDate && currentDate < moment().startOf('day')
          },
        }}
      />

      <ProFormDatePicker
        name="endValidDate"
        label={'有效期'}
        rules={[{ required: true, message: '请选择' }]}
        fieldProps={{
          renderExtraFooter: () => [
            <Tag
              key="date"
              color="blue"
              onClick={() => {
                form?.setFieldsValue({
                  endValidDate: moment().add(1, 'days'),
                })
              }}>
              一天
            </Tag>,
            <Tag
              key="month"
              color="blue"
              onClick={() => {
                form?.setFieldsValue({
                  endValidDate: moment().add(1, 'months'),
                })
              }}>
              一月
            </Tag>,
            <Tag
              key="quarters"
              color="blue"
              onClick={() => {
                form?.setFieldsValue({
                  endValidDate: moment().add(1, 'quarters'),
                })
              }}>
              一季
            </Tag>,
            <Tag
              key="year"
              color="blue"
              onClick={() => {
                form?.setFieldsValue({
                  endValidDate: moment().add(1, 'years'),
                })
              }}>
              一年
            </Tag>,
          ],
        }}
      />
      {state.showFlag && (
        <ProFormSelect
          name="flag"
          label="录入类型"
          fieldProps={{
            options: [
              { value: '1', label: '黑' },
              { value: '2', label: '白' },
            ],
          }}
        />
      )}

      <ProFormTextArea name="listHitDetail" label="录入描述" />
    </DrawerForm>
  )
}
