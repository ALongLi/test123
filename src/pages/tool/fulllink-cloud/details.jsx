import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import { CloseCircleOutlined, SmileOutlined } from '@ant-design/icons';
import React, { useRef, useState, useEffect } from 'react'
import ProForm, {
  ProFormCheckbox,
  ProFormText,
  ProFormSelect,
  ProFormList,
  ProFormTextArea,
  ProFormDigit,
  ProFormGroup
} from '@ant-design/pro-form'
import { withNavigation } from '@/components/BasePage'
import { saveFullLinkConfig, getDetail } from '@/services/fulllink-cloud'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'


const layoutWithLabel = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 10,
  },
}
const layout = {
  labelCol: {
    xs: { span: 4 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 18 },
    lg: { span: 22 },
  },
}

function Details({ goto, query, roles }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { ruleNo, type, ruleVersion } = query
  // console.log('123', configNo, type)
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const [details, setDetails] = useState({})

  useAsyncEffect(async () => {
    if (ruleNo) {
      let { code, body } = await getDetail(ruleNo, ruleVersion)
      if (code === '0') {
        // form.resetFields()
        const { eventPointConfigs } = body
        const newEventPointConfigs = eventPointConfigs.map(item => {
          return {
            ...item,
            startEventPoint: item?.startEventPoint || false,
            keyPaths: item?.keyPaths ? item?.keyPaths?.join('\n') : null
          }
        })
        form.setFieldsValue({
          ...body,
          eventPointConfigs: newEventPointConfigs
        })
        setDetails({
          ...body,
          eventPointConfigs: newEventPointConfigs
        })
      }
    }
  }, [ruleNo])

  /**
   * 保存
   */
  const submit = async (values) => {
    const { eventPointConfigs } = values
    type == 'edit' ? values['id'] = details?.id : null
    const newEventPointConfigs = eventPointConfigs.map(item => {
      return {
        ...item,
        startEventPoint: item?.startEventPoint || false,
        keyPaths: item?.keyPaths.trim().length != 0 ? item?.keyPaths?.split('\n') : []
      }
    })

    const { code, message: msg } = await saveFullLinkConfig({
      ...values,
      eventPointConfigs: newEventPointConfigs,
    })

    if (code == '0') {
      message.success(msg || '保存成功')
      goto('/tool/fulllink-cloud')
    }

  }

  //  /**
  //  * 保存并加入待发布清单
  //  */
  //  const submitAndPublish = async (publish = false) => {
  //   const values = await form.validateFields()
  //   const endAt = moment().format('YYYY-MM-DD HH:mm:ss')
  //   const startAt = moment(endAt).subtract(1, 'days').format('YYYY-MM-DD HH:mm:ss')
  //   const { body } = await testHis({
  //     configNo: values.fname,
  //     sceneType: 'Feature',
  //     startAt,
  //     endAt,
  //   })
  //   // 编辑状态下，24小时未进行测试
  //   if (!body?.length && type == 'edit') {
  //     //未进行测试
  //     Modal.confirm({
  //       title: publish ? '确认保存并加入待发布清单？' : '确认保存?',
  //       icon: <ExclamationCircleOutlined />,
  //       content: '特征并未进行测试验证，是否继续',
  //       okText: '确认',
  //       cancelText: '取消',
  //       onOk: async (close) => {
  //         submit(values, publish)
  //         close()
  //       },
  //     })
  //   } else {
  //     submit(values, publish)
  //   }
  // }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layoutWithLabel}
        layout="horizontal"
        labelAlign="right"
        labelWrap={true}
        submitter={false}
        onFinish={submit}
      >
        <Card title="基础信息">
          <ProFormText label="编号" name="configNo" disabled placeholder="编号自动生成" />
          <ProFormTextArea label="开量描述" name="configDesc" placeholder="请输入开量描述" disabled={type == 'view'} />
          <ProFormText disabled={type == 'view'} label="开量key值" name="keyDesc" placeholder="开量key值名称，uid" rules={[{ required: true, message: '请输入开量key值' }]} />
          <ProFormDigit label="每天开量数量" name="maxRunTimes" width='xs' disabled={type == 'view'} />
        </Card>

        <Card title="配置信息">
          <ProFormList
            name="eventPointConfigs"
            label=""
            min={1}
            rules={[{ required: true, message: '这是必填项' }]}
            copyIconProps={false}
            creatorButtonProps={{
              creatorButtonText: '添加接入点',
              style: { width: '200px' },
              disabled: type == 'view',
            }}
            deleteIconProps={{
              Icon: CloseCircleOutlined,
              tooltipText: '删除',
            }}
            {...layout}
          >
            <ProFormGroup key="group">
              <ProFormSelect width='md' showSearch rules={[{ required: true, message: '这是必填项' }]} name="eventPoint" label="接入点" valueEnum={eventPointSelectEnum} disabled={type == 'view'} />
              <ProFormCheckbox name="startEventPoint" label="起始接入点" disabled={type == 'view'} />
              <ProFormTextArea width='lg'  rules={[{ required: true, message: '这是必填项' }]} name="keyPaths" label="key值取值路径" placeholder='开量key值接入点下的取值路径，如eventBody.uid' disabled={type == 'view'} />
            </ProFormGroup>
          </ProFormList>
        </Card>

        <div className="details_footer">
          <Space size={'large'}>
            {/* <Button
              type="primary"
              onClick={() => {
                submitAndPublish(true)
              }}>
              保存并加入待发布清单
            </Button> */}
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/tool/fulllink-cloud')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

    </div>
  )
}

export default withNavigation(Details)