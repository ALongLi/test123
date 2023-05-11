/*
 * @Author: zhenwangYang
 * @Date: 2023-1-20
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览查看
 */
import React, { useState, useRef } from 'react'
import { Card, Tag } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
import EditTableContract from '../../Components/EditTableContractAttr'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { useAsyncEffect } from 'ahooks'
import { getAttributes } from '../Details'
import './index.scss'

const Details = (props) => {
  const { details, roles } = props
  const [scenesList, setScenesList] = useState({
    scenesListEnum: {},
    defaultValue: [],
  })
  // 契约-入参信息(基础属性)
  const inputTableRefBasic = useRef()
  const [basicAttributes, setBasicAttributes] = useState(
    () => getAttributes(details?.basicAttributes) || []
  )
  // 契约-入参信息(扩展属性)
  const inputTableRefExtend = useRef()
  const [extendAttributes, setExtendAttributes] = useState(
    () => getAttributes(details.extendAttributes) || []
  )
  // 契约-入参信息(拼接属性)
  const inputTableRefComplex = useRef()
  const [complexAttributes, setInputComplexAttributes] = useState(
    () => getAttributes(details.complexAttributes) || []
  )
  useAsyncEffect(async () => {
    if (details?.epNo) {
      await getAllScenesInCpFun(details?.epNo)
    }
  }, [])
  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    if (res.code === '0') {
      let scenesListEnum = {}
      let defaultValue = []
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
      setScenesList({
        scenesListEnum,
        defaultValue,
      })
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
      {/* 契约-入参信息(基础属性) */}
      <EditTableContract
        title="契约-入参信息(基础属性)"
        tableRef={inputTableRefBasic}
        dataSource={basicAttributes}
        setDataSource={setBasicAttributes}
        type={'view'}
        scenesList={scenesList}
      />
      {/* 契约-入参信息(扩展属性) */}
      <EditTableContract
        title="契约-入参信息(扩展属性)"
        tableRef={inputTableRefExtend}
        dataSource={extendAttributes}
        setDataSource={setExtendAttributes}
        type={'view'}
        scenesList={scenesList}
      />
      {/* 契约-入参信息(拼接属性) */}
      <EditTableContract
        title="契约-入参信息(拼接属性)"
        tableRef={inputTableRefComplex}
        dataSource={complexAttributes}
        setDataSource={setInputComplexAttributes}
        type={'view'}
        scenesList={scenesList}
      />
      <div>
        <CommonHistoryList
          historyType="CONTRACT_ATTRIBUTES"
          ruleNo={details?.configNo}
          editAuth={isCanOption(roles, ['contract_attributes:edit'])}
        />
      </div>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect },
    userInfo: { roles },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect, roles }
}
export default connect(mapStateToProps)(Details)
