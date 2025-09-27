/*
 * @Author: Zhenwang Yang
 * @Date: 2022/12/29
 * @LastEditTime: 2022-12-29
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由-详情
 */
import { MyHocPage } from '@/components/BasePage'
import { DownDetails } from '@/services/common'
import { Button, Card, Col, Form, message, Modal, Row, Select, Space } from 'antd'
import { useRef, useState } from 'react'
import NewAndOr from '@/components/NewAndOr'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
import { getCompletionRuleDetail, saveCompletionRule } from '@/services/rule-completion'
import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature/index'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'
// import './index.less'
const FormItem = Form.Item
const { Option } = Select
const layout = {
  labelCol: {
    flex: '150px',
  },
  wrapperCol: {
    span: 10,
  },
}

function Index(props) {
  const {
    goto,
    query: { epNo, type, ruleNo, ruleVersion },
  } = props
  const andOrRef = useRef()

  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [form] = Form.useForm()
  const formRef = useRef()
  const featureAsyncRef = useRef()
  const [editableKeys, setEditableRowKeys] = useState([])
  const [details, setDetails] = useState({
    epNo,
  })
  const [scenes, setScenes] = useState({})

  useAsyncEffect(async () => {
    if (ruleNo) {
      let { body, code } = await getCompletionRuleDetail({
        ruleNo,
        ruleVersion,
      })
      // handleScenesInCp(body.epNos[0])
      if (code === '0') {
        const epNo = body.epNos[0] || []
        form.setFieldsValue({
          ...details,
          ...body,
          epNo: body.epNos[0],
          sceneCodes: body.sceneCodes || [],
        })
        setDetails({
          ...details,
          ...body,
        })

        const scenesRes = await getAllScenesInCpFun(epNo)
        setScenes(scenesRes)
      }
    }
  }, [])
  const handleScenesInCp = async (epNo) => {
    const res = await getAllScenesInCp({ epNo })
    const { body = [] } = res
    if (res.code == '0') {
      let newObj = {}
      body.forEach((item) => {
        newObj[item?.key] = item?.key + '-' + item?.value

        item.label = item.value
        item.value = item.key
      })
      console.log('newObj--', newObj)
      console.log('list--', body)
      setScenes({ list: body, map: newObj })
    }
  }

  /**
   * 提交
   */
  const onSubmit = async (vals) => {
    const andOrData = await andOrRef.current.getData()
    if (andOrData?.code !== '0') {
      Modal.error({
        title: '配置信息错误',
        content: <div>{andOrData?.message.join('\n\r')}</div>,
      })
      return
    }

    const originalData = await featureAsyncRef.current.getData()
    // 检测重复项逻辑
    const duplicates = []
    const seenKeys = new Map() // 使用Map记录首次出现位置
    const duplicateItems = []

    originalData.forEach((item, index) => {
      const uniqueKey = `${item.ruleNo}-${item.type}`
      if (seenKeys.has(uniqueKey)) {
        duplicates.push({
          ruleNo: item.ruleNo,
          type: item.type,
        })
        duplicateItems.push(uniqueKey)
      } else {
        seenKeys.set(uniqueKey, index)
      }
    })
    if (duplicates.length > 0) {
      // 显示重复项弹窗
      Modal.confirm({
        title: '发现重复特征/属性',
        width: 800,
        content: (
          <div>
            <p>共发现 {duplicates.length} 处重复项：</p>
            <div style={{ maxHeight: 400, overflow: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>特征/属性</th>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>类型</th>
                  </tr>
                </thead>
                <tbody>
                  {duplicates.map((dup, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #ddd', padding: 8 }}>{dup.ruleNo}</td>
                      <td style={{ border: '1px solid #ddd', padding: 8 }}>{dup.type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
        okText: '去重',
        cancelText: '取消',
        onOk: async () => {
          // 执行去重操作
          const isFinanceTenant = window.tenantAndDomain?.rsk_tenant_id === 'finance'
          const uniqueData = originalData
            .filter((item, index) => {
              const uniqueKey = `${item.ruleNo}-${item.type}`
              return !duplicateItems.includes(uniqueKey) || seenKeys.get(uniqueKey) === index
            })
            .map((item) =>
              isFinanceTenant && item.type === 'attribute'
                ? { ...item, multiLevelCategoryName: item.categoryName }
                : item
            )

          // 更新表格数据
          featureAsyncRef.current.setData(uniqueData)
        },
      })
      return
    }

    await handleSubmit({
      ...details,
      ...vals,
      epNos: [vals.epNo],
      conditionExpression: andOrData?.graphJSON, // 配置信息条件配置提交
      rules: originalData,
    })
  }

  const handleSubmit = replaceAndOrSubmit(async (params, replaceStr) => {
    if (replaceStr) {
      setDetails({
        ...details,
        conditionExpression: replaceStr,
      })

      return false
    }
    // 无重复直接提交
    let res = await saveCompletionRule(params)
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/completion/rule')
    } else if (res.code == '-4') {
      Modal.confirm({
        title: '导入校验不通过',
        content: (
          <div>
            <span>{`总条数:${res.body.totalCnt}，校验成功:${res.body.successCnt}`}</span>
            <div>
              查看错误信息:
              <a
                onClick={() => {
                  DownDetails({ fileId: res.body.fileId })
                }}>
                下载
              </a>
            </div>
          </div>
        ),
        okText: '移除失败的属性/特征',
        cancelText: '关闭',
        onOk: async () => {
          const currentData = (await featureAsyncRef.current.getData()) || []
          // 失败特征/属性集合（ruleNo+type作为唯一标识）
          const failedFeatures = new Set(
            res.body.resultList
              .filter((item) => !item.success)
              .map((item) => `${item.rowData[1]}-${item.rowData[2]}`)
          )

          // 处理数据：过滤 + 条件转换
          const isFinanceTenant = window.tenantAndDomain?.rsk_tenant_id === 'finance'
          const newList = currentData
            .filter((item) => !failedFeatures.has(`${item.ruleNo}-${item.type}`))
            .map((item) =>
              isFinanceTenant && item.type === 'attribute'
                ? { ...item, multiLevelCategoryName: item.categoryName }
                : item
            )

          featureAsyncRef.current.setData(newList)
          message.success('已移除失败的属性/特征')
          Modal.destroyAll()
        },
      })
    } else {
      Modal.error({
        title: '系统异常',
        content: res.message,
      })
    }
  })
  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    let scenesListEnum = {}
    let defaultValue = []
    if (res.code === '0') {
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
      // setScenesList({
      //   scenesListEnum,
      //   defaultValue,
      // })
    }
    return {
      scenesListEnum,
      defaultValue,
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
        onFinish={onSubmit}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <FormItem label="CP点:" name="epNo" rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type === 'view' || type === 'edit'}
                  onChange={async (value) => {
                    // const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    const scenes = await getAllScenesInCpFun(value)
                    setScenes(scenes)
                    form.setFieldsValue({
                      sceneCodes: undefined,
                    })
                    // console.log("list--",list,map)
                    // setScenes({list,map})
                  }}
                  // disabled={epNo}
                >
                  {eventPointSelect?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="sceneCodes"
                valueEnum={scenes.scenesListEnum}
                allowClear={false}
                label="场景"
                mode="multiple"
                placeholder="不选默认全部"
                multiple
                // rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="desc"
                allowClear={false}
                label="描述"
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormTextArea name="remark" allowClear={false} label="备注" />
            </Col>
          </Row>
        </Card>

        <Card title="配置信息" name="conditionExpression">
          <NewAndOr
            andOrRef={andOrRef}
            data={details?.conditionExpression || ''}
            configNo={ruleNo}
            configVersion={ruleVersion}
            configType="COMPLETION_RULE"
            highlightID={[]}
          />
        </Card>
        <EditTableContractFeature
          title="补齐特征与属性"
          tableRef={featureAsyncRef}
          // dataSource={featureAsync.feature}
          // setDataSource={(value) => {
          //   setFeatureAsync({ ...featureAsync, feature: value })
          // }}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys(val)
          }}
          featureInfos={details?.rules}
          // featureInfos={ {
          //   [workDomain]: {
          //     features: [],
          //   },
          // }}
          editableKeys={editableKeys}
          // features={details.features}
        />

        {type === 'edit' && (
          <Card>
            <Row gutter={16}>
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            </Row>
          </Card>
        )}
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/strategy-manage/completion/rule')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}
export default MyHocPage(Index)
