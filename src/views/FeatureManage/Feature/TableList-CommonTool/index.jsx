import React, { useState, useRef, useEffect, useCallback } from 'react'
import { querystring } from '@ctrip/nfes-util'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, TreeSelect } from 'antd'
import {
  getFeatureList,
  deleteFeature,
  share,
  batchAddRelease,
  applyEnable,
} from '@/services/feature-manage'
import { ridUrlParam } from '@/util'
import { isCanOption } from '@/utils/member'
import Import from '../Modal/Import'
import BloodLine from '../Modal/BloodLine'
import Apply from '../Modal/Apply'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import LinkButton from '@/components/LinkButton'
import useUrlState from '@/hooks/useUrlState'

import './index.scss'
import { runtimeStatus } from '@/utils/enum'
// const getEnumMap = (enumMap = []) => {
//   let newEnumMap = {}
//   enumMap.forEach((item) => {
//     if (item?.value) {
//       newEnumMap[item?.value] = {
//         text: item?.title,
//       }
//     }
//   })
//   return newEnumMap
// }
function TableList(props) {
  const { goto, roles, treeData } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [importVisible, setImportVisible] = useState(false)
  const [bloodVisible, setBloodVisible] = useState(false)
  const [urlState, setUrlState] = useUrlState({})
  const [fname, setFname] = useState()
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  // const treeDataEnumMap = getEnumMap(treeData)
  const initColumns = [
    {
      title: '特征名称',
      dataIndex: 'fname',
      width: 200,
      initialValue: urlState?.fname,
    },
    {
      title: '特征描述',
      dataIndex: 'desc',
      width: 150,
      initialValue: urlState?.desc,
    },
    {
      title: '特征类型',
      dataIndex: 'dataType',
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '特征分类',
      dataIndex: 'fcno',
      hideInTable: true,
      // valueType: 'treeSelect',
      // fieldProps: () => {
      //   return {
      //     allowClear: true,
      //     showSearch: true,
      //     treeData,
      //   }
      // },
      renderFormItem: (_, { defaultRender, type }) => {
        if (type !== 'form') {
          return (
            <TreeSelect
              showSearch
              treeNodeFilterProp="title"
              notFoundContent={null}
              treeData={treeData}
              allowClear></TreeSelect>
          )
        }
        return defaultRender(_)
      },
      initialValue: urlState?.fcno,
    },
    {
      title: '特征分类',
      dataIndex: 'categoryPath',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '特征风险域',
      dataIndex: 'riskDomain',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '是否共享',
      dataIndex: 'shared',
      hideInSearch: true,
      valueEnum: {
        true: {
          text: '是',
        },
        false: {
          text: '否',
        },
      },
    },
    {
      title: '脚本内容',
      dataIndex: 'scriptBody',
      hideInTable: true,
      initialValue: urlState?.scriptBody,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      // hideInSearch: true,
    },
    {
      title: '忽略风险域',
      dataIndex: 'isDomainIgnored',
      initialValue: 'true',
      valueEnum: {
        true: { text: '是' },
        false: { text: '否' },
      },
      hideInTable: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_feature:view'])) {
          arr.push(
            <LinkButton
              key="view"
              href={`/feature-manage/feature/detailsView?ruleNo=${record.fname}`}
              goto={goto}>
              查看
            </LinkButton>
          )
        }
        return arr
      },
    },
  ]

  // useEffect(() => {
  //   actionRef.current.reload()
  // }, [currentDomain.code])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="fname"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            // orderByUpdateAt: sorter?.updateAt,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          // setUrlState(params)
          return getFeatureList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="submit"
              type="primary"
              disabled={!isCanOption(roles, ['nse_feature:edit'])}
              onClick={() => {
                goto(`/feature-manage/feature/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
      <BloodLine fname={fname} bloodVisible={bloodVisible} setBloodVisible={setBloodVisible} />
    </>
  )
}
function mapStateToProps(state) {
  const {
    featureList: { treeData },
  } = state
  return { treeData }
}
export default connect(mapStateToProps)(TableList)
