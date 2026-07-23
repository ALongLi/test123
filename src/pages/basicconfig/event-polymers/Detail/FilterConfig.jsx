import ProForm, { ProFormList, ProFormSelect, ProFormText, ProFormDependency } from '@ant-design/pro-form'
import { Col, Row, Tooltip } from 'antd'
import React, { useRef } from 'react'

import { getIndexFieldsByEpNo } from '@/services/aggregate'
import { getEnumMap } from '@/utils'
import { DeleteOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { Card } from 'antd'
import { useSelector } from 'react-redux'

const customLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}

Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}
export default function FilterConfig({ initialProcessConditions,formRef }) {
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)

  const actionRef = useRef()
  const eventPointSelectEnum = getEnumMap(eventPointSelect)

  // 使用 Map 存储字段列表，key 是 epNo（接入点编号），value 是字段列表
  // 这样就不依赖索引了，同一个 epNo 的字段列表可以复用
  const epNoFieldListMapRef = useRef(new Map())
  const [, setFieldList] = React.useState({})
  
  useAsyncEffect(async () => {
    if (initialProcessConditions && Array.isArray(initialProcessConditions)) {
      epNoFieldListMapRef.current.clear()
      // 收集所有需要加载的 epNo
      const epNoSet = new Set()
      initialProcessConditions.forEach((item) => {
        if (item?.keyConfigs && Array.isArray(item.keyConfigs)) {
          item.keyConfigs.forEach((epItem) => {
            if (epItem?.epNo) {
              epNoSet.add(epItem.epNo)
            }
          })
        }
      })
      
      // 并行加载所有 epNo 的字段列表
      const promises = Array.from(epNoSet).map(async (epNo) => {
        if (epNoFieldListMapRef.current.has(epNo)) return
        try {
          const { body } = await getIndexFieldsByEpNo(epNo)
          const data =
            body?.map(({ key, value }) => ({
              label: value,
              value: key,
            })) || []
          epNoFieldListMapRef.current.set(epNo, data)
        } catch (error) {
          console.error(`Failed to load fields for epNo: ${epNo}`, error)
          epNoFieldListMapRef.current.set(epNo, [])
        }
      })
      
      // 等待所有加载完成
      await Promise.all(promises)
      // 触发重新渲染
      setFieldList(Object.fromEntries(epNoFieldListMapRef.current))
    }
  }, [initialProcessConditions])
  
  const handleChange = async (value) => {
    if (!value) {
      return
    }
    // 如果该 epNo 的字段列表已存在，不需要重新获取
    if (epNoFieldListMapRef.current.has(value)) {
      return
    }
    const { body } = await getIndexFieldsByEpNo(value)
    const data =
      body?.map(({ key, value }) => ({
        label: value,
        value: key,
      })) || []

    epNoFieldListMapRef.current.set(value, data)
    // 触发重新渲染
    setFieldList(Object.fromEntries(epNoFieldListMapRef.current))
  }
  
  // 根据 epNo 获取字段列表
  const getFieldListByEpNo = (epNo) => {
    return epNoFieldListMapRef.current.get(epNo) || []
  }
  return (
    <>
      <ProFormList
        name="processConditions"
        initialValue={[]}
        copyIconProps={false}
        className="pro-form-list"
        deleteIconProps={false}
        actionRef={actionRef}
        creatorRecord={{
          keyWord: '',
          keyConfigs: [
            {
              epNo: '',
              fieldName: '',
              filterConditions: [],
            },
          ],
        }}
        creatorButtonProps={{ creatorButtonText: '添加关键字', type: 'primary' }}>
        {(f, index, action) => {
          return (
            <Card style={{ margin: '20px' }}>
              <Row>
                <Col span={11}>
                  <ProFormText name="keyWord" label="查询关键字名称：" />
                </Col>
                <Col span={12}>
                  <Tooltip title="删除字段配置">
                    <DeleteOutlined
                      style={{
                        marginLeft: '8px',
                        marginTop: '8px',
                      }}
                      onClick={() => {
                        // 删除关键字时，直接执行删除操作
                        // 由于使用 epNo 作为 key，不需要重新构建 fieldListMap
                        action.remove?.(index)
                      }}
                    />
                  </Tooltip>
                </Col>
              </Row>

              <ProFormList
                name="keyConfigs"
                initialValue={[]}
                copyIconProps={false}
                deleteIconProps={false}
                creatorButtonProps={{ creatorButtonText: '添加字段' }}
                creatorRecord={{
                  epNo: '',
                  fieldName: '',
                  filterConditions: [],
                }}>
                {(f, epIndex, action) => {
                  return (
                    <Card style={{ marginTop: '20px' }}>
                      <Row>
                        <Col span={22}>
                          <Row>
                            <Col span={12}>
                              <ProFormSelect
                                name="epNo"
                                label="接入点"
                                className="select"
                                {...customLayout}
                                showSearch
                                onChange={(val) => handleChange(val)}
                                valueEnum={eventPointSelectEnum}
                              />
                            </Col>
                            <Col span={12}>
                              <ProFormDependency name={['epNo']}>
                                {({ epNo }) => {
                                  // 如果 epNo 存在但字段列表为空，尝试加载
                                  if (epNo && !epNoFieldListMapRef.current.has(epNo)) {
                                    handleChange(epNo)
                                  }
                                  const fieldOptions = epNo ? getFieldListByEpNo(epNo) : []
                                  return (
                                    <ProFormSelect
                                      name="fieldName"
                                      label="字段"
                                      className="select"
                                      {...customLayout}
                                      fieldProps={{
                                        options: fieldOptions,
                                      }}
                                      onChange={(val,option)=>{
                                        const detailsValue= formRef.current.getFieldValue('processConditions')
                                        if (detailsValue && detailsValue[index] && detailsValue[index].keyConfigs && detailsValue[index].keyConfigs[epIndex]) {
                                          detailsValue[index].keyConfigs[epIndex]['queryKey']=option.label
                                          formRef.current.setFieldValue('processConditions',detailsValue)
                                        }
                                      }}
                                    />
                                  )
                                }}
                              </ProFormDependency>
                              <ProFormText
                                name="queryKey"
                                fieldProps={{
                                  hidden:true
                                }
                                }
                                hidden // 隐藏表单项（不显示）
                                noStyle // 不渲染额外的样式容器
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col span={2}>
                          <Tooltip title="删除字段">
                            <DeleteOutlined
                              style={{
                                marginLeft: '8px',
                                marginTop: '8px',
                              }}
                              onClick={() => {
                                // 删除字段时，直接执行删除操作
                                // 由于使用 epNo 作为 key，不需要重新构建 fieldListMap
                                action.remove?.(epIndex)
                              }}
                            />
                          </Tooltip>
                        </Col>
                      </Row>

                      <ProFormList
                        name="filterConditions"
                        initialValue={[]}
                        copyIconProps={false}
                        creatorButtonProps={{ creatorButtonText: '添加过滤字段' }}
                        creatorRecord={{
                          op: '=',
                        }}
                        deleteIconProps={{
                          tooltipText: '删除过滤字段',
                        }}
                        itemRender={({ listDom, action }) => {
                          return (
                            <Row align="bottom">
                              <Col span={22}>{listDom}</Col>
                              <Col span={2}>{action}</Col>
                            </Row>
                          )
                        }}>
                        <ProForm.Item
                          noStyle
                          shouldUpdate={() => {
                            // 每次渲染都检查，确保能响应 epNo 的变化
                            return true
                          }}>
                          {() => {
                            // 在嵌套的 ProFormList 中，通过 formRef 获取外层的 epNo
                            // 路径：processConditions[index].keyConfigs[epIndex].epNo
                            const processConditions = formRef.current?.getFieldValue('processConditions') || []
                            const currentKeyConfig = processConditions[index]?.keyConfigs?.[epIndex]
                            const currentEpNo = currentKeyConfig?.epNo
                            
                            // 如果 epNo 存在但字段列表为空，尝试加载
                            if (currentEpNo && !epNoFieldListMapRef.current.has(currentEpNo)) {
                              handleChange(currentEpNo)
                            }
                            const fieldOptions = currentEpNo ? getFieldListByEpNo(currentEpNo) : []
                            
                            return (
                              <Row>
                                <Col span={12}>
                                  <ProFormSelect
                                    name="lhs"
                                    label="过滤字段"
                                    {...customLayout}
                                    fieldProps={{
                                      options: fieldOptions,
                                    }}
                                  />
                                </Col>
                                <Col span={12}>
                                  <ProFormText {...customLayout} name="rhs" label="过滤值" />
                                  <ProFormText
                                    hidden
                                    fieldProps={{
                                      hidden:true
                                    }}
                                    // {...customLayout}
                                    noStyle
                                    name="op"
                                    label="操作"
                                    defaultValue="="
                                  />
                                </Col>
                              </Row>
                            )
                          }}
                        </ProForm.Item>
                      </ProFormList>
                    </Card>
                  )
                }}
              </ProFormList>
            </Card>
          )
        }}
      </ProFormList>
    </>
  )
}
