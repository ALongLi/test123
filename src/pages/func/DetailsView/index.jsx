import React, { useEffect, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Table, Modal, message } from 'antd'
import { connect } from 'react-redux'
import { CodeEditor } from '@/components/CodeEditor'
import styles from './index.module.scss'
import CommonHistoryList from '@/components/CommonHistoryList'
import { useSetState } from 'ahooks'
import { ModalTest } from '@/components/ScriptTest/index'
import { isCanOption } from '@/utils/member'
import { getCookie } from '@ctrip/nfes/util'
import { getAuthDomainKey } from '@/utils'
import { compile } from '@/services/script'
const DetailsView = (props) => {
  const { goto, details, roles } = props
  const actionRef = useRef()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code
  console.log(details)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Function',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
  })
  const [inputParams, setInputParams] = useState([])

  useEffect(() => {
    if (details) {
      setInputParams(details?.inputs)
      setScriptInfo({ scriptBody: details?.scriptBody, valueType: details?.returnType })
    }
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
      <Card title="基本信息" bordered={false}>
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
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
        <Table
          dataSource={details?.inputs}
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
          ]}
        />
      </Card>
      <Card
        title="脚本信息"
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
        <CodeEditor
          side={false}
          value={details?.scriptBody}
          onTest={onTest}
          onCompile={onCompile}
        />
      </Card>
      <CommonHistoryList
        historyType="FUNCTION"
        ruleNo={details.funcName}
        editAuth={workDomain == 'common' && isCanOption(roles, ['nse_feature_function:edit'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('feature-manage/func')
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
  } = state
  return { treeData, featureEnum }
}
export default connect(mapStateToProps)(DetailsView)
