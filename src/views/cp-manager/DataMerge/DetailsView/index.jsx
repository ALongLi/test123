/*
 * @Author: zhenwangYang
 * @Date: 2023-1-9
 * @LastEditTime: 2023-4-20
 * @LastEditors: zhenwangYang
 * @Description: 数据合并
 */
import React, { useState, useRef } from 'react'
import { Form, Card, Select } from 'antd'
import FormReleva from '../../Components/FormReleva'
import { connect } from 'react-redux'
import { getSaveSelectOption } from '@/services/cp-manager/data-merge'
import { useAsyncEffect } from 'ahooks'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import './index.scss'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 20,
  },
}
const { Option } = Select

export const defaultOption = {
  fields: [],
  scenes: [],
  relatedActions: [],
}
const Details = (props) => {
  const { details, eventPointSelect, type, goto, roles, ruleNo, ruleVersion } = props
  const [form] = Form.useForm()
  const myGraphRef = useRef()
  // 缓存-数据合并
  // 数据合并配置保存页面下拉
  const [inputDataSource, setInputDataSource] = useState(defaultOption)
  /**
   * 接入点变化
   */
  useAsyncEffect(async () => {
    if (details?.epNo) {
      await getSaveSelectOptionFun(details?.epNo)
    }
  }, [])
  const getSaveSelectOptionFun = async (epNo) => {
    let res = await getSaveSelectOption({
      epNo,
    })
    if (res.code === '0') {
      const fields =
        res.body?.fields?.map((item) => {
          return {
            value: item?.value,
            label: `${item?.label}|${item?.value}`,
            dataType: item?.fieldDataType,
          }
        }) || []
      const scenes =
        res?.body?.scenes?.map((item) => {
          return {
            label: `${item?.key}-${item?.label}`,
            value: item?.key,
          }
        }) || []
      const relatedActions =
        res?.body?.relatedActions?.map((item) => {
          return {
            label: `${item?.key}-${item?.label}`,
            value: item?.key,
          }
        }) || []
      setInputDataSource({
        fields,
        scenes,
        relatedActions,
      })
      setInputDataSource({
        fields,
        scenes,
        relatedActions,
      })
    }
  }
  return (
    <div className="cpDetails">
      <Form
        form={form}
        {...layout}
        initialValues={{
          ...details,
        }}>
        <Card title="基本信息">
          <FormItem label="CP点" name="epNo" rules={[{ required: true, message: '请选择CP点' }]}>
            <Select
              style={{ width: 400 }}
              placeholder="请选择"
              showSearch
              disabled={type === 'view'}>
              {eventPointSelect.map((item) => {
                return (
                  <Option key={item.key} value={item.key}>
                    {item.value}
                  </Option>
                )
              })}
            </Select>
          </FormItem>
        </Card>
        <FormReleva
          type={type}
          title="缓存-数据合并"
          inputDataSource={inputDataSource}
          goto={goto}
          details={details}
          ruleNo={ruleNo}
          ruleVersion={ruleVersion}
          form={form}
          myGraphRef={myGraphRef}></FormReleva>
      </Form>
      <div>
        <CommonHistoryList
          historyType="NSE_MERGE_DATA"
          ruleNo={details?.mergeDataNo}
          editAuth={isCanOption(roles, ['nse_merge_data:edit','B00000026'])}
        />
      </div>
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
