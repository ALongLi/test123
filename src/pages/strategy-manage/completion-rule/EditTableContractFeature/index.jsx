/*
 * @Author: zhenwangYang
 * @Date: 2023-4-6
 * @LastEditTime: 2025-04-08 19:55:15
 * @LastEditors: binbinyu
 * @Description: 契约-入参信息
 */
import { deepClone } from '@/utils'
import { ExclamationCircleOutlined, UploadOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
import { Button, Card, Form, message, Modal, Space, Upload } from 'antd'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { connect } from 'react-redux'

// import { useSetState } from 'ahooks'
import { fuzzyProperties } from '@/services/distributionPolicy/index'
import importExcel from '@/utils/importExcel'
import ProForm, { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import { debounce } from 'lodash-es'
import './index.ctc.css'
import './index.scss'
const layout = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 18,
  },
}

const getFeatureAsync = (list) => {
  let newList = list?.map((items, i) => {
    return {
      ...items,
      id: (Date.now() + i).toString(),
    }
  })
  return newList || []
}

const normFile = (e) => {
  console.log('Upload event:', e)
  if (Array.isArray(e)) {
    return e
  }
  return e && e.fileList
}
const EditTable = (props) => {
  const { title, featureInfos, type, tableRef } = props

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const [tableForm] = Form.useForm()
  const [form] = Form.useForm()
  const [editableKeys, setEditableRowKeys] = useState([])

  const [dataSource, setDataSource] = useState(() => {

    return getFeatureAsync(featureInfos)
  })
  const [allDataSource, setAllDataSource] = useState(() => {

    return getFeatureAsync(featureInfos)
  })
  const uploadProps = {
    name: 'batchFile',
    action: {},
    withCredentials: true,
    accept: '.xls,.xlsx',
    headers: {
      ...window.cusReqHeads,
    },

    // headers: {
    //   'rsk-sso-token': getCookie(ssokey),
    //   'user-work-domain': workDomain,
    // },
    beforeUpload: async (file) => {
      let pattern = /^.*\.(?:xls|xlsx)$/i
      let fileType = pattern.test(file.name)
      const isLt20M = file.size / 1024 / 1024 < 20
      if (!fileType) {
        message.error(`${file.name} 不是excel文件`)
        return false
      }
      if (!isLt20M) {
        Modal.error({
          title: '超过20M限制，不允许上传~',
        })
        return false
      }
      const excelData = await importExcel(file)
      props.onChange(excelData)
      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    maxCount: 1,
    onChange(info) {
      //
    },
    // showUploadList: false,
    // data: params,
  }
  useEffect(() => {
    const newData = getFeatureAsync(featureInfos)
    setDataSource(newData)
    setAllDataSource(newData)
  }, [featureInfos])

  const columns2 = [
    
    {
      title: '特征/属性名称',
      dataIndex: 'searchName',
      hideInTable: true,
    },
    {
      title: '类型',
      dataIndex: 'searchType',
      valueType: 'select',
      valueEnum: {
        'all': { text: '全部' },
        'feature': { text: '特征' },
        'attribute': { text: '属性' },
      },
      hideInTable: true,
      fieldProps: () => ({
        placeholder: '默认全部',
       // initialValue: 'all',
        // onChange: async (value) => {
        //   setCheckPlatform(value)
        // }
      }),
    },
    {
      title: '特征/属性',
      dataIndex: 'ruleNo',
      width: 150,
      valueType: 'select',
      hideInSearch: true,
      render: (val, row) => {
        // const type = row.type != undefined ? `(${row.featureDataType})` : ''
        const type = row.type || ''
        let linkUrl = `/feature-manage/feature/detailsView?ruleNo=${row.ruleNo}`
        if (type == 'attribute') {
          linkUrl = `/cp-manager/attribute?ruleNo=${row.ruleNo}`
        }
        // const name = row.featureName != undefined ? `(${row.featureName})` : ''

        return <a href={linkUrl} target="_blank" rel="noreferrer">{`${row.ruleNo || ''}`}</a>
      },
      fieldProps: (from, { rowKey, rowIndex, entry }) => {
        return {
          showSearch: true,
          allowClear: false,
          // options: [],
          options: dataSource[rowIndex]?.['options'] || [],
          //options:featureObj.list,
          onSearch: (value) => {
            // const { type } = entry
            // if (!type) return message.error('请先选择类型')
            const run = debounce(async () => {
              const result = await fuzzyProperties({
                text: value,
              })
              if (result.code == '0') {
                const { attributes = [], features = [] } = result.body

                // ;<Option key={i} value={Object.keys(item)?.[0]}>{`${Object.keys(item)?.[0]}-${
                //   Object.values(item)?.[0]
                // }`}</Option>
                const attributeOptions = attributes.map((item) => {
                  return {
                    label: `${Object.keys(item)?.[0]}-${Object.values(item)?.[0]}`,
                    value: Object.keys(item)?.[0],
                    type: 'attribute',
                    featureDataType: item.dataType,
                  }
                })
                const featureOptions = features.map((item) => {
                  return {
                    label: `${Object.keys(item)?.[0]}-${Object.values(item)?.[0]}`,
                    value: Object.keys(item)?.[0],
                    type: 'feature',
                    featureDataType: item.dataType,
                  }
                })
                const options = [...attributeOptions, ...featureOptions]
                const newData = deepClone(dataSource)
                newData[rowIndex]['options'] = options
                newData.forEach((item) => {
                  if (item.id === entry.id) {
                    item.options = options
                  }
                })
                setDataSource(newData)
                setAllDataSource(newData)
              }
            }, 1000)
            run(value)
          },
          onChange: (value, option) => {
            const newData = deepClone(dataSource)
            let type = ''
            newData.forEach((item) => {
              if (item.id === entry.id) {
                item.ruleNo = option.value
                item.type = option.type
                type = option.type
                // item.featureCode = option.value
                // item.featureName = option.featureName
                // item.featureDataType = option.featureDataType
              }
            })
            setDataSource(newData)
            setAllDataSource(newData)
            from?.setFieldsValue({
              [rowKey || '']: {
                type: type,
              },
            })
            setDataSource(newData)
            setAllDataSource(newData)
          },
        }
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      hideInSearch: true,
      valueEnum: {
        feature: { text: '特征' },
        attribute: { text: '属性' },
      },
      fieldProps: {
        disabled: true,
      },
      width: 100,
    },
  ]
  // const debounce = (func, wait, param) => {
  //   return function () {
  //     if (timeid) {
  //       clearTimeout(timeid)
  //     }
  //     timeid = setTimeout(function () {
  //       func(param)
  //     }, wait)
  //   }
  // }

  if (type != 'look') {
    columns2.push({
      title: '操作',
      width: 80,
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
      { newRecordType: 'dataSource', position: 'top' }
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
        setAllDataSource(data)
        setSelectedRowKeys([])
      },
    })
  }
  const handleOk = (values) => {
    const { type, excelData = [] } = values
    // let importVal = inputRef.current.resizableTextArea.textArea.value.split('\n')

    //let importVal = importFeatVal.split('\n')
    if (type == '1') {
      // 导入
      const data = deepClone(dataSource)
      const record = excelData.map((item, index) => {
        return { id: item.decisionTable$Id, type: item['类型'], ruleNo: item['名称'] }
      })
      data.unshift(...record)
      setDataSource(data)
      setAllDataSource(data)
    } else {
      //删除，选中的场景改为false
      const data = deepClone(dataSource)

      const newData = data.filter((item) => {
        return (
          excelData.filter((item2) => item2['名称'] === item.ruleNo && item2['类型'] === item.type)
            .length == 0
        )
      })
      // const newData = data.map((item) => {
      //   if (newImport.includes(item.featureCode)) {
      //     return {
      //       ...item,
      //       ...checkScene,
      //     }
      //   }
      //   return item
      // })
      setDataSource(newData)
      setAllDataSource(newData)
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
      return dataSource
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
  // function filterDataSource(dataSource, searchParams) {
  //   return dataSource.filter(item => {
  //     // 检查 type 是否匹配 searchType
  //     const typeMatch = item.type === searchParams.searchType;
  //     // 检查 ruleNo 是否匹配 searchName
  //     const ruleNoMatch = item.ruleNo === searchParams.searchName;
      
  //     // 需要同时满足两个条件
  //     return typeMatch || ruleNoMatch;
  //   });
  // }
  function filterDataSource(dataSource, searchParams) {
    // 处理 searchType 为 'all' 的特殊情况
    const effectiveSearchType = searchParams.searchType === 'all' ? '' : searchParams.searchType;
   
    return dataSource.filter(item => {
      // 当两个条件都为空时（包括 searchType 为 all 的情况），不过滤任何数据
      if (!searchParams.searchName?.trim() && !effectiveSearchType) {
        return true;
      }
   
      // 构建匹配条件（支持模糊匹配）
      const matchesSearchName = !searchParams.searchName?.trim() || 
                               item.ruleNo.includes(searchParams.searchName.trim());
      
      const matchesSearchType = !effectiveSearchType || item.type === effectiveSearchType;
   
      // 返回同时满足条件的项（当任一条件为空时，自动满足该条件）
      return matchesSearchName && matchesSearchType;
    });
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
                // open={modalOpen}
                // visible={modalOpen}
                trigger={<Button type="primary">批量操作</Button>}
                onFinish={async (val) => {
                  const excelData = await importExcel(val.upload[0].originFileObj)
                  val.excelData = excelData
                  await handleOk(val)
                  return true
                }}
                modalProps={{
                  onCancel: onCancel,
                }}
                {...layout}
                layout="horizontal"
                labelAlign="right">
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
                <ProForm.Item label="批量录入模板" name="template">
                  <Button type="link">
                    <a
                      href="/static/补齐规则导入模板.xlsx"
                      target="_blank"
                      // eslint-disable-next-line react/no-unknown-property
                      download={'补齐规则导入模板' + '.xlsx'}>
                      下载
                    </a>
                  </Button>
                </ProForm.Item>
                {/*
                <ProFormUploadButton
                  label="文件录入"
                  name="upload"
                  action="/"
                  fieldProps={{
                    accept: '.xls,.xlsx',
                    multiple: false,
                    ...uploadProps,
                  }}
                  rules={[{ required: true, message: '不能为空' }]}
                /> */}

                <ProForm.Item
                  name="upload"
                  label="文件录入"
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                  extra="">
                  <Upload {...uploadProps}>
                    <Button icon={<UploadOutlined />} type="primary">
                      选择文件
                    </Button>
                  </Upload>
                </ProForm.Item>
                {/* <Button
                  className="ml10"
                  type="primary"
                  target="_blank"
                  onClick={() => formRef.current.submit()}>
                  cesh操作
                </Button> */}
              </ModalForm>

              {/* <Button
                className="ml10"
                type="primary"
                target="_blank"
                onClick={() => setModalOpen(true)}>
                批量操作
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
            form = {form}
            // scroll={{
            //   x: 600 + Object.keys(scenesListEnum)?.length * 100,
            // }}
            // name="editable-table"
            bordered
            actionRef={actionRef}
            // editableFormRef={formRef}
            value={dataSource || []}
            request={async (params, sorter) => {
              console.log('params', params)
            }}
            search={
              {
                defaultCollapsed: false,
                labelWidth: '100',
                initialValues: {
                  searchType: 'all', //设置类型默认值
                },
                optionRender: ({ search, reset }, { form }) => [
                  <Space>
                    {/* 只保留查询按钮 */}
                    <Button
                      type="primary"
                      onClick={() => {
                        console.log('全部--',allDataSource);
                        console.log('过滤前--',dataSource);
                        const searchParams = form.getFieldsValue();
                       const { searchType, searchName } = searchParams || {};
                       const filteredData = filterDataSource(allDataSource, searchParams);
                       console.log('过滤后--',filteredData);
                       setDataSource(filteredData);
                        
                        // if(searchName || searchType){
                        
                        // }else{
                        //   setDataSource(allDataSource);
                        // }
                      
                      }}
                    >
                      查询
                    </Button>
                  </Space>
                ],
              }
            }
            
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
        destroyOnClose>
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
