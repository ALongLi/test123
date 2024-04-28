/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约-入参信息
 */
import React, { useRef, useEffect, useState } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Switch, Checkbox, Button, Select, Modal, Input } from 'antd'
import { connect } from 'react-redux'
import { getAllRiskDomains } from '@/services/common'

// import { useSetState } from 'ahooks'
import './index.scss'
import './index.ctc.css'

const { Option } = Select

const getFeatureAsync = (list) => {
  let newList = list?.map((items, i) => {
    let newAsyncSupplyScenes = {}
    items?.asyncSupplyScenes?.forEach((item) => {
      const dataIndex = `asyncSupplyScenes-${item}`
      newAsyncSupplyScenes[dataIndex] = true
    })
    return {
      ...items,
      ...newAsyncSupplyScenes,
      id: (Date.now() + i).toString(),
    }
  })
  return newList || []
}

const EditTableView = (props) => {
  const {
    title,
    featureInfos,
    scenesList: { scenesListEnum = {} },
    tableRef,
  } = props
  const actionRef = useRef()
  const [allDomain, setAllDomain] = useState([])
  const [currentDomain, setCurrentDomain] = useState({
    code: props.currentDomain.code,
    isEdit: true,
  }) //风险域切换及是否可编辑，默认选中当前风险域
  const [dataSource, setDataSource] = useState(() => {
    //处理返回的详情数据，用于表格的显示
    let newInfo = {}
    for (let prop in featureInfos) {
      const { editAble, riskDomainDesc, features } = featureInfos[prop]
      newInfo[prop] = {
        editAble,
        features: getFeatureAsync(features),
        riskDomainDesc,
      }
    }
    return newInfo
  })
  useEffect(() => {
    ;(async () => {
      const riskdomain = await getAllRiskDomains()
      if (riskdomain.code == '0') {
        setAllDomain(riskdomain.body)
      }
    })()
  }, [])

  const columns2 = [
    {
      title: '特征英文名',
      dataIndex: 'featureCode',
      width: 150,
      valueType: 'select',
      render: (val, row) => {
        const type = row.featureDataType != undefined ? `(${row.featureDataType})` : ''
        const name = row.featureName != undefined ? `(${row.featureName})` : ''
        return (
          <a
            href={`/feature-manage/feature/detailsView?ruleNo=${row.featureCode}`}
            target="_blank"
            rel="noreferrer">{`${row.featureCode || ''}${type}${name}`}</a>
        )
      },
    },
  ]
  const scenesListEnumList = Object.keys(scenesListEnum)
  const scenesChildrenColumns = scenesListEnumList?.map((item) => {
    const dataIndex = `asyncSupplyScenes-${item}`
    const title = item
    return {
      title: title,
      dataIndex: dataIndex,
      render: (_, row) => {
        return row[dataIndex] == true ? <span className="fwb">true</span> : <span>false</span>
      },
      valueType: 'switch',
      width: 100,
      align: 'center',
    }
  })
  columns2.push(...scenesChildrenColumns)
  const renderDomain = () => {
    const list = allDomain.map((item) => {
      const { key, value } = item
      return (
        <Button
          key={key}
          className="mr5 mb5"
          style={currentDomain.code == key ? { background: '#1890ff', color: '#fff' } : null}
          onClick={() => {
            setCurrentDomain({ code: key, isEdit: featureInfos[key].editAble })
          }}>
          {value}
        </Button>
      )
    })
    return <div className="domainListBorder">{list}</div>
  }
  return (
    <div className="editTableInput">
      <Card title={title}>
        <div>{renderDomain()}</div>
        {currentDomain.code != '' && (
          <EditableProTable
            scroll={{
              x: 600 + Object.keys(scenesListEnum)?.length * 100,
            }}
            bordered
            actionRef={actionRef}
            value={dataSource[currentDomain.code]?.features || []}
            rowKey="id"
            headerTitle=""
            recordCreatorProps={false}
            columns={columns2}
            toolBarRender={() => []}
            pagination={false}
          />
        )}
      </Card>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, contractDataType },
    userInfo: { currentDomain },
  } = state.common
  return { attributeDataTypeSelect, contractDataType, currentDomain }
}
export default connect(mapStateToProps)(EditTableView)
