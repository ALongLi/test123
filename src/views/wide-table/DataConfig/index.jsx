/*
 * @Author: binbinyu
 * @Date: 2024-11-14 17:03:18
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-01-28 17:13:10
 * @FilePath: \cloudweb\src\views\wide-table\DataConfig\index.jsx
 * @Description:
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved.
 */

import React, { useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { v4 as uuidv4 } from 'uuid'

import { Button, Space, Card, message, Modal, Tooltip, Input, Tag } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { isCanOption } from '@/utils/member'
import styles from './index.module.scss'
import { EditableProTable } from '@ant-design/pro-table'
import ProTable from '@ant-design/pro-table'
import RenderTitle from '../component/RenderTitle'
import Import from '../component/Import'
import { useRouteLoaderData } from 'react-router-dom'
import dayjs from 'dayjs'
import { queryData, saveData, queryWideTableLog, deleteData } from '@/services/wide-table'
import { useSelector } from 'react-redux'
import './index.css'

export default function DetailsView(props) {
  const { goto, details, roles, ruleNo, ruleVersion } = props
  const actionRef = useRef()

  const formRef = useRef()
  const logTableRef = useRef()
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const { rsk_tenant_id } = useRouteLoaderData('root-layout')
  const isPublishOnline = details?.publishStatus && details?.onlineStatus
  const [importVisible, setImportVisible] = useState(false)
  const { inputParams = [], outputParams = [], customField = '' } = details
  const [editableKeys, setEditableRowKeys] = useState([])
  const [dataSource, setDataSource] = useState(() => [])
  const [originalDataSource, setOriginalDataSource] = useState(() => []) // 保存原始数据
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // Trip租户 默认选中TRIP
  const [checkPlatform, setCheckPlatform] = useState(rsk_tenant_id === 'hc5d5c' ? "TRIP" : "CTRIP")
  const [logPlatform, setLogPlatform] = useState(rsk_tenant_id === 'hc5d5c' ? "TRIP" : "CTRIP")
  const [currentPage, setCurrentPage] = useState(1)
  // 表格colums配置
  const inputColumns = inputParams?.map((param) => {
    return {
      title: param?.fieldName,
      dataIndex: param?.fieldName,
      width: 120,

      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },
      editable: (text, record) => {
        console.log('record--', record)
        if (record?.id === undefined) {
          return true
        } else {
          return false

        }
      },
      // editable: (record) => record?.key === undefined,
      render: (text) => (
        <Tooltip title={`${text}`}>
          <span>{text.toString()}</span>
        </Tooltip>
      ),
    }
  })
  const outputColumns = outputParams?.map((param) => {
    return {
      title: param?.fieldName === customField ? (param?.fieldName + '(字段格式:yyyy-MM-dd HH:mm:ss)') : param?.fieldName,
      dataIndex: param?.fieldName,
      width: param?.fieldName === customField ? 300 : 120, // 设置最小宽度
      hideInSearch: true,
      formItemProps: (form, { rowIndex }) => {
        return {
          rules: rowIndex > 1 ? [{ required: true, message: '此项为必填项' }] : [],
        }
      },

      render: (text) => (
        <Tooltip title={`${text}`}>
          <div>{text.toString()}</div>
        </Tooltip>
      ),
    }
  })

  const columns = [
    {
      title: '站点',
      dataIndex: 'platform',
      valueType: 'select',

      hideInTable: true,
      fieldProps: () => ({
        options: webSite.list,
        onChange: async (value) => {
          setCheckPlatform(value)
        }
      }),


    },
    ...inputColumns,
    ...outputColumns,
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      width: 200,
      editable: () => {
        return false
      },
      render: (_text, { createAt }) => (
        <span>{createAt}</span>
      ),

    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      width: 200,
      editable: () => {
        return false
      },
      render: (_text, { updateAt }) => (
        // <Tooltip title={updateAt}>
        //   <span>{updateAt}</span>
        // </Tooltip>
        <span>{updateAt}</span>
      ),
    },
    {
      title: '失效时间',
      dataIndex: 'expireAt',
      hideInSearch: true,
      ellipsis: true,
      readonly: true,
      width: 200,
      render: (_text, { expireAt }) => (
        <span>{expireAt}</span>
      ),
      editable: () => {
        return false
      },
    },
    {
      title: '操作',
      valueType: 'option',
      fixed: 'right',
      width: 120,
      render: (text, record, _, action) => {
        let arr = []
        if (isPublishOnline && isCanOption(roles, ['B00000265'])) {
          arr.push(
            <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.wideTable$Id)
              }}>
              编辑
            </a>,

          )
        }
        if (isPublishOnline && isCanOption(roles, ['B00000266'])) {
          arr.push(
            <a
              key="delete"
              onClick={() => {
                if (record.inputs) {
                  console.log(record, 'record删除')
                  Modal.confirm({
                    title: '确定删除该数据？',
                    onOk() {
                      deleteData({
                        inputs: [record?.inputs],
                        name: details?.name,
                        platform: checkPlatform
                      }).then(res => {
                        if (res.code == '0') {
                          message.success('删除成功')
                          actionRef.current.reload()
                          //setDataSource( dataSource.filter((item) => item.id !== record.id))
                        }
                      })
                    },
                  })

                }

              }}>
              删除
            </a>

          )
        }
        return arr
      }

    }
  ]


  /**
   * 删除
   * @param {string} id
   */
  const onDelete = (idList) => {
    console.log(dataSource, idList, 'idList删除')
    const fitInputs = idList
      .map(id => dataSource.find(item => item?.wideTable$Id === id)?.inputs)
      .filter(Boolean);
    console.log(fitInputs, 'fitInputs删除')
    Modal.confirm({
      title: '确定批量删除数据？',
      onOk() {
        deleteData({
          inputs: fitInputs,
          name: details?.name,
          platform: checkPlatform
        }).then(res => {
          if (res.code == '0') {
            message.success('批量删除成功')
            actionRef.current.reload()
            //setDataSource( dataSource.filter((item) => item.id !== record.id))
          }
        })
      },
    })


  }

  // 批量导入
  const handleFileChange = (data) => {
    setDataSource([...dataSource, ...data])
    setImportVisible(false)
  }
  // 日志搜索：入参表单项（根据宽表 inputParams 动态生成）
  const logInputSearchColumns = (inputParams || []).map((param) => ({
    title: param?.fieldName,
    dataIndex: param?.fieldName,
    hideInTable: true,
    width: 140,
    formItemProps: {
      rules: [{ required: true, message: '请填写此项' }],
    },
  }))

  const initColumns = [
    {
      title: '平台',
      dataIndex: 'platform',
      valueType: 'select',
      hideInTable: true,
      formItemProps: {
        rules: [{ required: true, message: '请选择平台' }],
      },
      fieldProps: () => ({
        options: webSite.list,
        allowClear: false,
        onChange: (value) => {
          setLogPlatform(value)
        }
      }),
    },
    {
      title: (
        <span>
          操作时间止
          <Tooltip title="仅支持查询 7 天内的操作日志">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: 'rgba(0,0,0,0.45)', cursor: 'help' }} />
          </Tooltip>
        </span>
      ),
      dataIndex: 'endTime',
      valueType: 'dateTime',
      hideInTable: true,
      formItemProps: {
        rules: [{ required: true, message: '请选择操作时间止' }],
      },
      fieldProps: {
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
      },
    },
    ...logInputSearchColumns,
    {
      title: '表名',
      dataIndex: 'tableName',
      hideInSearch: true,
      width: 150,
      ellipsis: true,
    },
    {
      title: '操作人',
      dataIndex: 'optUserId',
      hideInSearch: true,
      width: 120,
    },
    {
      title: '操作类型',
      dataIndex: 'optType',
      hideInSearch: true,
      width: 100,
      render: (optType) => optType != null && optType !== '' ? <Tag color="processing">{optType}</Tag> : '—',
    },
    {
      title: '操作时间',
      dataIndex: 'optTime',
      hideInSearch: true,
      width: 180,
    },
    {
      title: '有效时间起',
      dataIndex: 'detail',
      hideInSearch: true,
      width: 180,
      render: (detail) => {
        if (detail == null || detail === '') return '—'
        try {
          const parsed = typeof detail === 'string' ? JSON.parse(detail) : detail
          const val = parsed?.updateTime ?? parsed?.createdAt
          return val ?? '—'
        } catch {
          return '—'
        }
      },
    },
    {
      title: '有效时间止',
      dataIndex: 'detail',
      hideInSearch: true,
      width: 180,
      render: (detail) => {
        if (detail == null || detail === '') return '—'
        try {
          const parsed = typeof detail === 'string' ? JSON.parse(detail) : detail
          const val = parsed?.expireTime
          return val ?? '—'
        } catch {
          return '—'
        }
      },
    },
    {
      title: '操作内容',
      dataIndex: 'detail',
      hideInSearch: true,
      width: 320,
      render: (text) => {
        if (text == null || text === '') return '-'
        let displayText = String(text)
        try {
          const parsed = typeof text === 'string' ? JSON.parse(text) : text
          displayText = JSON.stringify(parsed, null, 2)
        } catch {
          // 非 JSON 时保持原文
        }
        return (
          <Input.TextArea
            readOnly
            value={displayText}
            autoSize={{ minRows: 2, maxRows: 8 }}
            style={{ cursor: 'default', resize: 'none', background: 'rgba(0,0,0,0.02)' }}
            variant="borderless"
          />
        )
      },
    },
  ]

  // 处理编辑入参
  function classifyParams(dataParam, detail) {
    const inputs = {};
    const fields = {};

    // Helper function to find if a fieldName exists in a given param array
    function existsInParams(fieldName, params) {
      return params.some(param => param.fieldName === fieldName);
    }

    // Iterate over the keys in dataParam
    for (const key in dataParam) {
      if (Object.prototype.hasOwnProperty.call(dataParam, key)) {
        if (existsInParams(key, detail.inputParams)) {
          inputs[key] = dataParam[key];
        } else if (existsInParams(key, detail.outputParams)) {
          fields[key] = dataParam[key];
        }
      }
    }

    return {
      inputs,
      fields
    };
  }
  // 自定义分页项的渲染
  const customPaginationItemRender = (current, type) => {
    if (type === 'prev') {
      return <div style={{ marginRight: '10px' }} className='pageChangeBtn'
        onClick={() => {
          actionRef.current.reload()
        }}
      >上一页</div>;
    } else if (type === 'next') {

      return <div style={{ marginLeft: '10px' }} className='pageChangeBtn'
        onClick={() => {
          actionRef.current.reload()
        }}
      >下一页</div>;
    }

    else if (type === 'page' || type === 'jump-prev' || type === 'jump-next') {

      return <div style={{ color: '#ccc', cursor: 'not-allowed', pointerEvents: 'none' }}
        onClick={(e) => {
          e.preventDefault();
        }}
      >{ }</div>
    }

    return null;
  };

  // const [count, setCount] = useState(0); // 用于生成唯一的key
  //  // 自定义添加新记录的逻辑
  //  const addRecord = () => {
  //   setDataSource([
  //     {
  //       wideTable$Id: uuidv4() // 使用count生成唯一的key

  //       // 可以添加其他需要的初始字段
  //     },
  //     ...dataSource, // 将现有数据放在新记录之后（实际上实现了放在顶部的效果，因为后续会重新排序）
  //   ]);
  //   setCount(count + 1); // 更新count以生成下一个唯一key
  // };
  return (
    <div className="con-bg">
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '实时宽表名称',
              dataIndex: 'name',
              copyable: true,
            },
            {
              title: '实时宽表描述',
              dataIndex: 'desc',
              ellipsis: true,
            },
            ...(window.tenantAndDomain?.rsk_tenant_id === 'risklabel'
              ? [
                {
                  title: '是否对外',
                  dataIndex: 'external',
                  render: (val) => (val ? '是' : '否'),
                },
              ]
              : []),
            {
              title: '备注信息',
              dataIndex: 'remark',
            },

          ]}
        />
      </Card>
      <Card
        title={
          <RenderTitle
            title="实时宽表数据信息"
            text="查看配置"
            goto={goto}
            link={
              '/wide-table/detailsView?ruleNo=' +
              details.name
            }
          />
        }
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        <EditableProTable
          rowKey="wideTable$Id"
          scroll={{
            x: 2000,
          }}
          loading={false}
          columns={columns}
          actionRef={actionRef}
          request={async (params) => {
            console.log(params, 'params')
            const { platform, current, pageSize, ...inputParams } = params || {}

            const relParams = {

              platform: platform,
              inputParams: inputParams,
              pageNo: params.current,
              pageSize: pageSize || 20,
              name: details?.name,

            }
            setCurrentPage(current)
            delete relParams.current
            const { body } = await queryData(relParams)
            const formatData = body?.data?.map((item) => ({
              ...item,
              wideTable$Id: item.id || `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,

              ...Object.assign({}, item.inputs, item.fields),
            }))

            setDataSource(formatData);
            setOriginalDataSource(formatData); // 保存原始数据
            console.log(formatData, 'dataSource')
            return {
              data: formatData || [],
              success: true,
              total: formatData?.length < pageSize ? (pageSize * current) : (pageSize * current) + 1,
            }
          }}
          tableAlertRender={false}
          toolBarRender={() => {
            let arr = []
            if (isPublishOnline && isCanOption(roles, ['B00000265'])) {
              arr.push(
                ...[
                  <Button
                    key="import"
                    onClick={() => {
                      setImportVisible(true)
                    }}>
                    批量录入
                  </Button>,

                ]
              )
            }
            if (isPublishOnline && isCanOption(roles, ['B00000266'])) {
              arr.push(
                ...[
                  <Button
                    key="del"
                    disabled={selectedRowKeys.length === 0}
                    onClick={() => {
                      onDelete(selectedRowKeys)
                    }}>
                    批量删除
                  </Button>

                ]
              )
            }
            return arr
          }}

          recordCreatorProps={

            (isPublishOnline && (isCanOption(roles, ['B00000265']))) && currentPage == 1 ?
              {
                position: 'top',
                newRecordType: 'dataSource',
                record: () => (

                  {

                    wideTable$Id: uuidv4()
                  }),
                newRecord: () => ({
                  key: Date.now(), // Ensure the key is unique
                }),

                // creatorButtonText: '添加测试case',
              } : false
          }
          rowSelection={
            {
              selectedRowKeys,
              onChange: setSelectedRowKeys,
            }
          }
          pagination={{
            pageSize: 20,
            showSizeChanger: false,
            itemRender: customPaginationItemRender,
            showTotal: false,
            showQuickJumper: false,
          }}
          search={
            {
              defaultCollapsed: false,
              labelWidth: 'auto',
              optionRender: (searchConfig, formProps, dom) => {
                return dom
              },
            }
          }
          form={{
            initialValues: {
              platform: checkPlatform, // 设置平台字段的默认值
            },
          }}
          value={dataSource}
          onChange={setDataSource}
          editable={{
            type: 'multiple',
            editableKeys,
            onSave: async (rowKey, data) => {

              const updatedParam = classifyParams(data, details);

              if (data && data?.id) {
                updatedParam.id = data?.id
              }

              const {
                code,
                message: msg,
              } = await saveData({

                name: details?.name, // 表名
                platform: checkPlatform, // 站点
                updateList: [
                  updatedParam
                ]
              })
              if (code == '0') {
                message.success(msg || '保存成功')
                // 保存成功后,更新原始数据源
                setOriginalDataSource(prevOriginal => {
                  const existingIndex = prevOriginal.findIndex(item => item.wideTable$Id === rowKey)
                  if (existingIndex >= 0) {
                    // 更新已有数据
                    return prevOriginal.map(item =>
                      item.wideTable$Id === rowKey ? data : item
                    )
                  } else {
                    // 新增数据,添加到原始数据源
                    return [data, ...prevOriginal]
                  }
                })
                // await queryData({
                //   inputParams: {},
                //   name: details?.name,
                //   pageNo:1,
                //   pageSize: 20,
                // })
                //actionRef.current.reload()
              } else {
                message.error(msg || '保存失败')
                //actionRef.current.reload()
              }

            },
            onCancel: (rowKey, data, row) => {
              console.log(rowKey, data, row, 'rowKey, data, row')
              // 判断是否为新增的行:没有createAt、inputs、fields等字段,只有wideTable$Id
              const isNewRow = !row?.createAt && !row?.inputs && !row?.fields
              console.log(isNewRow, 'isNewRow')
              if (isNewRow) {
                // 新增行点击取消,直接删除该条数据
                setDataSource(prevData => prevData.filter(item => item.wideTable$Id !== rowKey))
              } else {
                // 对于已有数据的编辑,取消时恢复原始数据
                setDataSource(prevData => {
                  const originalRow = originalDataSource.find(item => item.wideTable$Id === rowKey)
                  if (originalRow) {
                    return prevData.map(item =>
                      item.wideTable$Id === rowKey ? originalRow : item
                    )
                  }
                  return prevData
                })
              }
            },

            onChange: setEditableRowKeys,
            onValuesChange: (record, recordList) => {
              console.log('record--', record, recordList)
              setDataSource(recordList)
            },
            actionRender: (row, config, defaultDoms) => {
              // return [defaultDoms.delete]
              return [defaultDoms.save, defaultDoms.cancel]
            },
          }}
        // toolBarRender={() => [
        //   <a
        //     key="add"
        //     onClick={addRecord}
        //     style={{ marginRight: 8 }}
        //   >
        //     <PlusOutlined /> Add a row
        //   </a>,
        // ]}
        />
      </Card>

      <Card title="日志记录" variant="borderless">
        <ProTable
          headerTitle=""
          rowKey={(record) => record?.optTime + uuidv4()}
          actionRef={logTableRef}
          formRef={formRef}

          form={{
            ignoreRules: false,
            initialValues: {
              platform: logPlatform, // 设置平台字段的默认值
            },
          }}
          request={async (params) => {
            const { current = 1, platform, endTime: endTimeVal } = params || {}
            const pageSize = 20
            const endTime = endTimeVal ? dayjs(endTimeVal).format('YYYY-MM-DD HH:mm:ss') : undefined
            const inputs = {}
              ; (inputParams || []).forEach((p) => {
                const key = p?.fieldName
                if (key && params[key] != null && params[key] !== '') {
                  inputs[key] = params[key]
                }
              })
            const relParams = {
              tableName: details?.name,
              platform: platform || logPlatform,
              endTime,
              inputs,
              tenantId: rsk_tenant_id,
              pageNo: current,
              pageSize: 20,
            }
            const { body } = await queryWideTableLog(relParams)

            const list = body?.data ?? body ?? []
            return {
              data: Array.isArray(list) ? list : [],
              success: true,
              total: Array.isArray(list) && list.length < pageSize ? pageSize * current : (pageSize * current) + 1,
            }
          }}
          columns={initColumns}
          search={{
            defaultCollapsed: false,
            labelWidth: 'auto',
            optionRender: (searchConfig, formProps, dom) => {
              let arr = [...dom.reverse()]

              return arr
            },
          }}
          manualRequest={false}

          tableAlertRender={false}

          toolBarRender={() => []}
          pagination={{
            pageSize: 20,
            showTotal: false,
            showSizeChanger: false,
            showQuickJumper: false,
            itemRender: customPaginationItemRender,
          }}
          options={{
            search: false,
            show: false,
            density: false,
            fullScreen: true,
            setting: true,
            reload: false,
          }}>

        </ProTable>
      </Card>
      <Import
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        name={ruleNo}
        ruleVersion={ruleVersion}
        onChange={handleFileChange}
        tableRef={actionRef}
        webSite={webSite}
        params={{
          name: details.name,
          platform: checkPlatform,

        }}
      />

      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/wide-table')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
