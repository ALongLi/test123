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
import { Card, Tag } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature'
// import './index.scss'
import { withNavigation } from '@/components/BasePage'
import { getAttrMakeupDetail } from '@/services/feature-manage/attr-completion'
import { useAsyncEffect } from 'ahooks'

const Details = (props) => {
  const {
    query: { ruleNo, ruleVersion },
  } = props

  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const [scenes, setScenes] = useState({})
  const [details, setDetails] = useState({})

  const featureAsyncRef = useRef()
  const [featureAsync, setFeatureAsync] = useState({ feature: [], scenes: {} })

  useEffect(() => {
    ;(async () => {
      let scenes = { scenesListEnum: {}, defaultValue: [] }
      if (details.epNo) {
        scenes = await getAllScenesInCpFun(details.epNo)
      }
      setFeatureAsync({ feature: details.features || {}, scenes })
    })()
  }, [])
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
    const { body } = await getAttrMakeupDetail({
      configNo: ruleNo,
      ruleVersion,
    })

    const { epNo, features } = body
    const scenesRes = await getAllScenesInCpFun(epNo)
    setScenes(scenesRes)
    setDetails(body)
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
              dataIndex: 'epNo',
              render: (item) => {
                return <Tag key={item}>{item}</Tag>
              },
            },
          ]}></ProDescriptions>
      </Card>
      <EditTableContractFeature
        title="属性异步补全"
        type="look"
        tableRef={featureAsyncRef}
        dataSource={details?.attributes}
        featureInfos={details?.attributes || []}
        scenesList={scenes}
      />
      <div>
        <CommonHistoryList
          historyType="ATTRIBUTE_MAKEUP"
          ruleNo={details?.configNo}
          editAuth={isCanOption(roles, ['attribute_makeup:edit','B00000037'])}
        />
      </div>
    </div>
  )
}

export default withNavigation(Details)
