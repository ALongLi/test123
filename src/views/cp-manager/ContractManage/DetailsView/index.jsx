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
import EditTableContract from '../../Components/EditTableContractAttr'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { useAsyncEffect } from 'ahooks'
import { getAttributes } from '../Details'
import { getEnumMap } from '@/utils'
import './index.scss'

const Details = (props) => {
  const { details, roles, attributeDataTypeSelect } = props
  const attributeDataTypeSelectMap = getEnumMap(attributeDataTypeSelect)
  const [attributes, setAttributes] = useState({
    basicAttributes: [],
    extendAttributes: [],
    complexAttributes: [],
    scenesList: {},
  })
  // 契约-入参信息(基础属性)
  const inputTableRefBasic = useRef()
  // 契约-入参信息(扩展属性)
  const inputTableRefExtend = useRef()
  // 契约-入参信息(拼接属性)
  const inputTableRefComplex = useRef()

  useEffect(() => {
    ;(async () => {
      let scenesList = { scenesListEnum: {}, defaultValue: [] }
      if (details.epNo) {
        scenesList = await getAllScenesInCpFun(details.epNo)
      }
      const basicAttributes =
        getAttributes(details?.basicAttributes, attributeDataTypeSelectMap) || []
      const extendAttributes =
        getAttributes(details.extendAttributes, attributeDataTypeSelectMap) || []
      const complexAttributes =
        getAttributes(details.complexAttributes, attributeDataTypeSelectMap) || []

      setAttributes({
        basicAttributes,
        extendAttributes,
        complexAttributes,
        scenesList,
      })
    })()
  }, [])

  useAsyncEffect(async () => {
    if (details?.epNo) {
      await getAllScenesInCpFun(details?.epNo)
    }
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
      {/* 契约-入参信息(基础属性) */}
      <EditTableContract
        title="契约-入参信息(基础属性)"
        tableRef={inputTableRefBasic}
        dataSource={attributes.basicAttributes}
        setDataSource={(value) => {
          setAttributes({ ...attributes, basicAttributes: value })
        }}
        type={'view'}
        scenesList={attributes.scenesList}
      />
      {/* 契约-入参信息(扩展属性) */}
      <EditTableContract
        title="契约-入参信息(扩展属性)"
        tableRef={inputTableRefExtend}
        dataSource={attributes.extendAttributes}
        setDataSource={(value) => {
          setAttributes({ ...attributes, extendAttributes: value })
        }}
        type={'view'}
        scenesList={attributes.scenesList}
      />
      {/* 契约-入参信息(拼接属性) */}
      <EditTableContract
        title="契约-入参信息(拼接属性)"
        tableRef={inputTableRefComplex}
        dataSource={attributes.complexAttributes}
        setDataSource={(value) => {
          setAttributes({ ...attributes, complexAttributes: value })
        }}
        type={'view'}
        scenesList={attributes.scenesList}
      />
      <div>
        <CommonHistoryList
          historyType="CONTRACT_ATTRIBUTES"
          ruleNo={details?.configNo}
          editAuth={isCanOption(roles, ['contract_attributes:edit', 'B00000009'])}
        />
      </div>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, attributeDataTypeSelect },
    // enumList: { attributeDataTypeSelect, contractDataType }
    userInfo: { roles },
  } = state.common
  return { eventPointSelect, roles, attributeDataTypeSelect }
}
export default connect(mapStateToProps)(Details)
