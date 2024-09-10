/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-6
 * @LastEditors: zhenwangYang
 * @Description: 业务契约管理
 */
import React, { useState, useRef } from 'react'
import { Card, Tag } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
import EditTableOutput from '../../Components/EditTableOutput'
import EditTableInput from '../../Components/EditTableContractBus'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
// import { deepClone } from '@/utils'
import { connect } from 'react-redux'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { useAsyncEffect, useSetState } from 'ahooks'
import { arrayTreeAddId } from '../Details'
import './index.scss'
const arrTreeAddDataIndex = (newList = []) => {
  newList?.forEach((ele) => {
    ele?.containsScenes?.forEach((item) => {
      const dataIndex = `${item}-contains`
      ele[dataIndex] = true
    })
    ele?.requiredScenes?.forEach((item) => {
      const dataIndex = `${item}-required`
      ele[dataIndex] = true
    })
    if (ele?.children?.length > 0) {
      arrTreeAddDataIndex(ele?.children)
    }
  })
  return newList
}
const Details = (props) => {
  const { details, roles } = props
  // const [form] = Form.useForm()
  // 契约-入参信息
  const inputTableRef = useRef()
  const [dataSource, setDataSource] = useState(() => {
    let inputConfigs = arrayTreeAddId(details?.inputConfigs)
    return arrTreeAddDataIndex(inputConfigs)
  })
  const [scenesList, setScenesList] = useState({
    scenesListEnum: {},
    defaultValue: [],
  })
  // 契约-出参信息
  const outputTableRef = useRef()
  const [outputBasicAttributeTree, setOutputBasicAttributeTree] = useState(
    () => arrayTreeAddId(details.outPutConfigs) || []
  )
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysInputBasic: [],
    editableKeysOutputBasic: [],
  })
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
      <EditTableInput
        title="契约-入参信息"
        tableRef={inputTableRef}
        dataSource={dataSource}
        setDataSource={setDataSource}
        type={'view'}
        setEditableRowKeys={(val) => {
          setEditableRowKeys({
            editableKeysInputBasic: val,
          })
        }}
        editableKeys={editableKeys?.editableKeysInputBasic}
        scenesList={scenesList}
      />
      <EditTableOutput
        title="契约-出参信息"
        tableRef={outputTableRef}
        dataSource={outputBasicAttributeTree}
        setDataSource={setOutputBasicAttributeTree}
        type={'view'}
        setEditableRowKeys={(val) => {
          setEditableRowKeys({
            editableKeysOutputBasic: val,
          })
        }}
        editableKeys={editableKeys?.editableKeysOutputBasic}
      />
      <div>
        <CommonHistoryList
          historyType="RISK_CONTRACT"
          ruleNo={details?.configNo}
          editAuth={isCanOption(roles, ['risk_contract:edit','B00000017'])}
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
