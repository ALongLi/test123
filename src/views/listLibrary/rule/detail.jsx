import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, message, notification, Modal } from 'antd'
import ProForm, { ProFormText, ProFormSelect, ProFormTextArea, ProFormDependency } from '@ant-design/pro-form'
import { CodeEditor } from '@/components/CodeEditor'
import { useAsyncEffect, useLockFn } from 'ahooks'
import AuthWrapper from '@/components/AuthWrapper'
import { convertListToMap } from '@/utils/common'
import { getViewDetailByVersion, auditAndEnable, saveRule, ruleCompile } from '@/services/bwlist/rule'
import { useSearchParams } from 'react-router-dom'
import './detail.scss'

const FormItem = Form.Item
const layout = {
  labelCol: {
    // span: 2,
    flex: '125px',
  },
  wrapperCol: {
    span: 10,
  },
}
const scriptLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 15,
  },
}

const detail = ({ allEnumObj, goto, type }) => {
  const { listNos, listNoMap, validityUnits, statusList } = allEnumObj
  const listNoEnum = {}
  listNos?.map(item => listNoEnum[item] = item + '-' + listNoMap[item])
  const validityUnitsEnum = convertListToMap('code', 'name', validityUnits)

  const [form] = Form.useForm()
  const formRef = useRef()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')

  const [details, setDetails] = useState({})

  useAsyncEffect(async () => {
    if (id) {
      let { code, body, message: msg } = await getViewDetailByVersion({ id })
      if (code == '0') {
        form.setFieldsValue({
          ...body?.ruleHistory,
          scriptBody: body?.ruleHistory?.ruleContent,
          validityUnit: body?.ruleHistory?.validityUnit + '', //后端传的枚举中是string，这里将数字转为string
        })
        const newHistories = body?.histories?.map(item => {
          return {
            comment: item?.comment || '',
            scriptBody: item?.ruleContent || '',
            updateAt: item?.datachangeLasttime || '',
            updateUserName: item?.updateUserName || '',
            version: item?.ruleVersion || '',
          }
        })
        setDetails({
          ...body?.ruleHistory,
          historyList: newHistories,
          scriptBody: body?.ruleHistory?.ruleContent
        })
      } else {
        message.info(msg)
      }
    }
  }, [])

  /**
  * 保存 useLockFn禁用提交按钮以防止多次提交
  * @param {Object} values
  */
  const submit = useLockFn(async (values) => {
    const { code, message: msg } = await saveRule(values)
    if (code === '0') {
      message.success('保存成功')
      goto('/bwlist/ruleConfig')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: msg,
        duration: 5,
        key: 'error',
      })
    }


  })

  /**
   *
   * @param {String} editorVal  编辑器输入得内容
   */
  const onTest = async (editorVal) => {
  }
  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    let { listNo } = await formRef.current.validateFields(['listNo'])
    const { code, message: msg } = await ruleCompile({
      listNo,
      scriptBody: editorVal
    })
    code == '0' ? message.success(msg || '编译成功') : message.info(msg || '编译失败')

  }



  return (
    <div className='rule-config-container'>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
        }}
      >
        <Card title="基础信息">
          <ProFormText
            name="ruleNo"
            label="配置编号"
            disabled={type == 'edit'}
            placeholder='不填则系统默认生成'
          />
          <ProFormSelect showSearch name="listNo" label="名单库编号" disabled={type == 'edit'} valueEnum={listNoEnum} rules={[{ required: true, message: '请选择' }]} />
          <FormItem name='validate' className='validate-container'>
            <Space className='validity-container'>
              <ProFormDependency name={['validityUnit']}>
                {({ validityUnit }) => {
                  if (validityUnit == '0') {
                    formRef.current.resetFields(['validity'])
                  }
                  return <ProFormText labelCol={{ flex: '125px' }} label='有效期' rules={[validityUnit != '0' ?{ required: true, message: '请输入' }:{required: false}]} name="validity" disabled={validityUnit == '0'} />
                }}
              </ProFormDependency>
              <ProFormSelect name='validityUnit' placeholder='请选择' valueEnum={validityUnitsEnum} rules={[{ required: true, message: '请选择' }]} />
            </Space>
          </FormItem>
          <ProFormTextArea name='ruleDesc' label='配置描述' rules={[{ required: true, message: '请输入' }]} />
        </Card>

        <Card title="配置信息">
          <ProForm.Item
            label="配置信息:"
            name="scriptBody"
            {...scriptLayout}
            wrapperCol={{
              span: 22,
            }}>
            <CodeEditor
              side={false}
              originalScript={details?.scriptBody}
              historyList={details?.historyList}
              isTestBtnShow={false}
              onCompile={onCompile}></CodeEditor>
          </ProForm.Item>
        </Card>

        {id && <Card title='其他信息'>
          <ProFormTextArea name='comment' label='变更描述' rules={[{ required: true, message: '请输入变更描述' }]} />
        </Card>}


        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && (
              <AuthWrapper auth={['list_rule:edit', 'B00000203']}>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
              </AuthWrapper>
            )}
            <Button
              onClick={() => {
                goto('/bwlist/ruleConfig')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div >
  );
}

export default detail