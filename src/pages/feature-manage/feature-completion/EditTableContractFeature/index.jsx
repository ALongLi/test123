/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约-入参信息
 */
import { getAllRiskDomains } from '@/services/common'
import { getFuzzyFeature } from '@/services/cp-manager/contract-manage'
import { getFeatureList } from '@/services/feature-manage'
import { deepClone } from '@/utils'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
import { Button, Card, Checkbox, Form, Modal, Space } from 'antd'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { connect } from 'react-redux'

// import { useSetState } from 'ahooks'
import { ModalForm, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import './index.ctc.css'
import './index.scss'
const layout = {
  labelCol: {
    flex: '80px',
  },
  wrapperCol: {
    span: 18,
  },
}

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
    type,
    scenesList: { scenesListEnum = {} },
    tableRef,
    currentDomain,
  } = props

  console.log(scenesListEnum)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const [featureObj, setFeatureList] = useState({ list: [], map: {} })
  const [editableKeys, setEditableRowKeys] = useState([])
  const [allDomain, setAllDomain] = useState([])

  const [dataSource, setDataSource] = useState(() => {
    // //处理返回的详情数据，用于表格的显示
    // let newInfo = {}
    // for (let prop in featureInfos) {
    //   const { editAble, riskDomainDesc, features } = featureInfos[prop]
    //   newInfo[prop] = {
    //     editAble,
    //     features: getFeatureAsync(features),
    //     riskDomainDesc,
    //   }
    // }
    return getFeatureAsync(featureInfos)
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
  useEffect(() => {
    const newData = getFeatureAsync(featureInfos)
    setDataSource(newData)
  }, [featureInfos])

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
      fieldProps: (from, { rowKey, rowIndex, entry }) => {
        return {
          showSearch: true,
          allowClear: false,
          // options: [],
          options: dataSource[rowIndex]?.['options'] || [],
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
                  newData[rowIndex]['options'] = options
                  newData.forEach((item) => {
                    if (item.id === entry.id) {
                      item.options = options
                    }
                  })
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
            newData.forEach((item) => {
              if (item.id === entry.id) {
                item.featureCode = option.value
                item.featureName = option.featureName
                item.featureDataType = option.featureDataType
              }
            })
            setDataSource(newData)
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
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
    const newdataSource = newData.map((item) => {
      // const rowKey = item?.id || ''
      // tableForm.setFieldsValue({
      //   [rowKey]: {
      //     [dataIndex]: e.target.checked,
      //   },
      // })
      return {
        ...item,
        [dataIndex]: e.target.checked,
      }
    })

    setDataSource(newdataSource)
  }

  const scenesListEnumList = Object.keys(scenesListEnum)
  const scenesChildrenColumns = scenesListEnumList?.map((item) => {
    const dataIndex = `asyncSupplyScenes-${item}`
    const title =
      type == 'look' ? (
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
        return row[dataIndex] == true ? <span className="fwb">true</span> : <span>false</span>
      },
      valueType: 'switch',
      width: 100,
      align: 'center',
    }
  })
  columns2.push(...scenesChildrenColumns)
  if (type != 'look') {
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
          const feat = data?.filter((item) => item.id !== rowKey)
          data = feat
        })
        setDataSource(data)
        setSelectedRowKeys([])
      },
    })
  }
  const handleOk = (values) => {
    const { featureCodes, type, sceneNos = [] } = values
    // let importVal = inputRef.current.resizableTextArea.textArea.value.split('\n')

    const checkScene = sceneNos.reduce((acc, cur) => {
      if (type == '1') {
        acc['asyncSupplyScenes-' + cur] = true
      } else {
        acc['asyncSupplyScenes-' + cur] = false
      }
      return acc
    }, {})

    let importVal = featureCodes.split('\n')
    let newImport = []
    importVal.forEach((item) => {
      item = item.replace(/[ ]+/g, '')
      if (item) {
        newImport.push(item)
      }
    })
    //let importVal = importFeatVal.split('\n')
    if (type == '1') {
      // 导入
      const data = deepClone(dataSource)
      let record = []
      newImport.forEach((item, index) => {
        const id = `0${Date.now()}-${index}`
        record.push({ id, featureCode: item, ...checkScene, asyncSupplyScenes: sceneNos })
      })
      data.push(...record)
      setDataSource(data)
    } else {
      //删除，选中的场景改为false
      const data = deepClone(dataSource)
      const newData = data.map((item) => {
        if (newImport.includes(item.featureCode)) {
          return {
            ...item,
            ...checkScene,
          }
        }
        return item
      })
      setDataSource(newData)
    }
  }

  const onCancel = () => {
    formRef.current.resetFields()
  }
  useImperativeHandle(tableRef, () => ({
    getData: async () => {
      // let features = {}
      const res = await tableForm.validateFields()
      const result = checkFeature()
      if (result.code == '-1') {
        Modal.error({
          title: '特征名不可为空',
          content: <div className="wsbs">{result.errTitle.join('\n\r')}</div>,
        })
        return result
      }

      // for (let prop in dataSource) {
      //   features[prop] = transformFeature(dataSource[prop].features)
      // }
      return transformFeature(dataSource)
    },
  }))
  const checkFeature = () => {
    let errTitle = []
    for (let i = 0; i < dataSource; i++) {
      if (!dataSource[i].featureCode) {
        errTitle.push(`特征名有空值`)
        break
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

  return (
    <div className="editTableInput">
      <Card title={title}>
        {type != 'look' && (
          <div className="mb10 df jcsb pl20 pr20">
            <Space>
              <Button type="primary" target="_blank" onClick={onAdd}>
                添加
              </Button>
              <ModalForm
                title={'特征批量操作?'}
                formRef={formRef}
                width="700px"
                trigger={<Button type="primary">批量操作</Button>}
                onFinish={async (val) => {
                  await handleOk(val)
                  return true
                }}
                modalProps={{
                  onCancel: onCancel,
                }}
                {...layout}
                layout="horizontal"
                labelAlign="left">
                <ProFormSelect
                  name="sceneNos"
                  valueEnum={scenesListEnum}
                  allowClear={false}
                  label="场景"
                  mode="multiple"
                  multiple
                  rules={[{ required: true, message: '不能为空' }]}
                />

                <ProFormSelect
                  name="type"
                  initialValue="1"
                  valueEnum={{
                    1: '导入',
                    0: '删除',
                  }}
                  allowClear={false}
                  label="操作类型"
                  rules={[{ required: true, message: '不能为空' }]}
                />
                <ProFormTextArea
                  width="xl"
                  label="特征名"
                  name="featureCodes"
                  rules={[{ required: true, message: '请输入' }]}
                />
              </ModalForm>
              {/* <Button
                className="ml10"
                type="primary"
                target="_blank"
                onClick={() => setModalOpen(true)}>
                批量导入
              </Button> */}
              <Button type="primary" target="_blank" onClick={onDelete}>
                批量删除
              </Button>
            </Space>
          </div>
        )}
        {
          <EditableProTable
            className="pl20 pr20"
            rowSelection={
              type != 'look'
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
            // name="editable-table"
            bordered
            actionRef={actionRef}
            // editableFormRef={formRef}
            value={dataSource || []}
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
                const data = deepClone(recordList)
                setDataSource(data)
              },
              actionRender: (row, config, defaultDom) => {
                return [defaultDom.delete || defaultDom.cancel]
              },
            }}
            pagination={{
              // pageSize: 40,
              showSizeChanger: true,
              pageSizeOptions: ['20', '50', '100', '200', '500', '1000'],
            }}
          />
        }
      </Card>
      {/* <Modal
        title="特征批量导入"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        width={600}
        destroyOnHidden>
        <TextArea ref={inputRef} rows={4} />
      </Modal> */}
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
