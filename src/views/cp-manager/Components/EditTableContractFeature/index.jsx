/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约-入参信息
 */
import React, { useRef, useEffect, useState, useImperativeHandle, useLayoutEffect } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Switch, Checkbox, Button, Select, Modal, Input } from 'antd'
const { TextArea } = Input
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { deepClone, generateUUID } from '@/utils'
import { connect } from 'react-redux'
import { getFeatureList } from '@/services/feature-manage'
import { getFuzzyFeature } from '@/services/cp-manager/contract-manage'
import { getAllRiskDomains } from '@/services/common'

// import { useSetState } from 'ahooks'
import './index.scss'

const { Option } = Select

let timeid = null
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
/**
 *
 * @param {*} list
 * @returns 提交时转化值 用于将值转化为提交后端的数据
 */
const transformFeature = (list) => {
  let newList = list?.map((item) => {
    const reg = /^asyncSupplyScenes-/g
    let asyncSupplyScenes = []
    Object.keys(item).forEach((ele) => {
      if (ele.indexOf('asyncSupplyScenes-') === 0 || reg.test(ele)) {
        if (item[ele]) {
          const scene = ele.replace(reg, '')
          asyncSupplyScenes.push(scene)
        }
      }
    })
    // const option = item['options']?.filter((item) => {
    //   return item.
    // })
    return {
      asyncSupplyScenes,
      featureCode: item.featureCode,
      featureDataType: item.featureDataType,
      featureName: item.featureName,
    }
  })
  return newList || []
}

const EditTable = (props) => {
  const {
    title,
    featureInfos,
    scenesList: { scenesListEnum = {} },
    tableRef,
  } = props
  console.log('scenesListEnum', scenesListEnum)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const inputRef = useRef()
  const [tableForm] = Form.useForm()
  const [featureObj, setFeatureList] = useState({ list: [], map: {} })
  const [isModalOpen, setModalOpen] = useState(false)
  const [editableKeys, setEditableRowKeys] = useState([])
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
    debugger
    return newInfo
  })
  useEffect(() => {
    ;(async () => {
      const result = await getFeatureList({ pageNo: 1, pageSize: 5 })
      let feature = { list: [], map: {} }
      result.data?.forEach((item) => {
        feature.map[item.fname] = item
        feature.list.push({
          label: `${item.fname}(${item.dataType})(${item.desc})`,
          value: item.fname,
          featureName: item.fname,
          featureDataType: item.dataType,
        })
      })
      setFeatureList(feature)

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
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: false,
          options: dataSource[currentDomain.code]['features'][rowIndex]?.['options'] || [],
          //options:featureObj.list,
          onSearch: (value) => {
            const run = debounce(
              async () => {
                const result = await getFuzzyFeature({
                  riskDomain: currentDomain.code,
                  text: value,
                })
                if (result.code == '0') {
                  const options = result.body.map((item) => {
                    return {
                      label: `${item.fName}(${item.dataType})(${item.desc})`,
                      value: item.fName,
                      featureName: item.fName,
                      featureDataType: item.dataType,
                    }
                  })
                  const newData = deepClone(dataSource)
                  newData[currentDomain.code]['features'][rowIndex]['options'] = options
                  setDataSource(newData)
                }
              },
              1000,
              value
            )
            run()
          },
          onChange: (value, option) => {
            const newData = deepClone(dataSource)
            newData[currentDomain.code]['features'][rowIndex]['featureCode'] = option.value
            newData[currentDomain.code]['features'][rowIndex]['featureName'] = option.featureName
            newData[currentDomain.code]['features'][rowIndex]['featureDataType'] =
              option.featureDataType
            setDataSource(newData)
          },
        }
      },
    },
  ]
  const debounce = (func, wait, param) => {
    return function () {
      if (timeid) {
        clearTimeout(timeid)
      }
      timeid = setTimeout(function () {
        func(param)
      }, wait)
    }
  }
  //全选
  const checkAll = (e, dataIndex) => {
    const newData = deepClone(dataSource)
    const { editAble, features = [], riskDomainDesc } = dataSource[currentDomain.code]
    const newdataSource = features.map((item) => {
      const rowKey = item?.id || ''
      tableForm.setFieldsValue({
        [rowKey]: {
          [dataIndex]: e.target.checked,
        },
      })
      return {
        ...item,
        [dataIndex]: e.target.checked,
      }
    })
    newData[currentDomain.code] = {
      editAble,
      features: newdataSource,
      riskDomainDesc,
    }
    setDataSource(newData)
  }

  const scenesListEnumList = Object.keys(scenesListEnum)
  const scenesChildrenColumns = scenesListEnumList?.map((item) => {
    const dataIndex = `asyncSupplyScenes-${item}`
    const title = !currentDomain.isEdit ? (
      item
    ) : (
      <div className="asyncSupplyScenes-title">
        <p>{item}</p>
        <Checkbox
          disabled={false}
          onChange={(e) => {
            checkAll(e, dataIndex)
          }}>
          全选
        </Checkbox>
      </div>
    )
    return {
      title: title,
      dataIndex: dataIndex,
      render: (_, row) => {
        return row[dataIndex] == true ? <span className="font-bold">true</span> : <span>false</span>
      },
      valueType: 'switch',
      width: 100,
      align: 'center',
    }
  })
  columns2.push(...scenesChildrenColumns)
  if (currentDomain.isEdit) {
    columns2.push({
      title: '操作',
      width: 150,
      valueType: 'option',
      render: (text, record, _, action) => {
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
        ]
      },
    })
  }
  const onAdd = () => {
    const id = `0${Date.now()}`
    actionRef.current?.addEditRecord?.(
      {
        id,
      },
      { newRecordType: 'dataSource', position: 'bottom' }
    )
  }
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let data = deepClone(dataSource)
        selectedRowKeys.forEach((rowKey) => {
          const feat = data[currentDomain.code].features?.filter((item) => item.id !== rowKey)
          data[currentDomain.code].features = feat
        })
        setDataSource(data)
        setSelectedRowKeys([])
      },
    })
  }
  const handleOk = () => {
    let importVal = inputRef.current.resizableTextArea.textArea.value.split('\n')
    //let importVal = importFeatVal.split('\n')
    let newImport = []
    importVal.forEach((item) => {
      item = item.replace(/[ ]+/g, '')
      if (item) {
        newImport.push(item)
      }
    })
    const data = deepClone(dataSource)
    let record = []
    newImport.forEach((item, index) => {
      const id = `0${Date.now()}-${index}`
      record.push({ id, featureCode: item })
    })
    data[currentDomain.code].features.push(...record)
    setDataSource(data)
    setModalOpen(false)
  }
  const handleCancel = () => {
    setModalOpen(false)
  }
  useImperativeHandle(tableRef, () => ({
    getData: () => {
      debugger
      let features = {}
      const result = checkFeature()
      if (result.code == '-1') {
        Modal.error({
          title: '特征名不可为空',
          content: <div className="whitespace-break-spaces">{result.errTitle.join('\n\r')}</div>,
        })
        return result
      }

      for (let prop in dataSource) {
        features[prop] = transformFeature(dataSource[prop].features)
      }
      return features
    },
  }))
  const checkFeature = () => {
    let errTitle = []
    for (let prop in dataSource) {
      const propVal = dataSource[prop]
      for (let i = 0; i < propVal.features.length; i++) {
        if (!propVal.features[i].featureCode) {
          errTitle.push(`风险域:${dataSource[prop].riskDomainDesc},特征名有空值`)
          break
        }
      }
    }
    if (errTitle.length > 0) {
      return {
        code: '-1',
        errTitle,
      }
    }
    return {
      code: '0',
    }
  }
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
            //切换风险域后把选中的key和编辑的key清空，不然会有问题
            setEditableRowKeys([])
            setSelectedRowKeys([])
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
        {renderDomain()}
        {currentDomain.isEdit && (
          <div className="mb10 flex justify-between pl20 pr20">
            <div>
              <Button type="primary" target="_blank" onClick={onAdd}>
                添加
              </Button>
              <Button
                className="ml10"
                type="primary"
                target="_blank"
                onClick={() => setModalOpen(true)}>
                批量导入
              </Button>
              <Button className="ml10" type="primary" target="_blank" onClick={onDelete}>
                批量删除
              </Button>
            </div>
          </div>
        )}
        {currentDomain.code != '' && (
          <EditableProTable
            className="pl20 pr20"
            rowSelection={
              currentDomain.isEdit
                ? {
                    selectedRowKeys,
                    onChange: (selectedRowKeys) => {
                      setSelectedRowKeys(selectedRowKeys)
                    },
                  }
                : false
            }
            scroll={{
              x: 600 + Object.keys(scenesListEnum)?.length * 100,
            }}
            bordered
            actionRef={actionRef}
            // editableFormRef={formRef}
            value={dataSource[currentDomain.code]?.features || []}
            // onChange={(val) => {
            // }}
            rowKey="id"
            headerTitle=""
            recordCreatorProps={false}
            columns={columns2}
            toolBarRender={() => []}
            editable={{
              type: 'multiple',
              editableKeys,
              form: tableForm,
              onChange: setEditableRowKeys,
              //实时保存
              onValuesChange: (record, recordList) => {
                debugger
                const data = deepClone(dataSource)
                data[currentDomain.code].features = recordList
                setDataSource(data)
              },
              actionRender: (row, config, defaultDom) => {
                return [defaultDom.delete || defaultDom.cancel]
              },
            }}
            pagination={false}
          />
        )}
      </Card>
      <Modal
        title="特征批量导入"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        width={600}
        destroyOnHidden={true}
        destroyOnClose={true}>
        <TextArea ref={inputRef} rows={4} />
      </Modal>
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
export default connect(mapStateToProps)(EditTable)
