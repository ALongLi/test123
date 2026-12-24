import React, { useEffect, useMemo, useRef, useState } from 'react'
import NewAndOr from '@/components/NewAndOr'
import { ExclamationCircleOutlined, UploadOutlined } from '@ant-design/icons'
import { Card, Form, Select, InputNumber, Col, Row, Button, Modal, message, Space,Upload } from 'antd'
import { formatAndOrLeft, handleCopyInfo } from '@/utils/expression'
import ModalBathAdd from '../ModalBathAdd'
import {
  batchAddCachedFields,
  saveNseMergeDataRelatedAction,
} from '@/services/cp-manager/data-merge'
import { deepClone } from '@/utils'
import importExcel from '@/utils/importExcel'
import './index.scss'
import ProForm, { ModalForm, ProFormSelect,ProFormText } from '@ant-design/pro-form'
import { set } from 'lodash-es'
const FormItem = Form.Item
export const relatedActionList = [
  {
    value: '0',
    label: '登录',
  },
  {
    value: '1',
    label: '下单',
  },
  {
    value: '2',
    label: '支付',
  },
  {
    value: '3',
    label: '支付完成',
  },
]

const layout = {
  labelCol: {
    flex: '80px',
  },
  wrapperCol: {
    span: 18,
  },
}
const layout2 = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 18,
  },
}

/** 下拉项是否命中搜索词：编码和展示名都参与匹配 */
function isFieldMatched(option, keyword) {
  const kw = String(keyword || '')
    .trim()
    .toLowerCase()
  if (!kw) return true
  const code = String(option?.value ?? '').toLowerCase()
  const label = String(option?.label ?? '').toLowerCase()
  return code.includes(kw) || label.includes(kw)
}

/** 匹配度排序：完全一致 > 前缀匹配 > 包含匹配（命中位置越靠前越优先） */
function getFieldMatchRank(option, keyword) {
  const kw = String(keyword || '')
    .trim()
    .toLowerCase()
  const code = String(option?.value ?? '').toLowerCase()
  const label = String(option?.label ?? '').toLowerCase()
  if (code === kw || label === kw) return 0
  if (code.startsWith(kw) || label.startsWith(kw)) return 1
  const codeIndex = code.indexOf(kw)
  const labelIndex = label.indexOf(kw)
  const index = Math.min(
    codeIndex >= 0 ? codeIndex : Number.MAX_SAFE_INTEGER,
    labelIndex >= 0 ? labelIndex : Number.MAX_SAFE_INTEGER
  )
  return 2 + Math.min(index, 1000) / 1000
}

function Index(props) {
  const {
    title,
    inputDataSource: { fields = [], scenes = [], relatedActions = [] },
    andOrRef,
    details: { mergeDataNo = '', conditionExpression = '' },
    goto,
    type,
    ruleNo,
    ruleVersion,
    form,
    getSaveSelectOptionFun,
  } = props
  const isView = type === 'view'
  const formRef = useRef()
  const catchForm= useRef()
  // 批量添加缓存字段
  const [addModalVisible, setAddModalVisible] = useState(false)
  const [leftSource, setLeftSource] = useState({})
  const [relatedActionChecked, setRelatedActionChecked] = useState('')
  // 当前选中的缓存字段列表
  const [cachedFieldsList, setCachedFieldsList] = useState([])
  // 缓存字段下拉的搜索词，用于按匹配度排序
  const [fieldKeyword, setFieldKeyword] = useState('')
  const sortedFields = useMemo(() => {
    const kw = fieldKeyword.trim()
    if (!kw) return fields
    return fields
      .filter((option) => isFieldMatched(option, kw))
      .sort((a, b) => {
        const diff = getFieldMatchRank(a, kw) - getFieldMatchRank(b, kw)
        if (diff) return diff
        // 匹配度相同时编码短的更可能是目标字段
        return String(a.value).length - String(b.value).length
      })
  }, [fields, fieldKeyword])
  useEffect(() => {
    let relevaData = formatAndOrLeft(fields)
    if(relevaData.list?.length>0){
      //把目录加粗下
      relevaData.list[0]['title']=<b style={{ color: '#003DD8' }}>属性</b>
    }
    setLeftSource(relevaData)
  }, [fields])
  useEffect(() => {
    const { relatedAction,cachedFields } = props.details
    setRelatedActionChecked(relatedAction)
    setCachedFieldsList(cachedFields)
  }, [props.details])
  /**
   * 批量添加缓存字段
   * @param {*} vals
   */
  const handleBathAdd = async (vals) => {
    let res = await batchAddCachedFields({
      ...vals,
      mergeDataNo,
    })
    if (res.code === '0') {
      let { failList, successList, latestVersion } = res?.body || {}
      const searchParams = new URL(location.href).searchParams
      const ruleVersion = searchParams.get('ruleVersion') || ''
      const errInfo = failList?.join(',')
      Modal.info({
        title: '批量添加结果明细',
        content: (
          <div>
            <p>添加成功{successList.length}个</p>
            <p>
              添加失败{failList.length}个,{errInfo}
            </p>
          </div>
        ),
        zIndex: 1002,
        onOk: () => {
          if (successList?.length > 0) {
            if (String(ruleVersion) === String(latestVersion)) {
              location.reload()
            } else {
              goto(
                `/cp-manager/data-merge/details?ruleNo=${mergeDataNo}&ruleVersion=${latestVersion}&type=edit`
              )
            }
          }
        },
      })
    }
  }
  const relatedActionSelect = (value) => {
    // const { label } = option  || {}
    setRelatedActionChecked(value)
  }
  // 清空下拉选择时的回调
  const relatedActionClear = () => {
    setRelatedActionChecked('')
  }
  // 复制关联行为选中的字段
  const copyRelatedAction = () => {
    if (relatedActionChecked && relatedActionChecked != '') {
      handleCopyInfo(relatedActionChecked)
    } else {
      message.destroy()
      message.warning('请选择关联行为')
    }
  }

  const normFile = (e) => {
    console.log('Upload event:', e)
    if (Array.isArray(e)) {
      return e
    }
    return e && e.fileList
  }
  // 上传组件Props
  const uploadProps = {
    name: 'batchFile',
    action: {},
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },

    // headers: {
    //   'rsk-sso-token': getCookie(ssokey),
    //   'user-work-domain': workDomain,
    // },
    beforeUpload: async (file) => {
      let pattern = /^.*\.(?:xls|xlsx)$/i
      let fileType = pattern.test(file.name)
      const isLt20M = file.size / 1024 / 1024 < 20
      if (!fileType) {
        message.error(`${file.name} 不是excel文件`)
        return false
      }
      if (!isLt20M) {
        Modal.error({
          title: '超过20M限制，不允许上传~',
        })
        return false
      }
      const excelData = await importExcel(file)
      props.onChange(excelData)
      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    maxCount: 1,
    onChange(info) {
      //
    },
    
  }

  // 批量操作 弹窗保存
    const handleOk = (values) => {
      const { type, excelData = [] } = values
      console.log('fields---', fields)
       console.log('values---', values)
       const data = deepClone(cachedFieldsList)
       console.log('data---', data)
      const excelList =  [...new Set(excelData?.map(item => item['属性英文名']))];
    
      const fieldsKeys = new Set(fields.map(item => item.value));
     console.log('excelList---',excelList)
     console.log('fieldsKeys--',fieldsKeys)
      if(!fieldsKeys || fieldsKeys?.size == 0){
        
        message.error('缓存字段列表为空，请先选择CP点后关联缓存字段列表')
        catchForm.current.resetFields()
        return 
      }
     
      if (type == '1') {
        // 2. 筛选 result 数组
        const noFoundList = []; // 存储未找到的 key
        const filteredResult = []; // 存储存在的 key
        for (const value of excelList) {
          if (fieldsKeys.has(value)) {
              filteredResult.push(value);
          } else {
              noFoundList.push(value);
          }
      }
      console.log('filteredResult---',filteredResult)
      let  merged = []
      if(data && data?.length > 0){
        merged = [...new Set([...data, ...filteredResult])];
      }else{
        merged = filteredResult
      }
        
      
        console.log('merged---',merged)
        console.log('noFoundList---',noFoundList)
        if(noFoundList && noFoundList?.length > 0){
          Modal.error({
            title: '以下字段未找到，无法添加到缓存字段',
            content: (
              <div>
                <p>{noFoundList.join(',')}</p>
              </div>
            ),
            zIndex: 1002,
            okText: '确定继续添加',
            onOk: () => {
              setCachedFieldsList(merged)
              form.setFieldsValue({
                cachedFields: merged,
              })
              message.success('缓存字段批量添加成功')
              catchForm.current.resetFields()
            }
          })
        }else{
          setCachedFieldsList(merged)
          form.setFieldsValue({
            cachedFields: merged,
          })
          message.success('缓存字段批量添加成功')
          catchForm.current.resetFields()
        }
       
      } else {
        if(!data || data.size == 0){
          message.error('缓存字段为空，无法删除.')
          catchForm.current.resetFields()
          return 
        }
        //删除，从输入框中删掉
        const dataSet = new Set(data);
       
        const newData = data.filter(item => !excelList.includes(item));
        const noFoundList = excelList.filter(item => !dataSet.has(item));
        console.log('noFoundList', noFoundList)
       
        if(noFoundList && noFoundList?.length > 0){
            Modal.error({
              title: '以下字段在缓存字段中不存在，无法删除',
              content: (
                <div>
                  <p>{noFoundList.join(',')}</p>
                </div>
              ),
              zIndex: 1002,
              okText: '确定继续删除',
              onOk: () => {
                setCachedFieldsList(newData)
                form.setFieldsValue({
                  cachedFields: newData,
                })
                message.success('缓存字段批量删除成功')
                catchForm.current.resetFields()
              }
            })
        }else{
          setCachedFieldsList(newData)
          form.setFieldsValue({
            cachedFields: newData,
          })
          message.success('缓存字段批量删除成功')
          catchForm.current.resetFields()
        }

      }
    }
  return (
    <Card title={title}>
      <Row gutter={24}>
        <Col span={24}>
          <FormItem label="场景英文名" name="sceneCodes">
            <Select
              disabled={isView}
              placeholder="本CP点下所有场景,支持多选"
              mode="multiple"
              showSearch
              options={scenes}></Select>
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem
            label="关联字段"
            name="relatedFields"
            rules={[
              {
                required: true,
                message: '请选择',
              },
            ]}>
            <Select
              placeholder="从属性中检索"
              mode="multiple"
              showSearch
              options={fields}
              disabled={isView}></Select>
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem label="关联行为">
            <FormItem
              name="relatedAction"
              rules={[
                {
                  required: true,
                  message: '请选择关联行为',
                },
              ]}>
              <Select
                disabled={isView || type === 'edit'}
                style={{ width: 400 }}
                allowClear
                placeholder="请选择关联行为"
                showSearch
                optionFilterProp="label"
                options={relatedActions}
                onSelect={relatedActionSelect}
                onClear={relatedActionClear}></Select>
            </FormItem>
            <Space>
              <Button type="primary" onClick={copyRelatedAction}>
                复制
              </Button>

              <ModalForm
                title={'新增关联行为'}
                width="700px"
                formRef={formRef}
                trigger={<Button type="primary"> 新增关联行为</Button>}
                onFinish={async (val) => {
                  const { code } = await saveNseMergeDataRelatedAction(val)
                  if (code === '0') {
                    const { epNo } = form.getFieldsValue(['epNo'])
                    if (epNo) {
                      getSaveSelectOptionFun(epNo)
                    }
                  }
                  return true
                }}
                modalProps={{
                  onCancel: () => {
                    formRef.current.resetFields()
                  },
                }}
                {...layout}
                layout="horizontal"
                labelAlign="left">
                <ProFormText
                  label="英文名称"
                  name="code"
                  rules={[
                    { required: true, message: '请输入' },
                    {
                      validator: (rule, value) => {
                        // 只能输入中文
                        const pattern = /^[a-z_]+$/
                        if (!pattern.test(value)) {
                          return Promise.reject('只能输入小写英文和下划线')
                        }
                        return Promise.resolve()
                      },
                    },
                  ]}
                />
                <ProFormText
                  label="中文名称"
                  name="desc"
                  rules={[
                    { required: true, message: '请输入' },
                    {
                      validator: (rule, value) => {
                        // 只能输入中文
                        const pattern = /^[\u4e00-\u9fa5]+$/
                        if (!pattern.test(value)) {
                          return Promise.reject('请输入中文')
                        }
                        return Promise.resolve()
                      },
                    },
                  ]}
                />
              </ModalForm>

              {/* 新增缓存字段批量添加或者删除*/}
            <ModalForm
                title={'缓存字段批量操作?'}
                formRef={catchForm}
                width="800px"
                
                trigger={!isView ? <Button type="primary">批量操作</Button> : null}
                onFinish={async (val) => {
                  const excelData = await importExcel(val.upload[0].originFileObj)
                 
                  val.excelData = excelData
                  console.log("excelDataval---",val)
                  await handleOk(val)
                  return true
                }}
                modalProps={{
                  onCancel: () => {
                    catchForm.current.resetFields()
                  },
                }}
                {...layout2}
                layout="horizontal"
                labelAlign="left">
                <ProFormSelect
                  name="type"
                  initialValue="1"
                  valueEnum={{
                    1: '导入',
                    0: '删除',
                  }}
                  allowClear={false}
                  label="操作类型"
                  rules={[{ required: true, message: '不能为空' }]}
                />
                <ProForm.Item label="批量录入模板" name="template">
                  <Button type="link">
                    <a
                      href="/static/缓存字段导入模板.xlsx"
                      target="_blank"
                      // eslint-disable-next-line react/no-unknown-property
                      download={'缓存字段导入模板' + '.xlsx'}>
                      下载
                    </a>
                  </Button>
                </ProForm.Item>
               
                <ProForm.Item
                  name="upload"
                  label="文件录入"
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                  extra="">
                  <Upload {...uploadProps}>
                    <Button icon={<UploadOutlined />} type="primary">
                      选择文件
                    </Button>
                  </Upload>
                </ProForm.Item>
               
              </ModalForm>
             
            </Space>
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem label="缓存字段">
            <FormItem
              // label="缓存字段"
              name="cachedFields"
              // noStyle
              rules={[
                {
                  required: true,
                  message: '请选择缓存字段',
                },
              ]}>
              <Select
                disabled={isView}
                placeholder="从属性中检索"
                mode="multiple"
                showSearch
                options={sortedFields}
                onSearch={(value) => setFieldKeyword(value)}
                onDropdownVisibleChange={(open) => {
                  if (!open) setFieldKeyword('')
                }}
                filterOption={(input, option) => isFieldMatched(option, input)}
              />
            </FormItem>
            {/* {type === 'edit' && (
              <Button
                type="primary"
                onClick={() => {
                  setAddModalVisible(true)
                }}>
                批量添加
              </Button>
            )} */}
          </FormItem>
        </Col>
        <Col span={24}>
          <FormItem
            label="有效期(天)"
            name="validTime"
            rules={[
              {
                required: true,
                message: '请输入',
              },
            ]}>
            <InputNumber min={1} style={{ width: 200 }} disabled={isView} />
          </FormItem>
        </Col>
        <Col span={24}>
          <Card title="前置条件" style={{ marginBottom: 20 }} type="inner">
            {leftSource.list?.length > 0 && (
              <NewAndOr
                andOrRef={andOrRef}
                data={conditionExpression}
                configNo={ruleNo}
                configVersion={ruleVersion}
                configType="mergeData"
                highlightID={[]}
                attrFeature={leftSource}
                mode={type}
              />
            )}
          </Card>
        </Col>
      </Row>
      {/* 批量添加缓存字段 */}
      <ModalBathAdd
        addModalVisible={addModalVisible}
        setAddModalVisible={setAddModalVisible}
        onSubmit={handleBathAdd}
      />
    </Card>
  )
}
export default Index
