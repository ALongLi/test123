import React, { useEffect, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, message, Table } from 'antd'
import { connect } from 'react-redux'
import { getEnumMap } from '../../FeatureClassify/TableList'
import { CodeEditor } from '@/components/CodeEditor'
import CommonHistoryList from '@/components/CommonHistoryList'
import { ModalTest } from '@/components/ScriptTest/index'
// import { parseScript } from '@/services/feature-manage'
import { compile, parse } from '@/services/script'
import styles from './index.module.scss'
// import { codeToVal } from '@/utils'
import { useSetState } from 'ahooks'
import { isCanOption } from '@/utils/member'
import { querystring } from '@ctrip/nfes-util'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import { showCompileFailWithAI } from '@/utils/aiAnalyze'
const DetailsView = (props) => {
  const { featureEnum, goto, details, roles, query } = props
  const canUseAIChat = isCanOption(roles || [], ['B00000364'])
  const actionRef = useRef()
  const featureEnumMap = getEnumMap(featureEnum)
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Feature',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: details?.dataType || null,
    ruleNo: querystring('ruleNo', location.href),
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [needDSLConvert, setNeedDSLConvert] = useState(false)
  const [inputParams, setInputParams] = useState([])

  useEffect(() => {
    if (details?.warnMsg && details?.warnMsg.length != 0) {
      message.info(details?.warnMsg)
    }
  }, [details])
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
        needDSLConvert,
      })
      if (res2.code === '0') {
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
          needDSLConvert,
        })
        setIsModalVisible(true)
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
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
    // 先调用 parse 获取 paramDtoList
    const res = await parse({
      ...scriptInfo,
      scriptBody,
    })

    if (res.code === '0') {
      // 返回完整的编译参数，和 compile 调用时完全一致
      return {
        ...scriptInfo,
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
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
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
          dataSource={details}
          columns={[
            {
              title: '特征名称',
              dataIndex: 'fname',
              copyable: true,
            },
            {
              title: '特征描述',
              dataIndex: 'desc',
              ellipsis: true,
              render: (_, record) => {
                return <span>{record.desc}</span>
              },
            },
            {
              title: '特征分类',
              dataIndex: 'fcpath',
              // render: (item) => {
              //   const val = codeToVal(treeData, item, 'value', 'title')
              //   return val && <Tag>{val}</Tag>
              // },
            },
            {
              title: '特征数据类型',
              dataIndex: 'dataType',
              valueType: 'select',
              valueEnum: featureEnumMap,
            },
            {
              title: '特征使用标记',
              dataIndex: 'configMark',
              valueEnum: {
                Deprecated: '待下线',
                Normal: '正常使用',
                Disable: '禁止使用',
              },
            },
            details?.configMark == 'Deprecated' && {
              title: '替代变量推荐',
              dataIndex: 'replaceConfigNo',
              render: (val, { replaceConfigType }) => {
                return (
                  <a
                    href={
                      replaceConfigType == 'ATTRIBUTE'
                        ? `/cp-manager/attribute?current=1&pageSize=20&code=${val}`
                        : `/feature-manage/feature/detailsView?ruleNo=${val}`
                    }
                    target="_blank"
                    rel="noreferrer">
                    {val}
                  </a>
                )
              },
            },
            {
              title: '默认值',
              dataIndex: 'defaultValue',
            },
            {
              title: '特征异常值',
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
            // {
            //   title: '变更描述',
            //   dataIndex: 'comment',
            // },
          ]}></ProDescriptions>
      </Card>
      {!details?.warnMsg && (
        <Card
          title="脚本信息"
          style={{
            marginTop: '20px',
          }}>
          <CodeEditor
            side={false}
            value={details?.scriptBody}
            onTest={onTest}
            showFooter={true}
            originalScript={details?.scriptBody}
            historyType="FEATURE"
            ruleNo={details?.fname}
            onCompile={onCompile}
            configName={details?.fname}
            configDesc={details?.desc}
            configRemark={details?.remark}
            configDataType={details?.dataType}
            showAICompletionButton={false}
            needDSLConvert={needDSLConvert}
            onDSLConvertChange={setNeedDSLConvert}
            onGetCompileParams={onGetCompileParams}
          />
        </Card>
      )}
      {isCanOption(roles, ['M00000020']) && (
        <Card
          title="血缘关系 "
          style={{
            marginTop: '20px',
            marginBottom: '20px',
          }}>
          <a
            href={`/feature-manage/blood-line/list?nodeType=feature&ruleNo=${query.ruleNo}`}
            target="_blank"
            rel="noreferrer">
            特征血缘关系查询
          </a>
        </Card>
      )}
      <CommonHistoryList
        historyType="FEATURE"
        ruleNo={details?.fname}
        editAuth={isCanOption(roles, ['nse_feature:edit', 'B00000031']) && details?.currentDomain}
      />

      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/feature-manage/feature')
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
    featureList: { treeData, featureEnum },
  } = state.common
  return { treeData, featureEnum }
}
export default connect(mapStateToProps)(DetailsView)
