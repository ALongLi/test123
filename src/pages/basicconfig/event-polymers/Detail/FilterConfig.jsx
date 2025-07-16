import { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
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

  const [fieldList, setFieldList] = React.useState({})
  const actionRef = useRef()
  const eventPointSelectEnum = getEnumMap(eventPointSelect)

  useAsyncEffect(async () => {
    if (initialProcessConditions) {
      initialProcessConditions.myForEach(async (item, i) => {
        item.keyConfigs.myForEach(async (epItem, index) => {
          const { epNo } = epItem
          const { body } = await getIndexFieldsByEpNo(epNo)
          const data =
            body?.map(({ key, value }) => ({
              label: value,
              value: key,
            })) || []

          setFieldList((previousState) => {
            return { ...previousState, [`${i}${index}`]: data }
          })
        })
      })
    }
  }, [initialProcessConditions])
  const handleChange = async (value, index) => {
    const { body } = await getIndexFieldsByEpNo(value)
    const data =
      body?.map(({ key, value }) => ({
        label: value,
        value: key,
      })) || []

    setFieldList((previousState) => {
      return { ...previousState, [index]: data }
    })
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
                  console.log('epIndex', '' + index + epIndex)
                  const calcIndex = '' + index + epIndex
                  console.log({
                    fieldList: fieldList,
                  })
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
                                onChange={(val) => handleChange(val, calcIndex)}
                                valueEnum={eventPointSelectEnum}
                                // request={async (params) => [
                                //   { label: params.name, value: 'all' },
                                //   { label: 'Unresolved', value: 'open' },
                                //   { label: 'Resolved', value: 'closed' },
                                //   { label: 'Resolving', value: 'processing' },
                                // ]}
                              />
                            </Col>
                            <Col span={12}>
                              <ProFormSelect
                                name="fieldName"
                                label="字段"
                                className="select"
                                {...customLayout}
                                fieldProps={{
                                  options: fieldList[calcIndex],
                                }}
                                onChange={(val,option)=>{
                                  const detailsValue= formRef.current.getFieldValue('processConditions')
                                  detailsValue[index].keyConfigs[epIndex]['queryKey']=option.label
                                  formRef.current.setFieldValue('processConditions',detailsValue)
                                  debugger
                                }}
                              />
                              <ProFormText
                                name="queryKey"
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
                        <Row>
                          <Col span={12}>
                            <ProFormSelect
                              name="lhs"
                              label="过滤字段"
                              {...customLayout}
                              fieldProps={{
                                options: fieldList[calcIndex],
                              }}
                            />
                          </Col>
                          <Col span={12}>
                            <ProFormText {...customLayout} name="rhs" label="过滤值" />
                            <ProFormText
                              hidden
                              {...customLayout}
                              name="op"
                              label="操作"
                              defaultValue="="
                            />
                          </Col>
                        </Row>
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
