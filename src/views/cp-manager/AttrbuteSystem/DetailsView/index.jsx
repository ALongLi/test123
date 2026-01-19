/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-5-11
 * @LastEditors: zhenwangYang
 * @Description: 属性管理
 */
import React, { useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, message, Table } from 'antd'
import { querystring } from '@ctrip/nfes-util'
import { connect } from 'react-redux'
import { CodeEditor } from '@/components/CodeEditor'
import CommonHistoryList from '@/components/CommonHistoryList'
import { ModalTest } from '@/components/ScriptTest/index'
import { compile, parse } from '@/services/script'
import { useSetState } from 'ahooks'
import { isCanOption } from '@/utils/member'
import { getEnumMap } from '@/utils'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import { showCompileFailWithAI } from '@/utils/aiAnalyze'
const DetailsView = (props) => {
  const { goto, details, roles, attributeDataTypeSelect, attributeCategorySelect } = props
  const canUseAIChat = isCanOption(roles || [], ['B00000348'])
  const actionRef = useRef()
  const historyType = 'SYSTEM_ATTRIBUTE'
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
    ruleNo: querystring('ruleNo', location.href),
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [inputParams, setInputParams] = useState([])
  // 脚本测试 --end
  /**
   *测试脚本
   */
  const onTest = async (value) => {
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
      })
      if (res2.code === '0') {
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
        })
        setIsModalVisible(true)
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptBody: value,
        },
        canUseAIChat,
      })
    }
  }
  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptBody: value,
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
          dataSource={details}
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
              dataIndex: 'attributeCategory',
              valueEnum: attributeCategoryEnum,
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
      {(!details?.isGlobal) && (
        <Card
          title="脚本信息"
          style={{
            marginTop: '20px',
          }}>
          <CodeEditor
            side={false}
            value={details?.valueScript}
            onTest={onTest}
            showFooter={true}
            onCompile={onCompile}
            historyType={historyType}
            originalScript={details?.valueScript}
            ruleNo={details?.code}
            configName={details?.attributeCode}
            configDesc={details?.attributeName}
            configRemark={details?.remark}
            configDataType={details?.attributeDataType}
            showAICompletionButton={false}
          />
        </Card>

      )}

      <CommonHistoryList
        historyType={historyType}
        ruleNo={details?.code}
        // editAuth={isCanOption(roles, ['FP30610']) && !details?.isGlobal}
        editAuth={isCanOption(roles, ['system_attribute:edit', 'FP30610', 'B00000207']) && !details?.isGlobal}
      />

      <div className="details_footer">
        <div className="details_footer_left"></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/cp-manager/attrbute-system')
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
