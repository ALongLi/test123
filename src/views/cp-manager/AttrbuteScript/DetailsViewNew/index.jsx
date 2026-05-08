/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-4-14
 * @LastEditors: zhenwangYang
 * @Description: 属性管理
 */
import React, { useRef, useState, useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Modal, message, Table, Tag, Tooltip, Collapse, Tabs } from 'antd'
import { querystring } from '@ctrip/nfes-util'
import { connect } from 'react-redux'
import { CodeEditor } from '@/components/CodeEditor'
import CommonHistoryList from '@/components/CommonHistoryList'
import { ModalTest } from '@/components/ScriptTest/index'
import { compile, parse } from '@/services/script'
import { useSetState } from 'ahooks'
import { isCanOption } from '@/utils/member'
import { getEnumMap } from '@/utils'
import { getAllScenesForCPS } from '@/services/common'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import { getAttributeCategoryEnumTree, getAllCategories } from '@/services/cp-manager'
import { convertCategoriesToTreeData } from '@/views/cp-manager/Attrbute/TableListNew'
import { showCompileFailWithAI } from '@/utils/aiAnalyze'
import AttributeValidationConfig from '@/views/cp-manager/Components/AttributeValidationConfig'
import './index.scss'
const attributeType = 'Single'
const { Panel } = Collapse
const convertCategoryToPath = (categoryObj) => {
  if (!categoryObj) return '';
  return [categoryObj.firstLevel, categoryObj.secondLevel, categoryObj.thirdLevel]
    .filter(Boolean)
    .join('/');
};
const DetailsView = (props) => {
  const { goto, details, roles, attributeDataTypeSelect, attributeCategorySelect } = props
  const canUseAIChat = isCanOption(roles || [], ['B00000364'])
  const actionRef = useRef()
  const historyType = attributeType === 'Single' ? 'STANDARD_ATTRIBUTE' : 'COMPLEX_ATTRIBUTE'
  const attributeCategoryEnum = getEnumMap(attributeCategorySelect)
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Attribute',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: details?.dataType || null,
    eventPoint: details?.epNo || null,
    ruleNo: querystring('ruleNo', location.href),
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [needDSLConvert, setNeedDSLConvert] = useState(false)
  const [inputParams, setInputParams] = useState([])
  const [scenes, setScenes] = useState({ list: [], map: {} })
  const [attributeCategoryEnumTree, setAttributeCategoryEnumTree] = useState([])
  useEffect(() => {
    const fetchAttributeCategoryEnumTree = async () => {
      const res = await getAttributeCategoryEnumTree()
      const res2 = await getAllCategories()
      if (res.code === '0' && res2.code === '0') {
        const treeData = convertCategoriesToTreeData(res.body, res2.body); // 传入枚举数据
        setAttributeCategoryEnumTree(treeData)
      }
    }
    fetchAttributeCategoryEnumTree()
  }, [])
  useEffect(() => {
    ; (async () => {
      const { list, map } = await getAllScenesForCPS({ epNos: [details?.epNo], ruleNo: '', ruleType: '' })
      console.log("list--", list, map)
      setScenes({ list, map })
    })()
  }, [])
  // 脚本测试 --end
  /**
   *测试脚本
   */
  const onTest = async (value) => {
    // 修复 scriptNo 传参
    const currentScriptNo = details?.code || undefined
    setScriptInfo({
      scriptNo: currentScriptNo,
      eventPoint: details?.epNo || null,
      needDSLConvert,
    })
    let res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        needDSLConvert,
      })
      if (res2.code === '0') {
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
          scriptNo: currentScriptNo,
          eventPoint: details?.epNo || null,
          needDSLConvert,
        })
        setIsModalVisible(true)
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptNo: currentScriptNo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            needDSLConvert,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptNo: currentScriptNo,
          scriptBody: value,
          needDSLConvert,
        },
        canUseAIChat,
      })
    }
  }
  /**
   * 获取编译参数（用于一键转DSL）
   * @param {String} scriptBody 编辑器内容
   * @returns {Promise<Object>} 编译参数
   */
  const onGetCompileParams = async (scriptBody) => {
    const currentScriptNo = details?.code || undefined

    // 先调用 parse 获取 paramDtoList
    const res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody,
    })

    if (res.code === '0') {
      // 返回完整的编译参数，和 compile 调用时完全一致
      return {
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody,
        paramDtoList: res.body.paramDtoList,
        needDSLConvert,
      }
    } else {
      throw new Error(res.message || '解析脚本失败')
    }
  }

  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    // 修复 scriptNo 传参
    const currentScriptNo = details?.code || undefined
    setScriptInfo({
      scriptNo: currentScriptNo,
    })
    let res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        needDSLConvert,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptNo: currentScriptNo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            needDSLConvert,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptNo: currentScriptNo,
          scriptBody: value,
          needDSLConvert,
        },
        canUseAIChat,
      })
    }
  }
  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={{
            ...details,
            multiLevelCategory: convertCategoryToPath(details.multiLevelCategory),
          }}
          columns={[
            {
              title: '属性名称',
              dataIndex: 'attributeCode',
              copyable: true,
            },
            {
              title: '属性描述',
              dataIndex: 'attributeName',
              ellipsis: true,
            },
            {
              title: '属性分类',
              dataIndex: 'multiLevelCategory',
              valueType: 'treeSelect',
              fieldProps: {
                treeData: attributeCategoryEnumTree,
                treeNodeFilterProp: 'title',
                treeDefaultExpandAll: true,
                showSearch: true,
                allowClear: true,
                fieldNames: {
                  label: 'title',
                  value: 'value',
                  children: 'children'
                }
              },
            },
            {
              title: '属性数据类型',
              dataIndex: 'attributeDataType',
              valueType: 'select',
              valueEnum: attributeDataTypeEnum,
            },

            {
              title: '默认值',
              dataIndex: 'defaultValue',
            },
            {
              title: '属性异常值',
              dataIndex: 'illegalValues',
              render: (item) => {
                const columns = [
                  {
                    title: '异常值类型',
                    dataIndex: 'illegalValueType',
                    render: (item) => {
                      return illegalValuesOptions.filter((ele) => ele.value === item)?.[0]?.[
                        'label'
                      ]
                    },
                  },
                  {
                    title: '异常值',
                    dataIndex: 'value',
                  },
                ]
                return (
                  <Table
                    dataSource={item}
                    columns={columns}
                    style={{
                      width: '50%',
                    }}></Table>
                )
              },
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card
        title="脚本信息"
        className='propCodeList'
        style={{
          marginTop: '20px',
        }}>
        <Collapse className='mb20' defaultActiveKey='1' style={{ marginBottom: '20px' }}>
          <Panel header="default脚本" key="1">
            <Tabs
              type="card"
              size="small"
              items={[
                {
                  key: '1',
                  label: '脚本信息',
                  children: (
                    <CodeEditor
                      side={false}
                      value={details?.valueScript}
                      onTest={onTest}
                      showFooter={true}
                      onCompile={onCompile}
                      historyType="STANDARD_ATTRIBUTE"
                      originalScript={details?.valueScript}
                      ruleNo={details?.code}
                      configName={details?.attributeCode}
                      configDesc={details?.attributeName}
                      configRemark={details?.remark}
                      eventPoint={details?.epNo}
                      configDataType={details?.attributeDataType}
                      showAICompletionButton={false}
                      needDSLConvert={needDSLConvert}
                      onDSLConvertChange={setNeedDSLConvert}
                      onGetCompileParams={onGetCompileParams}
                    />
                  ),
                },
                {
                  key: '2',
                  label: '属性校验',
                  children: (
                    <AttributeValidationConfig
                      value={details?.validatorConfigList}
                      readOnly={true}
                      epNo={details?.epNo}
                      validateType="REQUEST"
                    />
                  ),
                },
              ]}
            />
          </Panel>
        </Collapse>

        {details?.scenesGroupConfigures?.map((item, index) => {
          return (
            <>
              <div style={{ margin: '20px', lineHeight: '20px' }}>
                <div style={{ marginRight: '20px', marginBottom: '10px' }}>场景：</div>
                {item?.sceneCodes?.map((code, index) => {
                  return (
                    <Tag style={{
                      marginTop: '10px',

                      maxWidth: '100%', textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap', overflow: 'hidden',

                    }}
                    >
                      <div>{scenes?.map[code]}</div>
                    </Tag>
                  )
                })}
              </div>
              <Collapse className='mb20' style={{ marginBottom: '20px' }}>
                <Panel header="场景脚本信息" key="1">
                  <Tabs
                    type="card"
                    size="small"
                    items={[
                      {
                        key: '1',
                        label: '脚本信息',
                        children: (
                          <CodeEditor
                            side={false}
                            value={item?.valueScript}
                            onTest={onTest}
                            showFooter={true}
                            onCompile={onCompile}
                            historyType="STANDARD_ATTRIBUTE"
                            originalScript={item?.valueScript}
                            ruleNo={details?.code}
                            sceneNos={item?.sceneCodes}
                            configName={details?.attributeCode}
                            configDesc={details?.attributeName}
                            configRemark={details?.remark}
                            eventPoint={details?.epNo}
                            configDataType={details?.attributeDataType}
                            showAICompletionButton={false}
                            needDSLConvert={needDSLConvert}
                            onDSLConvertChange={setNeedDSLConvert}
                            onGetCompileParams={onGetCompileParams}
                          />
                        ),
                      },
                      {
                        key: '2',
                        label: '属性校验',
                        children: (
                          <AttributeValidationConfig
                            value={item?.validatorConfigList}
                            readOnly={true}
                            epNo={details?.epNo}
                            validateType="REQUEST"
                          />
                        ),
                      },
                    ]}
                  />
                </Panel>
              </Collapse>
            </>
          )

        })}
      </Card>
      <CommonHistoryList
        historyType={historyType}
        ruleNo={details?.code}
        editAuth={isCanOption(roles, ['standard_attribute:edit', 'B00000020'])}
      />

      <div className="details_footer">
        <div className="details_footer_left"></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/cp-manager/attrbute-script')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}></ModalTest>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, attributeCategorySelect },
  } = state.common
  return { attributeDataTypeSelect, attributeCategorySelect }
}
export default connect(mapStateToProps)(DetailsView)
