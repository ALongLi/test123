import React, { useEffect, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Modal, message } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import HistoryList from '../Component/History'
import { ModalTest } from '@/components/ScriptTest/index'
import { validUnitList } from '@/config/bwconfig'
// import { parseScript } from '@/services/feature-manage'
import { compile, parse } from '@/services/script'
import { querystring } from '@ctrip/nfes-util'
import styles from './index.module.scss'
// import { codeToVal } from '@/utils'
import { useSetState } from 'ahooks'
import { isCanOption } from '@/utils/member'
const DetailsView = (props) => {
  const { goto, details, roles } = props
  const actionRef = useRef()
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'BWLIST_RULE',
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
              title: '配置编号',
              dataIndex: 'ruleNo',
            },
            {
              title: '名单库编号',
              dataIndex: 'listNo',
            },
            {
              title: '有效期',
              dataIndex: 'valid',
              render: (val, record) => {
                const unit = validUnitList.filter((item) => {
                  return item.value == record.validUnit
                })
                return <span>{`${val}${unit[0]?.label}`}</span>
              },
            },
            {
              title: '版本号',
              dataIndex: 'version',
            },

            {
              title: '配置描述',
              dataIndex: 'ruleDesc',
            },
          ]}></ProDescriptions>
      </Card>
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
          onCompile={onCompile}
        />
      </Card>
      <HistoryList
        ruleNo={details?.ruleNo}
        data={details?.historyVos}
        editAuth={isCanOption(roles, ['nse_feature:edit','B00000031'])}
      />

      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/list-rule')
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
