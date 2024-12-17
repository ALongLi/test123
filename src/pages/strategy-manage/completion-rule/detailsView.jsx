/*
 * @Author: zhenwangYang
 * @Date: 2023-1-20
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览查看
 */
import CommonHistoryList from '@/components/CommonHistoryList'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Card } from 'antd'
import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature/index'
// import './index.scss'
import { withNavigation } from '@/components/BasePage'
import GraphView from '@/components/Graph2/index'
import { getCompletionRuleDetail } from '@/services/rule-completion'
import { useAsyncEffect } from 'ahooks'

const Details = (props) => {
  const {
    query: { ruleNo, ruleVersion },
  } = props
  const myGraphRef = useRef()

  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const [scenes, setScenes] = useState({})
  const [details, setDetails] = useState({})

  const featureAsyncRef = useRef()
  // const [featureAsync, setFeatureAsync] = useState({ feature: [], scenes: {} })

  // useEffect(() => {
  //   ;(async () => {
  //     let scenes = { scenesListEnum: {}, defaultValue: [] }
  //     if (details.epNo) {
  //       scenes = await getAllScenesInCpFun(details.epNo)
  //     }
  //     setFeatureAsync({ feature: details.features || {}, scenes })
  //   })()
  // }, [])
  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    let scenesListEnum = {}
    let defaultValue = []
    if (res.code === '0') {
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
    }
    return {
      scenesListEnum,
      defaultValue,
    }
  }
  useAsyncEffect(async () => {
    if (ruleNo) {
      const { body } = await getCompletionRuleDetail({
        ruleNo,
        ruleVersion,
      })

      const { epNo } = body
      const scenesRes = await getAllScenesInCpFun(epNo)
      setScenes(scenesRes)
      setDetails(body)
    }
  }, [])
  return (
    <div className="cpDetails">
      <Card title="基本信息">
        <ProDescriptions
          //   actionRef={actionRef}
          title=""
          dataSource={details}
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          columns={[
            {
              title: '接入点',
              dataIndex: 'epNos',
            },
            {
              title: '场景',
              dataIndex: 'sceneCodes',
              render: (value) => {
                return <span>{value?.join(',')}</span>
              },
            },
            {
              title: '描述',
              dataIndex: 'desc',
            },
            {
              title: '备注',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>

      <Card
        title="配置信息"
        style={{
          marginTop: '20px',
        }}>
        <GraphView
          ref={myGraphRef}
          graphRef={myGraphRef}
          id="graph-strategy"
          configNo={ruleNo}
          configVersion={ruleVersion}
          configType="COMPLETION_RULE"
          graphData={details?.conditionExpression || ''}
          highlightID={[]}
          isRuleFlag
        />
      </Card>
      <EditTableContractFeature
        title="特征属性补齐"
        type="look"
        tableRef={featureAsyncRef}
        dataSource={details?.rules}
        featureInfos={details?.rules || []}
        scenesList={scenes}
      />
      <div>
        <CommonHistoryList
          historyType="COMPLETION_RULE"
          ruleNo={details?.ruleNo}
          editAuth={isCanOption(roles, ['B00000268'])}
        />
      </div>
    </div>
  )
}

export default withNavigation(Details)
