/*
 * @Author: zhenwangYang
 * @Date: 2023-1-20
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览查看
 */
import React, { useState, useRef, useEffect } from 'react'
import { Card, Tag } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import EditTableFeatureView from '../../Components/EditTableContractFeatureView'
import './index.scss'
import { useLoaderData, useRouteLoaderData } from 'react-router-dom'

const Details = (props) => {
  const { details, roles } = props
  const featureAsyncRef = useRef()
  const { featureMakeup } = useRouteLoaderData('contract-manage')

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
      <EditTableFeatureView
        title="特征异步补全"
        tableRef={featureAsyncRef}
        dataSource={featureAsync.feature}
        featureInfos={details.featureInfos || {}}
        scenesList={featureAsync.scenes}
      />
      <div>
        <CommonHistoryList
          historyType="CONTRACT_ATTRIBUTES"
          ruleNo={details?.configNo}
          // editAuth={featureMakeup}
          editAuth={isCanOption(roles, ['contract_attributes:edit','B00000009']) && featureMakeup}
        />
      </div>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect, attributeDataTypeSelect },
    // enumList: { attributeDataTypeSelect, contractDataType }
    userInfo: { roles },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect, roles, attributeDataTypeSelect }
}
export default connect(mapStateToProps)(Details)
