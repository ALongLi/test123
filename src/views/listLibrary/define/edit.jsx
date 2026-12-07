import {
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  message,
  Row,
  Select,
  Space,
  Tag,
  Modal,
  Radio,
  Tooltip,
} from 'antd'
import React, { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { QuestionCircleOutlined } from '@ant-design/icons'
import ProForm, {
  ProFormDependency,
  ProFormSelect,
  ProFormSwitch,
  ProFormText,
  ProFormCheckbox,
} from '@ant-design/pro-form'

// import './index.scss'

import { useAsyncEffect, useSetState } from 'ahooks'
import { enctyType, splitType } from './Enum'
import {
  addBWList,
  editBWList,
  getLocalField2,
  getOriginNameList,
  getQuery2Local,
  getQueryDimension,
} from '@/services/bwlist'
import { EditableProTable } from '@ant-design/pro-table'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import MultiDemension from '../component/MultiDimension'
import { useRouteLoaderData } from 'react-router-dom'
import './edit.scss'
import { uniqBy } from 'lodash-es'
import { cloneDeep } from 'lodash-es'
// import { useSearchParams } from 'react-router-dom'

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

const customLayout = {
  labelCol: {
    flex: '125px',
  },
  wrapperCol: {
    span: 16,
  },
}
const { Option } = Select
function Edit({ sourceList, goto, bwEnumObj, scenesFileds, type, listItem }) {
  console.log('sourceList', sourceList, listItem)
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const tenantDomain = useRouteLoaderData('root-layout')
  const [form] = Form.useForm()
  const formRef = useRef()
  const actionRef = useRef()

  const multiRef = useRef()
  const query2LocalRef = useRef()
  const bwLibTypeRef = useRef('local')

  const [details, setDetails] = useSetState({
    originNameList: [],
    dimensionList: [],
    // source: '1',
    enType: 'sd',
    enabled: true,
    listName: '',
    listNo: '',
    split: '',
    // rwProxy: 0,
    corps: ['CTRIP'],
    external: false,
    ...listItem,
    // multi: listItem.multi == true ? 'multi' : 'single',
    rwProxy: Number(listItem.rwProxy || 0),
    source: type ? '' + listItem.sourceId : '',
    originListNo: type ? listItem.originName : '',
    riskScene: listItem?.riskScene,
  })
  // const [dimenType, setDimenType] = useState(() => {
  //   return listItem.multi == true ? 'multi' : 'single'
  // })
  const [localDimension, setLocalDimension] = useState(() => [])
  const [localDimensionMap, setLocalDimensionMap] = useState(() => [])
  const [baseDimension, setBaseDimension] = useState(() => [])
  const [extDimension, setExtDimension] = useState(() => [
    {
      code: 'orderId',
      label: 'orderId(订单号)',
      value: listItem['orderId'],
    },
    {
      code: 'eventId',
      label: 'eventId(事件来源)',

      value: listItem['eventId'],
    },
    {
      code: 'riskLevel',
      label: 'riskLevel(风险等级)',

      value: listItem['riskLevel'],
    },
    // {
    //   code: 'riskScene',
    //   label: 'riskScene(风险场景)',
    //   value: listItem['riskScene'],
    // },
    {
      code: 'bizLine',
      label: 'bizLine(业务线)',
      value: listItem['bizLine'],
    },
    {
      code: 'riskLabel',
      label: 'riskLabel(风险标签)',
      value: listItem['riskLabel'],
    },
    // {
    //   code: 'defineFrom',
    //   label: 'defineFrom(定性来源)',
    //   value: listItem['defineFrom'],
    // },
  ])
  const [editableKeys, setEditableRowKeys] = useState(() => ['alli'])
  const [extEditableKeys, setExtEditableKeys] = useState(() =>
    extDimension.map((item) => item.code)
  )
  const [multiDime, setMultiDime] = useState(listItem.multi || false)
  // scenesFileds
  useAsyncEffect(async () => {
    const { body } = await getLocalField2()

    setLocalDimensionMap(cloneDeep(body))
    const result = {}
    for (const key in body) {
      if (Object.hasOwnProperty.call(body, key)) {
        const element = body[key]
        result[key] = `${key}(${element})`
      }
    }
    setLocalDimension(result)
    const res = await getQuery2Local()
    query2LocalRef.current = res.body || {}
    // actionRef.current?.addEditRecord?.({
    //   value: Date.now().toString(),
    //   flag: '',
    // })
    if (type) {
      const { sourceId, originName, dimensionNew } = listItem
      getDataBySource(sourceId, originName, dimensionNew)
    }
    // }
  }, [])

  const getDataBySource = async (sourceId, originName = '', dimensionNew = []) => {
    Promise.all([getOriginNameList(sourceId), getQueryDimension(sourceId, originName)]).then(
      ([originRes, dimensionRes]) => {
        const { body, code } = originRes
        const { body: dimensionBody } = dimensionRes

        bwLibTypeRef.current = '' + sourceId
        // if (code == -1) {
        //   bwLibTypeRef.current = 'local'
        //   // message.error('获取原始名单库失败') 本地名单库
        // } else {
        //   bwLibTypeRef.current = 'origin'
        // }

        const dimensionList = dimensionMap2List(dimensionBody, dimensionNew)
        for (const key in body || {}) {
          if (Object.hasOwnProperty.call(body, key)) {
            const element = body[key]
            body[key] = `${key}(${element})`
          }
        }
        console.log('body---', body, dimensionBody)
        setDetails({
          originNameList: body || [],
          dimensionList: dimensionList || [],
        })
        if (['5', '6', '8'].includes('' + sourceId)) {
          setBaseDimension(dimensionList || [])
          form.setFieldsValue({
            propertyOptions: dimensionList,
          })
          setEditableRowKeys(dimensionList.map((item) => item.value))
        } else {
          // const dimensionList = dimensionNew.map((item) => ({
          //   ...item,
          //   value: item.localCode,
          // }))
          const filterList = dimensionList.filter((item) => item.newCode)
          if (dimensionNew.length > 0) {
            const dimensionList = dimensionNew.map((item) => ({
              ...item,
              value: item.localCode,
            }))
            setBaseDimension(dimensionList || [])
            form.setFieldsValue({
              propertyOptions: dimensionList,
            })
            setEditableRowKeys(dimensionList.map((item) => item.value))
          } else {
            const list = [
              {
                value: Date.now().toString(),
                flag: '',
              },
            ]
            setBaseDimension(list || [])
            form.setFieldsValue({
              propertyOptions: list,
            })
            setEditableRowKeys(list.map((item) => item.value))
          }

          // setBaseDimension(dimensionList || [])
          // form.setFieldsValue({
          //   propertyOptions: dimensionList,
          // })
          // setEditableRowKeys(dimensionList.map((item) => item.value))
        }
      }
    )
  }
  // const RiskFormSelect = ({ value, onChange,flag }) => {
  //   return (
  //     <Row align="middle">
  //       <Col span={20}>
  //       <ProFormSelect
  //         // name="createOriginListNo"
  //         disabled
  //         value={value}
  //         onChange={onChange}
  //         rules={[{ required: true, message: '请选择' }]}
  //         fieldProps={{
  //           options: baseDimension,
  //         }}
  //       />
  //       </Col>
  //       <Col span={4}>
  //       {
  //         flag&&   <Tag color="#3b5999">
  //         固定值
  //       </Tag>
  //       }
  //       </Col>
  //     </Row>
  //   )
  // }
  const setMultiStatus = () => {
    const multiVal = formRef.current.getFieldValue('multi')
    console.log('multiVal000', multiVal)
    if (multiVal) {
      console.log('multiVal111', multiVal)
      setMultiDime(true)
    } else {
      console.log('multiVal222', multiVal)
      setMultiDime(false)
    }
  }
  const propertyCols = [
    {
      title: '查询维度',
      dataIndex: 'newCode',
      renderFormItem: ({ entry }) => {
        let { flag } = entry
        if (flag == '') {
          flag = 'default'
        }
        return (
          <ProFormSelect
            rules={[{ required: true, message: '请选择' }]}
            valueEnum={scenesFileds[flag]}
            fieldProps={{
              showSearch: true,
            }}
          />
        )
      },
    },

    {
      title: '本地维度',
      dataIndex: 'localCode',
      renderFormItem: ({ entry }) => {
        let { flag, localCode } = entry
        return localDimension[localCode]
        // return (
        //   <ProFormSelect
        //     rules={[{ required: true, message: '请选择' }]}
        //     valueEnum={localDimension}
        //     value={localCode}
        //     defaultValue={localCode}
        //     fieldProps={{
        //       showSearch:true
        //     }}

        //     disabled={flag}
        //   />
        // )
      },
    },
    ['5', '6', '8'].includes(bwLibTypeRef.current)
      ? {
        title: ['5', '6', '8'].includes(bwLibTypeRef.current) ? '原始维度' : '本地维度',
        dataIndex: 'label',
        editable: false,
        render: (text, { flag }) => (flag ? <Tag color="#3b5999">{text}</Tag> : text),
      }
      : null,
  ].filter(Boolean)

  const extDimensionCols = [
    {
      title: '数据字段',
      dataIndex: 'label',
      editable: false,
    },
    {
      title: '默认值',
      dataIndex: 'value',
      renderFormItem: ({ entry }, { defaultRender }) => {
        const { code } = entry
        if (code == 'riskScene' || code == 'bizLine' || code == 'riskLabel') {
          return (
            <ProFormSelect
              placeholder={'请选择'}
              fieldProps={{
                options: bwEnumObj[code],
              }}
            />
          )
        } else {
          return defaultRender()
        }
      },
    },
  ]

  const dimensionMap2List = (dimensionBody, dimensionNew = []) => {
    return Object.keys(dimensionBody || {})
      .map((sourceFiledKey) => {
        const flag = dimensionBody[sourceFiledKey].flag || ''
        const matchItem = dimensionNew.find((item) => item.originCode === sourceFiledKey)
        const item = {
          value: sourceFiledKey,
          flag,
          originCode: sourceFiledKey,
          newCode: matchItem?.newCode || '',
          localCode: matchItem?.localCode || '',
          originDesc: dimensionBody[sourceFiledKey].desc,
          // dataField: sourceFiledKey,
          label: `${sourceFiledKey}(${dimensionBody[sourceFiledKey].desc})`,
          // dataFidleName: dimensionBody[sourceFiledKey].desc,
        }
        return item
      })
      .sort((a, b) => b.newCode.localeCompare(a.newCode))
  }
  // const onChange = (e) => {
  //   const value = e.target.value
  //   setDimenType(value)
  // }
  const renderDimen = () => {
    return (
      <FormItem label="维度配置:" {...customLayout} name="propertyOptions">
        <EditableProTable
          rowKey="value"
          // controlled={true}
          actionRef={actionRef}
          columns={propertyCols}
          value={baseDimension}
          onChange={setBaseDimension}
          recordCreatorProps={
            ['5', '6', '8'].includes(bwLibTypeRef.current)
              ? false
              : {
                newRecordType: 'dataSource',
                record: () => ({
                  value: Date.now().toString(),
                  flag: '',
                }),
              }
          }
          //  name="table"
          size="small"
          scroll={{ y: 300 }}
          editable={{
            type: 'multiple',
            editableKeys,

            onChange: setEditableRowKeys,
            onValuesChange: (record, recordList) => {
              recordList.forEach((item) => {
                item.localCode = item.flag ? '' : query2LocalRef.current[item.newCode]
              })
              setBaseDimension(recordList)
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
    )
    // if (dimenType == 'single') {
    //   return (
    //     <FormItem label="维度配置:" {...customLayout} name="propertyOptions">
    //       <EditableProTable
    //         rowKey="value"
    //         // controlled={true}
    //         columns={propertyCols}
    //         value={baseDimension}
    //         onChange={setBaseDimension}
    //         recordCreatorProps={false}
    //         //  name="table"
    //         size="small"
    //         scroll={{ y: 300 }}
    //         editable={{
    //           type: 'multiple',
    //           editableKeys,

    //           onChange: setEditableRowKeys,
    //           onValuesChange: (record, recordList) => {
    //             recordList.forEach((item) => {
    //               item.localCode = item.flag ? '' : query2LocalRef.current[item.newCode]
    //             })
    //             setBaseDimension(recordList)
    //             form.setFieldsValue({
    //               propertyOptions: recordList,
    //             })
    //           },
    //           actionRender: (row, config, defaultDoms) => {
    //             return [defaultDoms.delete]
    //             // 实时保存
    //             // return [defaultDom.save, defaultDom.delete, defaultDom.cancel]
    //             // return [defaultDom.save, defaultDom.delete]
    //           },
    //         }}
    //       />
    //     </FormItem>
    //   )
    // }
    // else if (dimenType == 'multi') {
    //   const dimensionList = []
    //   for (var item in scenesFileds['default']) {
    //     dimensionList.push({ label: scenesFileds['default'][item], value: item })
    //   }
    //   return (
    //     <FormItem label="复合维度" {...customLayout}>
    //       <MultiDemension
    //         dimensionList={{ map: scenesFileds['default'], list: dimensionList }}
    //         multiRef={multiRef}
    //         dimensionNew={listItem.dimensionNew}
    //         query2Local={query2LocalRef.current}
    //         localDimension={localDimension}
    //       />
    //     </FormItem>
    //   )
    // }
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('提交的value---', values)
    const { propertyOptions, extDimension, rwProxy, ...rest } = values
    const extDimensionMap = Object.fromEntries(extDimension.map(({ code, value }) => [code, value]))
    let params = {
      ...rest,
      id: listItem?.id || '',
      ...extDimensionMap,
      rwProxy: 0,
    }
    if (type == 'edit') {
      //编辑时加下listNo
      params.listNo = listItem.listNo
    }
    if (rwProxy) {
      params.rwProxy = Number(rwProxy)
    }
    // 维度提交 全部按照单维度的形式提交  后面根据复合维度是否勾选进行拼接
    console.log('propertyOptions---', propertyOptions)
    const queryDimension = propertyOptions.filter((item) => item.newCode)
    const flagItem = queryDimension?.filter(({ flag }) => flag)?.[0]
    const flag = flagItem?.flag ? flagItem?.newCode : ''

    if (flag) {
      params.expression = flag
    }
    if (['5', '6', '8'].includes(rest.source)) {
      const newQueryDimension = queryDimension.map((item) => {
        const matches = item.label.match(/\(([^)]+)\)/) // 使用正则表达式匹配括号内的内容
        const originDesc = matches ? matches[1] : '' // 取匹配到的括号内的内容作为localDesc的值
        return {
          ...item,
          localDesc: localDimensionMap[item.localCode],
          originDesc,
        }
      })

      console.log('queryDimension---', queryDimension, newQueryDimension)
      params['queryDimension'] = newQueryDimension
    } else {
      const newQueryDimension = uniqBy(queryDimension, 'newCode').map((item) => {
        return {
          ...item,
          value: item.localCode,
          originCode: item.localCode,

          localDesc: localDimensionMap[item.localCode],
          originDesc: localDimensionMap[item.localCode],
        }
      })

      console.log('queryDimension---', queryDimension, newQueryDimension)
      params['queryDimension'] = newQueryDimension
    }
    // if (multi == 'single') {
    //   const queryDimension = propertyOptions.filter((item) => item.newCode)
    //   const flagItem = queryDimension?.filter(({ flag }) => flag)?.[0]
    //   const flag = flagItem?.flag ? flagItem?.newCode : ''
    //   if (flag) {
    //     params.expression = flag
    //   }
    //   params['queryDimension'] = queryDimension
    // } else {
    //   const res = multiRef.current.getData()
    //   if (res.code == '-1') {
    //     Modal.error({
    //       title: `验证错误`,
    //       content:`${res.message}`,
    //     });
    //     return
    //   }
    //   params['queryDimension'] = res.data
    //   params['multi'] = true
    // }

    // return false
    params.corps = params.corps.join(',')
    console.log('params---', params)
    if (type === 'edit') {
      const { code, message: msg } = await editBWList(params)
      if (code == -2) {
        // 更改了敏感类型如加密方式，二次确认更改
        Modal.confirm({
          title: '确定更改吗',
          icon: <ExclamationCircleOutlined />,
          content: msg,
          okText: '确认',
          cancelText: '取消',
          onOk: async (close) => {
            const { code } = await editBWList({
              ...params,
              ensured: true,
            })
            if (code === '0') {
              message.success('保存成功')
              goto('/bwlist/bwlist')
            }
            close()
          },
        })
      }
      if (code === '0') {
        message.success('保存成功')
        goto('/bwlist/bwlist')
      }
    } else {
      const { code } = await addBWList(params)
      if (code === '0') {
        message.success('保存成功')
        goto('/bwlist/bwlist')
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
        initialValues={{
          enabled: true,
          ...details,
          extDimension,
          corps: details.corp?.split(',')
        }}>
        <Card title="名单库数据信息">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="source"
                label="来源"
                disabled={type}
                rules={[{ required: true, message: '请选择' }]}
                onChange={(source) => {
                  getDataBySource(source)
                }}
                fieldProps={{
                  options:
                    tenantDomain['rsk_tenant_id'] == 'finance'
                      ? sourceList : (tenantDomain['rsk_tenant_id'] == 'cqxd' || tenantDomain['rsk_tenant_id'] == 'tjrd') //融担还没出来，暂时猜测是tjrd
                        ? [{ label: '人行变量', value: '1' }, { label: '征信数据', value: '2', }, { label: '通用', value: '13' }] : [{ label: '通用', value: '13' }]
                }}
              />
            </Col>
            <ProFormDependency name={['source']}>
              {({ source }) => {
                // getOriginNameList(source)
                // getQueryDimension(source)

                if (['6', '8', '12'].includes(source)) {
                  return (
                    <Col span={24}>
                      <ProFormSelect
                        name="originListNo"
                        label="原始名单库"
                        onChange={async (originName) => {
                          const res = await getQueryDimension(source, originName)
                          const dimensionList = dimensionMap2List(res.body)
                          setBaseDimension(dimensionList || [])
                          form.setFieldsValue({
                            propertyOptions: dimensionList,
                          })
                          setEditableRowKeys(dimensionList.map((item) => item.value))
                        }}
                        rules={[{ required: true, message: '请选择' }]}
                        valueEnum={details.originNameList}
                        fieldProps={{
                          showSearch: true,
                        }}
                      />
                    </Col>
                  )
                } else {
                  return null
                }
              }}
            </ProFormDependency>
            <Col span={24}>
              <ProFormSelect
                name="corps"
                label="站点"
                // disabled={type}
                rules={[{ required: true, message: '请选择' }]}
                valueEnum={webSite.map}
                fieldProps={{
                  mode: 'multiple',
                }}
                removeIcon={<></>}
                options={
                  type == 'edit'
                    ? webSite.list.map((item) => {
                      const isDisab = details.corp?.split(',').includes(item.value)
                      //只能加不能删
                      return { ...item, disabled: isDisab }
                    })
                    : webSite.list
                }
              />
            </Col>

            <ProFormDependency name={['source']}>
              {({ source }) => {
                // getOriginNameList(source)
                // getQueryDimension(source)

                if (['6', '8', '5'].includes(source)) {
                  return (
                    <Col span={24}>
                      <ProFormSwitch
                        name="rwProxy"
                        layout="vertical"
                        label="代理读写"
                        tooltip="开启后，支持与原始名单库的双写同步（OFFLINE支付名单库仅支持单向同步）"
                        rules={[{ required: true, message: '请选择' }]}
                        fieldProps={{
                          checkedChildren: '是',
                          unCheckedChildren: '否',
                        }}
                      />
                    </Col>
                  )
                } else {
                  return null
                }
              }}
            </ProFormDependency>
            {['finance', 'risklabel'].includes(tenantDomain['rsk_tenant_id']) && (
              <Col span={24}>
                <ProFormSwitch
                  name="external"
                  layout="vertical"
                  label="是否对外"
                  tooltip="供风控外部人员对名单数据进行录入和查看"
                  rules={[{ required: true, message: '请选择' }]}
                  fieldProps={{
                    checkedChildren: '是',
                    unCheckedChildren: '否',
                  }}
                />
              </Col>
            )}

            <ProFormDependency name={['external']}>
              {({ external }) => {
                // getOriginNameList(source)
                // getQueryDimension(source)

                if (external) {
                  return (
                    <Col span={24}>
                      <ProFormText name="extTips" label="对外提示" placeholder="请输入" />
                    </Col>
                  )
                } else {
                  return null
                }
              }}
            </ProFormDependency>

            <Col span={24}>
              <ProFormSelect
                name="libraryType"
                label="名单库性质"
                rules={[{ required: true, message: '请选择' }]}
                valueEnum={{
                  1: '黑名单',
                  2: '白名单',
                }}
              />
            </Col>
            <ProFormDependency name={['source']}>
              {({ source }) => {
                // getOriginNameList(source)
                // getQueryDimension(source)

                if (['8'].includes(source)) {
                  return (
                    <Col span={24}>
                      <ProFormSelect
                        name="originLibraryType"
                        label="原始名单库性质"
                        valueEnum={{
                          1: '灰名单',
                          2: '黑名单',
                          3: '白名单',
                          4: '超黑名单',
                        }}
                        onChange={async (originName) => {
                          //  TODO
                        }}
                        rules={[{ required: true, message: '请选择' }]}
                      // fieldProps={{
                      //   options: sourceList,
                      // }}
                      />
                    </Col>
                  )
                } else {
                  return null
                }
              }}
            </ProFormDependency>
            <Col span={24}>
              <ProFormSelect
                name="enType"
                label="加密方式"
                rules={[{ required: true, message: '请选择' }]}
                fieldProps={{
                  options: enctyType,
                }}
                addonAfter={
                  <Tooltip title="加密类型仅针对身份证维度和手机号维度，邮箱和护照维度系统只支持神盾加密">
                    <QuestionCircleOutlined />
                  </Tooltip>
                }
              />
            </Col>
          </Row>
        </Card>
        <Card title="名单库定义信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="listName"
                label="名单库名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              // disabled={type === 'edit'}
              />
            </Col>
            {tenantDomain['rsk_tenant_id'] == 'finance' && (
              <Col span={24}>
                <ProFormText
                  name="listNo"
                  label="名单库编号"
                  tooltip="非必填，为空则系统自动生成"
                  placeholder="非必填，为空则系统自动生成"
                  disabled={type == 'edit'}
                />
              </Col>
            )}

            <Col span={24}>
              <ProFormSelect name="riskScene" label="风险场景" valueEnum={bwEnumObj?.body?.['1']} />
            </Col>

            <Col span={24}>
              {/* <FormItem label="维度:" name="multi">
                <Checkbox
                  checked={multiDime}
                  disabled={type === "view"}
                  onPressEnter={(e)=>e.preventDefault()}
                  onChange={() => setMultiDime(!multiDime)}>
                  复合维度
                </Checkbox>


              </FormItem> */}
              <ProFormCheckbox
                onChange={setMultiStatus}
                //  onChange={() => setMultiDime(!multiDime)}
                name="multi"
                disabled={type == 'edit'}
                label={'复合维度'}
              />
            </Col>
            {multiDime && (
              <Col span={24}>
                {/* <FormItem label="维度分隔符:" name="split">
                <Select
                  placeholder="维度分隔符"
                  showSearch
                  style={{ width: '20%' }}
                  defaultValue={'|&|'}


                 >
                  {splitType.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.value}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem> */}
                <ProFormSelect
                  name="split"
                  label="维度分隔符"
                  disabled={type == 'edit'}
                  // rules={[{ required: true, message: '请选择' }]}
                  fieldProps={{
                    options: splitType,
                  }}
                  style={{ width: '20%' }}
                />
              </Col>
            )}

            {/* 只有来源是通用来显示复合纬度 */}
            {/* <Col span={24} className="">
              <FormItem label="基础维度:" {...customLayout} name="multi">
                <Radio.Group onChange={onChange} disabled={type=='edit'}>
                  <Radio value={'single'}>单维度</Radio>
                  {

                    form.getFieldsValue().source == '13' && <Radio value={'multi'}>复合维度</Radio>
                  }

                </Radio.Group>
              </FormItem>
            </Col> */}
            <Col span={24} className="ext-dimension dimension">
              {renderDimen()}
            </Col>
            <Col span={24} className="ext-dimension dimension">
              <FormItem label="扩展维度:" {...customLayout} name="extDimension">
                <EditableProTable
                  rowKey="code"
                  // controlled={true}
                  columns={extDimensionCols}
                  value={extDimension}
                  onChange={setExtDimension}
                  recordCreatorProps={false}
                  //  name="table"
                  editable={{
                    type: 'multiple',
                    editableKeys: extEditableKeys,

                    onChange: setExtEditableKeys,
                    onValuesChange: (record, recordList) => {
                      setExtDimension(recordList)
                      form.setFieldsValue({
                        extDimension: recordList,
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
          </Row>
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && (
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            )}
            {/* <Button
              onClick={() => {
                history.go(-1)
              }}>
              返回
            </Button> */}
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default Edit
