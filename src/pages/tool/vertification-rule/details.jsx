import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import ProForm, { ProFormSwitch, ProFormText, ProFormSelect, ProFormList } from '@ant-design/pro-form'
import { publishTypeEnum } from '@/config/vertificationRule'
import { withNavigation } from '@/components/BasePage'
import { getSelect, updateConfig, addConfig, getConfigDetail } from '@/services/vertification-rule'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function Details({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { ruleNo, type } = query
  const [applyScopeData, setApplyScopeData] = useState({})
  const [curApplyScope, setCurApplyScope] = useState('nse')

  useEffect(() => {
    (async function fetchData() {
      const { body: resNse } = await getSelect({ source: 'nse' })
      const { body: resAntifruad } = await getSelect({ source: 'antifraud' })
      setApplyScopeData({ 'nse': resNse, 'antifraud': resAntifruad })
    })()
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    values.blacklist = values?.blacklist?.map(item => item?.blacklistItem) || []
    values.whitelist = values?.whitelist?.map(item => item?.whitelistItem) || []
    // 去重
    values.blacklist = Array.from(new Set(values.blacklist))
    values.whitelist = Array.from(new Set(values.whitelist))
    // 黑白名单不能重复
    let getData = true
    values?.whitelist?.length != 0 && values?.blacklist?.length != 0 ? values?.whitelist?.some(item => {
      if (values.blacklist.includes(item)) {
        getData = false
        message.error('黑白名单存在重复')
        return true
      }
    }) : null
    if (getData == true) {
      const { code, message: msg } = ruleNo ? await updateConfig({ ...values, ruleNo }) : await addConfig(values)
      if (code === '0') {
        message.success(msg)
        goto(`/tool/vertification-rule`)
      } else {
        message.success(msg)
      }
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
        request={
          ruleNo ? async () => {
            const res = await getConfigDetail({ ruleNo })
            res.body.blacklist = res?.body?.blacklist.map(item => ({ blacklistItem: item }))
            res.body.whitelist = res?.body?.whitelist.map(item => ({ whitelistItem: item }))
            return res.body
          } : {}
        }>
        <Card title="脚本配置详情">
          <ProFormSelect
            label="来源"
            width="md"
            name="source"
            valueEnum={publishTypeEnum.list}
            onChange={(value) => {
              formRef?.current?.resetFields(["applyScope"])
              setCurApplyScope(value)
            }}
            disabled={type == 'view'}
            rules={[{ required: true, message: '这是必填项' }]}
          />

          <ProFormSelect
            label="应用范围"
            width="md"
            name="applyScope"
            options={applyScopeData[curApplyScope]}
            disabled={type == 'view'}
            rules={[{ required: true, message: '这是必填项' }]}
          />

          <ProFormSwitch
            name="enable"
            label="是否启用"
            rules={[{ required: true, message: '这是必填项' }]}
            disabled={type == 'view'}
            initialValue={ruleNo ? '' : true}
          />

          <ProFormList
            name="whitelist"
            label="白名单"
            creatorButtonProps={{
              position: 'bottom',
              creatorButtonText: '添加一行数据',
              disabled: type == 'view'
            }}>
            {() => {
              return (
                <>
                  <ProFormText
                    width="xl"
                    name="whitelistItem"
                    disabled={type == 'view'}
                    rules={[{ required: true, message: '这是必填项' }]}
                  />
                </>
              );
            }}
          </ProFormList>

          <ProFormList
            name="blacklist"
            label="黑名单"
            creatorButtonProps={{
              position: 'bottom',
              creatorButtonText: '添加一行数据',
              disabled: type == 'view'
            }}>
            {() => {
              return (
                <>
                  <ProFormText
                    width="xl"
                    name="blacklistItem"
                    disabled={type == 'view'}
                    rules={[{ required: true, message: '这是必填项' }]}
                  />
                </>
              );
            }}
          </ProFormList>
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && <Button type="primary" htmlType="submit">
              保存
            </Button>}
            <Button
              onClick={() => {
                goto('/tool/vertification-rule')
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
