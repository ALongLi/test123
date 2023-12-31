import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, message, Modal, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import styles from './index.module.scss'

import { view } from '@/services/custom-decision'
import { getEnumMap } from '@/utils'
import { useSelector } from 'react-redux'
// import EditTable from '../components/EditTable'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { isCanOption } from '@/utils/member'
// import { parseScript } from '@/services/feature-manage'
import CommonHistoryList from '@/components/CommonHistoryList'
import { compile, parse } from '@/services/script'
import { querystring } from '@ctrip/nfes-util'
import { useSetState } from 'ahooks'
const DetailsView = (props) => {
  const { goto, roles } = props
  const [details, setDetails] = useState({})

  // const [sceneList, setSceneList] = useState([])
  // const [scenesCustoms, setScenesCustoms] = useState(() => details.scenesCustoms || [])
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)

  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const actionRef = useRef()

  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'CUSTOM_DECISION',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: details?.dataType || null,
    eventPoint: details?.epNo || null,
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
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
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
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }
  useEffect(() => {
    ;(async () => {
      const searchParams = new URL(location.href).searchParams
      const ruleNo = searchParams.get('ruleNo') || ''
      const ruleVersion = +searchParams.get('ruleVersion') || ''
      const { body } = await view({
        code: ruleNo,
        version: ruleVersion,
      })
      setDetails(body || {})
      setScriptInfo({
        eventPoint: body?.epNo || null,
      })

      // setScenesCustoms(body.scenesCustoms || [])

      // const { body: sceneList } = await getSceneSelectList({ epNo: body.epNo })
      // const sceneEnum = sceneList.reduce((pre, cur) => {
      //   pre[cur.key] = cur.key + '-' + cur.value
      //   return pre
      // }, {})
      // setSceneList(sceneEnum)
    })()
  }, [location.href])

  return (
    <div className="con-bg">
      <Card title="基本信息" bordered={false}>
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '自定义决策结果编号',
              dataIndex: 'code',
              copyable: true,
            },
            {
              title: '自定义决策结果名称',
              dataIndex: 'name',
              // valueType: 'select',
            },
            {
              title: '接入点',
              dataIndex: 'epNo',
              valueEnum: eventPointSelectEnum,
              ellipsis: true,
            },
            // {
            //   title: '场景',
            //   dataIndex: 'sceneCodes',
            //   render:(value)=>{
            //     if(!value || value.length==0){
            //       return 'ALL'
            //     }
            //     return <span>{value?.join(',')}</span>
            //   }
            // },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}>
          {/* <ProDescriptions.Item dataIndex="scriptBody" label="脚本信息" valueType="code">

        </ProDescriptions.Item> */}
        </ProDescriptions>
      </Card>

      {/* <Card
        title="场景信息"
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
        <EditTable
          className="no_padding"
          optionsList={sceneList}
          dataSource={scenesCustoms}
          setDataSource={setScenesCustoms}
          type={'view'}
        />
      </Card> */}

      <Card
        title="脚本信息"
        style={{
          marginTop: '20px',
        }}>
        <CodeEditor
          side={false}
          value={details?.scriptBody}
          originalScript={details?.scriptBody}
          historyType="CUSTOM_DECISION"
          ruleNo={details?.code}
          onTest={onTest}
          showFooter={true}
          onCompile={onCompile}
        />
      </Card>
      {details?.code && (
        <CommonHistoryList
          historyType="CUSTOM_DECISION"
          ruleNo={details.code}
          editAuth={isCanOption(roles, ['custom_decision:edit'])}
        />
      )}
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            id="returnListBtn"
            type="primary"
            onClick={() => {
              goto('/strategy-manage/custom-decision')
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
