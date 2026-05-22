import { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { Card, Form, message, Select, Input, Button, Space, Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'

import { getDetail, asyncUpdate, getFieldStatus, ruleCompare } from '@/services/rename'
import { getNodeTypeSelectList } from '@/services/common'
import { getReleaseStatus } from '@/services/publish/enum'
import { useSelector } from 'react-redux'
import { useAsyncEffect } from 'ahooks'
import './detailsView.scss'
import ReactDiffViewer from 'react-diff-viewer-esm'
import Loading, { showLoading, hideLoading } from '@/components/SpinLoading'
import ProTable from '@ant-design/pro-table'
import { convertListToMap, getLinkForRename } from '@/utils/common'
import { common } from '@/config/qconfig/common'
import { gotoPublishUrl } from '@/utils/publish'
import { withNavigation, MyHocPage } from '@/components/BasePage'

const renameType = [
  {
    value: 'feature',
    label: '特征',
  },
  {
    value: 'protype',
    label: '属性',
  },
]
function Details({ roles, query, goto }) {
  const [details, setDetails] = useState({})
  const [renameList, setrenameList] = useState([])
  const [fieldStatus, setFieldStatus] = useState({})
  const [cartType, setCartType] = useState({})
  const [statusType, setStatusType] = useState({})
  const [isOpen, setIsOpen] = useState(false)
  const [modalContent, setContent] = useState(null)

  const { taskNo, type } = query
  const onRuleDiff = async (record) => {
    let diffList = []
    const diffDesc = common.diffDesc
    const { ruleNo, oldVersion, newVersion, historyType } = record
    const param = {
      ruleNo,
      ruleVersion: newVersion,
      type: historyType,
      comparedVersion: oldVersion,
    }

    showLoading()
    let result = await ruleCompare(param)
    hideLoading()
    if (result.code == '0') {
      let { rightValue, leftValue } = result.body
      leftValue = leftValue || {}
      for (let key in rightValue) {
        let past = ''
        let current =
          typeof rightValue[key] == 'object'
            ? JSON.stringify(rightValue[key], null, 4)
            : String(rightValue[key])
        if (typeof leftValue[key] == 'object') {
          past = JSON.stringify(leftValue[key], null, 4)
        } else if (leftValue[key] != undefined) {
          past = String(leftValue[key])
        }
        //current='A:eventBody.outBillNo等于<b>XC0049c7</b>\r\nB:<b>eventBody.platform</b>等于<b>android</b>\r\n逻辑：A||B'
        //past='A:eventBody.outBillNo等于<b>XC0049c7</b>\r\nB:<b>eventBody.platform</b>等于<b>android</b>\r\n逻辑：A||B'

        const showDiffOnly = key == 'scriptBody' ? true : false
        diffList.push(
          <div className="mb20 diffBorder overflow-auto max-h500 break-all">
            <ReactDiffViewer
              showDiffOnly={showDiffOnly}
              leftTitle={`${diffDesc[key] || key}(线上)`}
              rightTitle={`${diffDesc[key] || key}(旁路)`}
              oldValue={past}
              // style={{
              //   contentText: {
              //     width: '50%',
              //   },
              // }}
              newValue={current}
            />
          </div>
        )
      }
      setIsOpen(true)
      setContent(diffList)
    } else {
      Modal.error({
        title: '差异结果',
        content: <div className="mt20">{result.message}</div>,
      })
    }
  }
  const newRuleColumn = [
    {
      title: '名字',
      dataIndex: 'ruleNo',
      width: 300,
    },
    {
      title: '规则类型',
      dataIndex: 'nodeTypeCode',
      render: (value) => {
        return <span>{cartType[value]}</span>
      },
    },
    {
      title: '规则描述',
      dataIndex: 'ruleDesc',
      width: 300,
    },

    {
      title: '旧版本号',
      dataIndex: 'oldVersion',
      render: (_, record) => {
        const { historyType, ruleNo, oldVersion } = record
        const url = getLinkForRename(historyType, ruleNo, oldVersion)
        return (
          <a href={url} target="_blank" rel="noreferrer">
            {_}
          </a>
        )
      },
    },
    {
      title: '新版本号',
      dataIndex: 'newVersion',
      render: (_, record) => {
        const { historyType, ruleNo, newVersion } = record
        const url = getLinkForRename(historyType, ruleNo, newVersion)
        return (
          <a href={url} target="_blank" rel="noreferrer">
            {_}
          </a>
        )
      },
    },
    {
      title: '警告信息',
      dataIndex: 'message',
      width: '150px',
    },
    {
      title: '发布单号',
      dataIndex: 'releaseOrderNo',
      render: (_, record) => {
        return (
          <a href={`/bypass/list?releaseOrderNo=${_}`} target="_blank" rel="noreferrer">
            {_}
          </a>
        )
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (text, record) => {
        if (!record.newVersion) return <></>
        return (
          <Button type="primary" size="small" onClick={() => onRuleDiff(record)}>
            规则差异
          </Button>
        )
      },
    },
  ]
  const depFeatureColumn = [
    {
      title: '名字',
      dataIndex: 'ruleNo',
      width: 300,
    },
    {
      title: '规则类型',
      dataIndex: 'nodeTypeCode',
      render: (value) => {
        return <span>{cartType[value]}</span>
      },
    },
    {
      title: '规则描述',
      dataIndex: 'ruleDesc',
      width: 300,
    },
    {
      title: '旧版本号',
      dataIndex: 'oldVersion',
      render: (_, record) => {
        const { historyType, ruleNo, oldVersion } = record
        const url = getLinkForRename(historyType, ruleNo, oldVersion)
        return (
          <a href={url} target="_blank" rel="noreferrer">
            {_}
          </a>
        )
      },
    },
    {
      title: '新版本号',
      dataIndex: 'newVersion',
      render: (_, record) => {
        const { historyType, ruleNo, newVersion } = record
        const url = getLinkForRename(historyType, ruleNo, newVersion)
        return (
          <a href={url} target="_blank" rel="noreferrer">
            {_}
          </a>
        )
      },
    },
    {
      title: '发布单号',
      dataIndex: 'releaseOrderNo',
      render: (_, record) => {
        const publistUrl = gotoPublishUrl(record.status, record.releaseOrderNo)
        return (
          <a href={publistUrl} target="_blank" rel="noreferrer">
            {_}
          </a>
        )
      },
    },
    {
      title: '发布状态',
      dataIndex: 'status',
      render: (val) => {
        return <span>{statusType[val]}</span>
      },
    },
    {
      title: '警告信息',
      dataIndex: 'message',
      width: '150px',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (text, record) => {
        if (!record.newVersion) return <></>
        return (
          <Button type="primary" size="small" onClick={() => onRuleDiff(record)}>
            规则差异
          </Button>
        )
      },
    },
  ]
  useAsyncEffect(async () => {
    if (!taskNo) {
      //没有传递特征名，
      return
    }
    const releaseStatus = await getReleaseStatus()
    if (releaseStatus.code == '0') {
      const statusType = convertListToMap('name', 'desc', releaseStatus.body)
      setStatusType(statusType)
    }
    const { body, code } = await getDetail({
      taskNo,
    })
    let result = await getNodeTypeSelectList()
    if (result.code == '0') {
      const cartType = convertListToMap('key', 'label', result.body)
      setCartType(cartType)
    }
    if (code == '0') {
      setDetails(body)
      setrenameList(body.renameItemVos)
    }
    const statusResult = await getFieldStatus()
    if (statusResult.code == '0') {
      const map = convertListToMap('name', 'desc', statusResult.body)
      setFieldStatus({
        list: body,
        map,
      })
    }
  }, [])

  const renderRenameItem = () => {
    if (renameList.length == 0) {
      return <span className="font-size-20 mb10">没有需要特征批量替换的特征，请检查特征列表</span>
    }
    return renameList.map((item, index) => {
      return (
        <div className="w100% mb10 flex items-center" key={item.key}>
          <span>
            规则类型：
            <Select defaultValue="feature" style={{ width: 120 }} disabled options={renameType} />
          </span>
          <div className="flex w30% items-center ml20">
            <span className="w14%">旧特征：</span>
            <Input
              placeholder="Basic usage"
              disabled
              className="w88%"
              defaultValue={item.oldName}
            />
          </div>
          <div className="flex w30% items-center ml20">
            <span className="w14%">新特征：</span>
            <Input
              placeholder="Basic usage"
              disabled
              className="w88%"
              defaultValue={item.newName}
            />
          </div>
        </div>
      )
    })
  }
  const depFeatures = () => {
    /* 依赖特征展示逻辑 */
    const { dependentFeatures = [] } = details
    return (
      <>
        <div className="borderCor1 p10 mb10">
          <div className="font-size-16 font-bold c-#0055f4 mb10">关联特征</div>
          <ProTable
            className="mt10"
            columns={depFeatureColumn}
            dataSource={dependentFeatures[0].singleRuleRenameTaskVos || []}
            search={false}
            toolBarRender={false}
            bordered
          />
        </div>
      </>
    )
  }
  const depRules = () => {
    /* 依赖规则展示逻辑 */
    const { dependentRules = [] } = details
    return (
      <>
        <div className="borderCor1 p10 mb10">
          <div className="font-size-16 font-bold c-#0055f4 mb10">关联规则</div>
          <ProTable
            className="mt10"
            columns={depFeatureColumn}
            dataSource={dependentRules[0].singleRuleRenameTaskVos || []}
            search={false}
            toolBarRender={false}
            bordered
          />
        </div>
      </>
    )
  }

  return (
    <div className="rename_view">
      {Object.keys(details).length > 0 && (
        <>
          <Card title="特征批量替换" headStyle={{ fontWeight: 'bold' }}>
            <div className="font-size-18 mb10 font-bold c-#008000">任务编号:{taskNo}</div>
            <div className="font-size-18 mb10 font-bold c-#008000">
              当前任务状态:{details.status && fieldStatus.map?.[details.status]}
            </div>
            <div className="borderCor1 pl10 pr10 pt10 mb10">{renderRenameItem()}</div>
            {depRules()}
          </Card>
          <div className={'fmDetails_footer'}>
            <div className={'fmDetails_footer_left'}></div>
            <Space>
              <Button
                type="primary"
                onClick={() => {
                  goto('/feature-manage/rename')
                }}>
                返回列表页
              </Button>
            </Space>
          </div>
          <Modal
            width={'70%'}
            footer={null}
            title="差异详情"
            open={isOpen}
            onCancel={() => setIsOpen(false)}>
            {modalContent}
          </Modal>
        </>
      )}
    </div>
  )
}
export default MyHocPage(Details)
