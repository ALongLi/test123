import { CodeEditor } from '@/components/CodeEditor'
import CommonHistoryList from '@/components/CommonHistoryList'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { Button, Card, Input, message, Modal, Select, Space, Table } from 'antd'
import { useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'

import { ModalTest } from '@/components/ScriptTest/index'
import { useAsyncEffect, useSetState } from 'ahooks'

import { compile } from '@/services/script'
import { platform, platformEnum } from '@/utils'
import { getWorkDomain } from '@/utils/common'
import { isCanOption } from '@/utils/member'
import { querystring } from '@ctrip/nfes-util'
import { runModeEnum, valueTypeEnum } from '../operate'
import { getDataBloodLineType } from '@/services/blood-line/index'
const DetailsView = (props) => {
  const { featureEnum, goto, details, roles } = props

  const actionRef = useRef()
  const [dataBloodLineType, setDataBloodLineType] = useState([])

  const [isModalVisible, setIsModalVisible] = useState(false)
  const workDomain = getWorkDomain() //取当前登录用户的风险域
  const [dvType, setDvType] = useState(details?.dvType)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'View',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    ruleNo: querystring('ruleNo', location.href),
    ruleVersion: querystring('ruleVersion', location.href),
    dvType: details?.dvType,
  })
  const [inputParams, setInputParams] = useState([])

  useEffect(() => {
    if (details) {
      setInputParams(details?.inputParameter)
      setScriptInfo({ scriptBody: details?.script })
    }
  }, [])

  useAsyncEffect(async () => {
    const { code, body } = await getDataBloodLineType()
    setDataBloodLineType(body)
  }, [])
  /**
   *
   * @param {String} editorVal  编辑器输入得内容
   */
  const onTest = async () => {
    let res = await compile({
      ...scriptInfo,
      dvType,
      scriptBody: details?.script,
      paramDtoList: details?.inputParameter,
      valueType: null,
    })
    setScriptInfo({ ...setScriptInfo, dvType })
    if (res.code != '0') {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
      return false
    }
    setIsModalVisible(true)
  }
  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    let res = await compile({
      ...scriptInfo,
      dvType,
      scriptBody: details?.script,
      paramDtoList: details?.inputParameter,
      valueType: null,
    })
    if (res.code === '0') {
      message.success('编译成功')
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
      // notification['error']({
      //   message: '编译!!!',
      //   description: res.message,
      //   duration: 6,
      //   key: 'compileError',
      // })
    }
  }
  return (
    <div className="con-bg">
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          // request={async () => {
          //   return Promise.resolve({
          //     success: true,
          //     data: {
          //     },
          //   })
          // }}
          column={1}
          columns={[
            {
              title: '视图名称',
              dataIndex: 'dvName',
              copyable: true,
            },
            {
              title: '视图描述',
              dataIndex: 'desc',
            },
            {
              title: '返回类型',
              dataIndex: 'returnType',
            },
            {
              title: '适用范围',
              dataIndex: 'dvScopeTypeDesc',
            },
            {
              title: '视图类型',
              dataIndex: 'dvTypeDesc',
            },
            {
              title: '有成本收费',
              dataIndex: 'runMode',
              render: (val) => {
                return runModeEnum?.filter((item) => item?.value === val)?.[0]?.['label']
              },
            },
            {
              title: '视图使用标记',
              dataIndex: 'configMark',
              valueEnum: {
                Deprecated: '待下线',
                Normal: '正常使用',
                Disable: '禁止使用',
              },
            },
            details?.configMark == 'Deprecated' && {
              title: '替代视图推荐',
              dataIndex: 'replaceConfigNo',
              render: (val) => {
                return (
                  <a
                    href={`/feature-manage/data-view/detailsView?ruleNo=${val}`}
                    target="_blank"
                    rel="noreferrer">
                    {val}
                  </a>
                )
              },
            },
            {
              title: '视图备注',
              dataIndex: 'remark',
            },
          ]}>
          {/* <ProDescriptions.Item dataIndex="scriptBody" label="脚本信息" valueType="code">

        </ProDescriptions.Item> */}
        </ProDescriptions>
      </Card>

      <Card
        title="入参信息"
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        <ProTable
          bordered
          className="no_padding"
          dataSource={details?.inputParameter}
          columns={[
            {
              title: '显示名称',
              dataIndex: 'paramName',
              copyable: true,
            },
            {
              title: '取值类型',
              dataIndex: 'valueType',
              valueEnum: valueTypeEnum,
            },
            {
              title: '数据类型',
              dataIndex: 'dataType',
            },
            {
              title: '取值(属性/常量)',
              dataIndex: 'paramValue',
            },
            {
              title: '描述',
              dataIndex: 'paramDesc',
            },
            {
              title: '血缘类型',
              dataIndex: 'dataBloodLineType',
              valueType: 'select',
              fieldProps: {
                // options: [
                //   window.tenantAndDomain?.rsk_tenant_id == 'finance'
                //     ? {
                //         label: 'counter名称',
                //         value: 'Counter',
                //       }
                //     : null,
                //   {
                //     label: '名单名称',
                //     value: 'BWList',
                //   },
                //   {
                //     label: '决策表名称',
                //     value: 'DecisionTable',
                //   },
                //   {
                //     label: '模型名称',
                //     value: 'Model',
                //   },
                //   {
                //     label: '实时宽表名称',
                //     value: 'WideTable',
                //   },
                //   window.tenantAndDomain?.rsk_tenant_id == 'finance'
                //     ? {
                //         label: 'maxx名称',
                //         value: 'Maxx',
                //       }
                //     : null,
                // ].filter(Boolean),
                options: dataBloodLineType,
              },
            },
            {
              title: '异常值',
              dataIndex: 'illegalValues',
              render: (text, { illegalValues }, index) => {
                console.log('text', { illegalValues }, index)
                return illegalValues?.map((item, index) => {
                  return (
                    <Input.Group compact key={`${item.key}`}>
                      <Select defaultValue={item.illegalValueType || 'common'} disabled>
                        <Select.Option value="common">常规</Select.Option>
                        <Select.Option value="regex">正则</Select.Option>
                      </Select>
                      <Input style={{ width: '50%' }} defaultValue={item.value} disabled />
                    </Input.Group>
                  )
                })
              },
            },
          ]}
          search={false}
          pagination={false}
          // options={{
          //   search: false,
          //   show: false,
          //   density: false,
          //   fullScreen: true,
          //   setting: true,
          //   reload: false,
          // }}
          options={false}
        />
      </Card>
      {!details?.isGlobal && (
        <Card
          title="脚本信息"
          variant="borderless"
          style={{
            marginTop: '20px',
          }}>
          <CodeEditor
            side={false}
            value={details?.script}
            onTest={onTest}
            onCompile={onCompile}
            originalScript={details?.script}
            historyType="DATA_VIEW"
            // historyList={historyList}
            ruleNo={details?.dvName}
            configName={details?.dvName}
            configDesc={details?.dvDesc}
            configDataType={details?.returnType}
            showAICompletionButton={false}
          />
        </Card>
      )}

      <Card title="视图预览" variant="borderless">
        <div>{details?.dvPreview}</div>
      </Card>
      <Card
        title="出参信息"
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        <Table
          style={{ border: '1px solid #E5E5E5' }}
          dataSource={details?.outputMapping}
          columns={[
            {
              title: '出参名',
              dataIndex: 'alias',
            },
            {
              title: '全路径',
              dataIndex: 'path',
            },
          ]}
        />
      </Card>
      <CommonHistoryList
        historyType="DATA_VIEW"
        ruleNo={details?.dvName}
        editAuth={
          (workDomain == 'common' || platform == platformEnum.TENANT) &&
          isCanOption(roles, ['nse_data_view:edit', 'FP29181', 'B00000043']) &&
          !details?.isGlobal
        }
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/feature-manage/data-view')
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

export default DetailsView
