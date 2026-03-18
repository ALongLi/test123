import { CodeEditor } from '@/components/CodeEditor'
import CommonHistoryList from '@/components/CommonHistoryList'
import { ModalTest } from '@/components/ScriptTest/index'
import { view } from '@/services/func'
import { compile } from '@/services/script'
import { platform, platformEnum } from '@/utils'
import { getWorkDomain } from '@/utils/common'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { querystring } from '@ctrip/nfes-util'
import { useSetState } from 'ahooks'
import { Button, Card, Input, message, Modal, Select, Space, Table } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const DetailsView = () => {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const navigate = useNavigate()

  const actionRef = useRef()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [details, setDetails] = useState({})
  const workDomain = getWorkDomain() //取当前工作域
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Function',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    ruleNo: querystring('ruleNo', location.href),
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [inputParams, setInputParams] = useState([])

  useEffect(() => {
    ;(async () => {
      let { body } = await view({
        ruleNo: scriptInfo.ruleNo,
        ruleVersion: scriptInfo.ruleVersion,
      })
      setDetails({
        ...body,
        useContextClass: body?.useContextClass || false,
      })
      setInputParams(body?.inputs)
      setScriptInfo({ scriptBody: body?.scriptBody, valueType: body?.returnType })
    })()
  }, [])
  /**
   *
   * @param {String} editorVal  编辑器输入得内容
   */
  const onTest = async () => {
    let res = await compile({
      sceneType: 'Function',
      scriptNo: '',
      scriptType: 'JAVA',
      scriptBody: details?.scriptBody,
      paramDtoList: details?.inputs,
      valueType: details?.returnType,
    })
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
  const onCompile = async () => {
    let res = await compile({
      ...scriptInfo,
      scriptBody: details?.scriptBody,
      paramDtoList: details?.inputs,
      valueType: details?.returnType,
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
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '函数名称',
              dataIndex: 'funcName',
              copyable: true,
            },
            {
              title: '函数描述',
              dataIndex: 'funcDesc',
              ellipsis: true,
            },
            {
              title: '函数返回值类型',
              dataIndex: 'returnType',
              valueType: 'select',
            },
            {
              title: '是否使用上下文',
              dataIndex: 'useContextClass',
              valueType: 'switch',
              fieldProps: {
                checkedChildren: '是',
                unCheckedChildren: '否',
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
        <Table
          dataSource={details?.inputs}
          rowKey="paramName"
          columns={[
            {
              title: '参数名',
              dataIndex: 'paramName',
              copyable: true,
            },
            {
              title: '参数描述',
              dataIndex: 'paramDesc',
              valueType: 'select',
            },
            {
              title: '参数类型',
              dataIndex: 'dataType',
              ellipsis: true,
            },
            {
              title: '血缘类型',
              dataIndex: 'dataBloodLineType',
              ellipsis: true,
              valueType: 'select',
              render: (text, { dataBloodLineType }, index) => {
                const enumData = {
                  DecisionTable: '决策表名称',
                  Model: '模型名称',
                }
                return enumData[dataBloodLineType]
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
        />
      </Card>
      {!details.isGlobal && (
        <Card
          title="脚本信息"
          variant="borderless"
          style={{
            marginTop: '20px',
          }}>
          <CodeEditor
            side={false}
            value={details?.scriptBody}
            onTest={onTest}
            originalScript={details?.scriptBody}
            historyType="FUNCTION"
            ruleNo={details?.funcName}
            onCompile={onCompile}
            configName={details?.funcName}
            configDesc={details?.funcDesc}
            configDataType={details?.returnType}
            showAICompletionButton={false}
          />
        </Card>
      )}

      <CommonHistoryList
        historyType="FUNCTION"
        ruleNo={details?.funcName}
        editAuth={
          (workDomain == 'common' || platform == platformEnum.TENANT) &&
          isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179']) &&
          !details?.isGlobal
        }
      />
      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              navigate('/feature-manage/func')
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
