import React, { useRef,useEffect,useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Tag,message,Modal } from 'antd'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { CodeEditor } from '@/components/CodeEditor'
import { compile } from '@/services/script'
const DetailsView = (props) => {
  const { goto, details, roles } = props
  console.log("detailView---", details)
  const [state, setState] = useSetState({
    details: [],
   
 })
 const [isModalVisible, setIsModalVisible] = useState(false)
 const [dvType, setDvType] = useState(details?.dvType)
 const [scriptInfo, setScriptInfo] = useSetState({
   sceneType: 'View',
   scriptBody: '',
   scriptNo: '',
   scriptType: 'JAVA',
  //  ruleNo: querystring('ruleNo', location.href),
  //  ruleVersion: querystring('ruleVersion', location.href),
  // dvType: details?.dvType,
 })
 const [inputParams, setInputParams] = useState([])

 useEffect(() => {
  (async () => {
    console.log("details----",details)
  })()
}, [])
const onTest = async () => {
  let res = await compile({
    ...scriptInfo,
    dvType,
    scriptBody: details?.script,
    paramDtoList: details?.scriptText,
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
      scriptBody: details?.scriptText,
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
    
    }
  }
  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
         
          title=""
          dataSource={details}
          labelStyle={{
            width: '200px',
            justifyContent: 'flex-end',
          }}
          column={1}
          columns={[
            {
              title: '服务器应用号',
              dataIndex: 'appId',
            
            },
            {
              title: '服务器ip地址',
              dataIndex: 'ip',
             
            },
            {
              title: '脚本文件名',
              dataIndex: 'scriptName',
              
            },
            {
              title: '脚本字节码',
              dataIndex: 'scriptBytecode',
              copyable: true,
              
            },
          ]}></ProDescriptions>
      </Card>
      <Card
        title="脚本信息"
        bordered={false}
        style={{
          marginTop: '20px',
          marginBottom: '40px',
        }}>
        <CodeEditor
          side={false}
          value={details?.scriptText}
          onTest={onTest}
          onCompile={onCompile}
          originalScript={details?.scriptText}
          historyType="DATA_VIEW"
          // historyList={historyList}
          ruleNo={details?.dvName}
          showFooter={false}
        />
      </Card>
     
     

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/strategy-manage/push-action')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default DetailsView
