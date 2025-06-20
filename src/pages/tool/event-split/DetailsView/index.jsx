import { Expression } from '@/components'
import { withNavigation } from '@/components/BasePage'
import CommonHistoryList from '@/components/CommonHistoryList'
import { getEventSplitDetail } from '@/services/event-split'
import { convertStrToExpression } from '@/utils/expression'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProForm, {
  ProFormDependency,
  ProFormGroup,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Input, Space } from 'antd'
import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const layout = {
  labelCol: {
    flex: '200px',
  },
  wrapperCol: {
    span: 10,
  },
}

const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const DetailsView = ({ query }) => {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const navigate = useNavigate()
  const formRef = useRef()

  const { ruleNo, ruleVersion, type } = query
  const actionRef = useRef()
  const [details, setDetails] = useState({})

  useAsyncEffect(async () => {
    const { body } = await getEventSplitDetail({
      configNo: ruleNo,
      version: ruleVersion,
    })

    setDetails(body)
    const condition = convertStrToExpression(body?.condition)
    formRef.current?.setFieldsValue({
      ...body,
      condition,
      condition_expr: condition.expr,
      condition_condition: condition.conditions,
      resultMergeFields: body?.resultMergeFields?.map((v) => ({ value: v })) || [],
    })
  }, [])

  return (
    <div className="con-bg">
      <ProForm
        formRef={formRef}
        {...layout}
        // readonly
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        // onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          condition: convertStrToExpression(details?.condition),
        }}>
        <Card title="基本信息" bordered={false}>
          <ProDescriptions
            actionRef={actionRef}
            labelStyle={{
              width: '120px',
              justifyContent: 'flex-end',
            }}
            dataSource={details}
            column={1}
            columns={[
              {
                title: '接入点',
                dataIndex: 'epNo',
                copyable: true,
              },
              {
                title: '配置名称',
                dataIndex: 'configNo',
                ellipsis: true,
              },
              {
                title: '优先级',
                dataIndex: 'priority',
                // valueType: 'select',
              },

              {
                title: '备注信息',
                dataIndex: 'remark',
              },
              // {
              //   title: '变更描述',
              //   dataIndex: 'comment',
              // },
            ]}>
            {/* <ProDescriptions.Item dataIndex="scriptBody" label="脚本信息" valueType="code">

        </ProDescriptions.Item> */}
          </ProDescriptions>
        </Card>
        <Card title="拆分条件">
          <ProForm.Item name="condition" {...formItemLayout}>
            <Expression title="" name="condition" type={'view'} />
          </ProForm.Item>
        </Card>

        <Card title="拆分字段映射配置">
          <ProFormSelect
            name="splitType"
            label="拆分逻辑"
            valueEnum={{
              dynamic_split: '动态拆分(需指定拆分list)',
              // 3: '拆固定数量',
            }}
            rules={[{ required: true, message: '请选择' }]}></ProFormSelect>

          <ProFormText
            name="splitFieldPath"
            label="拆分字段取值(需为list)"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          />

          <ProFormList
            name="splitFieldMapping"
            label="映射配置"
            // rules={[{ required: true, message: '这是必填项' }]}
            copyIconProps={false}
            creatorButtonProps={false}
            deleteIconProps={false}
            // {...layout}
          >
            <ProFormGroup key="group">
              <ProFormText
                name="sourceFieldPath"
                label="原始请求路径"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
              <ProFormText
                name="targetFieldPath"
                label="拆分后路径"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </ProFormGroup>
          </ProFormList>
          {/* <ProFormText
            name="splitPrimaryKey"
            label="拆分后结果唯一标记位"
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          /> */}

          <ProFormSelect
            name="resultMergeType"
            label="返回结果明细"
            fieldProps={{
              options: [
                {
                  label: '不返回',
                  value: 0,
                },
                {
                  label: '默认返回list(MAP)',
                  value: 1,
                },
                {
                  label: '指定返回路径(list拼接)',
                  value: 2,
                },
              ],
            }}
            rules={[{ required: true, message: '请选择' }]}></ProFormSelect>

          <ProFormDependency name={['resultMergeType']}>
            {({ resultMergeType }) => {
              if (resultMergeType == '1') {
                return (
                  <>
                    <ProFormText
                      name="resultMergePrimaryKey"
                      label="拆分后结果唯一标记位"
                      placeholder=""
                      rules={[{ required: true, message: '不能为空' }]}
                    />
                  </>
                )
              } else if (resultMergeType == '2') {
                return (
                  <>
                    <ProFormText
                      name="resultMergePath"
                      label="指定返回路径(list拼接)"
                      placeholder=""
                      rules={[{ required: true, message: '不能为空' }]}
                    />
                  </>
                )
              }
            }}
          </ProFormDependency>
        </Card>
      </ProForm>
      <CommonHistoryList
        historyType="EVENT_SPLIT_CONFIG"
        ruleNo={details?.configNo}
        editAuth={isCanOption(roles, ['B00000317'])}
      />
      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              navigate('/tool/event-split')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default withNavigation(DetailsView)
