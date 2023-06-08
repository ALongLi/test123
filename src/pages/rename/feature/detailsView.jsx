import { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { Card, Form, message, Select, Input, Button, Space, Modal, Segmented } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'

import { getDetail, asyncUpdate, getFieldStatus, ruleCompare } from '@/services/rename'
import { getNodeTypeSelectList } from '@/services/common'
import { useSelector } from 'react-redux'
import { useAsyncEffect } from 'ahooks'
import './detailsView.scss'
import './detailsView.ctc.css'
import ReactDiffViewer from 'react-diff-viewer'
import { withNavigation, MyHocPage } from '@/components/BasePage'
import Loading, { showLoading, hideLoading } from '@/components/SpinLoading'
import ProTable from '@ant-design/pro-table'
import { getEnumMap, convertListToMap, getLinkForRename } from '@/utils/common'
import { common } from '@/config/qconfig/common'
import { Model } from 'echarts'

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
  const [depFeatIndex, setDepFeatIndex] = useState(0)
  const [depRuleIndex, setDepRuleIndex] = useState(0)
  const [offlineIndex, setOfflineIndex] = useState(0)
  const [newRuleIndex, setNewRuleIndex] = useState(0)
  const [fieldStatus, setFieldStatus] = useState({})
  const [cartType, setCartType] = useState({})
  const [isOpen, setIsOpen] = useState(false)
  const [modalContent, setContent] = useState(null)
  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const riskDomainSelectEnum = getEnumMap(riskDomainSelect)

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
          <div className="mb20 diffBorder ofa mah500 wbba">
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
      Model.error({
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
          <a href={url} target="_blank">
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
          <a href={url} target="_blank">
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
          <a href={`/bypass/list?releaseOrderNo=${_}`} target="_blank">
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
          <a href={url} target="_blank">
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
          <a href={url} target="_blank">
            {_}
          </a>
        )
      },
    },
    {
      title: '发布单号',
      dataIndex: 'releaseOrderNo',
      render: (_, record) => {
        return (
          <a href={`/bypass/list?releaseOrderNo=${_}`} target="_blank">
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
      return <span className="fs20 mb10">没有需要重命名的特征，请检查特征列表</span>
    }
    return renameList.map((item, index) => {
      return (
        <div className="w100b mb10 df aic" key={item.key}>
          <span>
            规则类型：
            <Select defaultValue="feature" style={{ width: 120 }} disabled options={renameType} />
          </span>
          <div className="df w30b aic ml20">
            <span className="w14b">旧名字：</span>
            <Input
              placeholder="Basic usage"
              disabled
              className="w88b"
              defaultValue={item.oldName}
            />
          </div>
          <div className="df w30b aic ml20">
            <span className="w14b">新名字：</span>
            <Input
              placeholder="Basic usage"
              disabled
              className="w88b"
              defaultValue={item.newName}
            />
          </div>
        </div>
      )
    })
  }
  const newRulesView = () => {
    /* 新特征展示逻辑 */
    let segList = []
    const { newRules = [], nextTaskEnum } = details
    if (newRules.length == 0) {
      return (
        <>
          {type == 'edit' && (
            <Button
              type="link"
              style={{display:"block"}}
              disabled={nextTaskEnum == 'NEW_RULES' ? false : true}
              onClick={() => updateTask('RENAME_TASK_CREATION')}>
              <div className="fs18 c0055f4 fwb">
                <span>第一步：发布新特征</span>
                {nextTaskEnum != 'NEW_RULES' && <span className="cb5b3b3">(当前状态不可操作)</span>}
              </div>
            </Button>
          )}
        </>
      )
    }
    newRules.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <>
        {type == 'edit' && (
          <Button
            type="link"
            style={{display:"block"}}
            disabled={nextTaskEnum == 'NEW_RULES' ? false : true}
            onClick={() => updateTask('RENAME_TASK_CREATION')}>
            <div className="fs18 c0055f4 fwb">
              <span>第一步：发布新特征</span>
              {nextTaskEnum != 'NEW_RULES' && <span className="cb5b3b3">(当前状态不可操作)</span>}
            </div>
          </Button>
        )}
        <div className="borderCor1 p10 mb10">
          <div className="fs16 fwb c0055f4 mb10">新建特征信息</div>
          <Segmented options={segList} onChange={(value) => setNewRuleIndex(value)} />
          <ProTable
            className="mt10"
            columns={newRuleColumn}
            dataSource={newRules[newRuleIndex].singleRuleRenameTaskVos || []}
            search={false}
            toolBarRender={false}
            bordered
          />
        </div>
      </>
    )
  }
  const depFeatures = () => {
    /* 依赖特征展示逻辑 */
    let segList = []
    const { dependentFeatures = [], nextTaskEnum } = details
    if (dependentFeatures.length == 0) {
      return (
        <>
          {type == 'edit' && (
            <Button
              type="link"
              style={{display:"block"}}
              disabled={nextTaskEnum == 'DEPENDENT_FEATURES' ? false : true}
              onClick={() => updateTask('NEW_RULES_PUBLISHED')}>
              <div className="fs18 c0055f4 fwb">
                <span>第二步：发布关联特征</span>
                {nextTaskEnum != 'DEPENDENT_FEATURES' && (
                  <span className="cb5b3b3">(当前状态不可操作)</span>
                )}
              </div>
            </Button>
          )}
        </>
      )
    }
    dependentFeatures.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <>
        {type == 'edit' && (
          <Button
            type="link"
            style={{display:"block"}}
            disabled={nextTaskEnum == 'DEPENDENT_FEATURES' ? false : true}
            onClick={() => updateTask('NEW_RULES_PUBLISHED')}>
            <div className="fs18 c0055f4 fwb">
              <span>第二步：发布关联特征</span>
              {nextTaskEnum != 'DEPENDENT_FEATURES' && (
                <span className="cb5b3b3">(当前状态不可操作)</span>
              )}
            </div>
          </Button>
        )}
        <div className="borderCor1 p10 mb10">
          <div className="fs16 fwb c0055f4 mb10">关联特征</div>
          <Segmented options={segList} onChange={(value) => setDepFeatIndex(value)} />
          <ProTable
            className="mt10"
            columns={depFeatureColumn}
            dataSource={dependentFeatures[depFeatIndex].singleRuleRenameTaskVos || []}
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
    let segList = []
    const { dependentRules = [], nextTaskEnum } = details
    if (dependentRules.length == 0) {
      return (
        <>
          {type == 'edit' && (
            <Button
              type="link"
              style={{display:"block"}}
              disabled={nextTaskEnum == 'DEPENDENT_RULES' ? false : true}
              onClick={() => updateTask('DEPENDENT_FEATURES_PUBLISHED')}>
              <div className="fs18 c0055f4 fwb">
                <span>第三步：发布关联规则</span>
                {nextTaskEnum != 'DEPENDENT_RULES' && (
                  <span className="cb5b3b3">(当前状态不可操作)</span>
                )}
              </div>
            </Button>
          )}
        </>
      )
    }
    dependentRules.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <>
        {type == 'edit' && (
          <Button
            type="link"
            style={{display:"block"}}
            disabled={nextTaskEnum == 'DEPENDENT_RULES' ? false : true}
            onClick={() => updateTask('DEPENDENT_FEATURES_PUBLISHED')}>
            <div className="fs18 c0055f4 fwb">
              <span>第三步：发布关联规则</span>
              {nextTaskEnum != 'DEPENDENT_RULES' && (
                <span className="cb5b3b3">(当前状态不可操作)</span>
              )}
            </div>
          </Button>
        )}
        <div className="borderCor1 p10 mb10">
          <div className="fs16 fwb c0055f4 mb10">关联规则</div>
          <Segmented options={segList} onChange={(value) => setDepRuleIndex(value)} />
          <ProTable
            className="mt10"
            columns={depFeatureColumn}
            dataSource={dependentRules[depRuleIndex].singleRuleRenameTaskVos || []}
            search={false}
            toolBarRender={false}
            bordered
          />
        </div>
      </>
    )
  }
  const offlineRules = () => {
    /* 依赖规则展示逻辑 */
    let segList = []
    const { offlineRules = [], nextTaskEnum } = details
    if (offlineRules.length == 0) {
      return (
        <>
          {type == 'edit' && (
            <Button
              type="link"
              style={{display:"block"}}
              disabled={nextTaskEnum == 'OFFLINE_RULES' ? false : true}
              onClick={() => updateTask('DEPENDENT_RULES_PUBLISHED')}>
              <div className="fs18 c0055f4 fwb">
                <span>第四步：下线旧特征名</span>
                {nextTaskEnum != 'OFFLINE_RULES' && (
                  <span className="cb5b3b3">(当前状态不可操作)</span>
                )}
              </div>
            </Button>
          )}
        </>
      )
    }
    offlineRules.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <>
        {type == 'edit' && (
          <Button
            type="link"
            style={{display:"block"}}
            disabled={nextTaskEnum == 'OFFLINE_RULES' ? false : true}
            onClick={() => updateTask('DEPENDENT_RULES_PUBLISHED')}>
            <div className="fs18 c0055f4 fwb">
              <span>第四步：下线旧特征名</span>
              {nextTaskEnum != 'OFFLINE_RULES' && (
                <span className="cb5b3b3">(当前状态不可操作)</span>
              )}
            </div>
          </Button>
        )}
        <div className="borderCor1 p10 mb10">
          <div className="fs16 fwb c0055f4 mb10">旧特征名</div>
          <Segmented options={segList} onChange={(value) => setOfflineIndex(value)} />
          <ProTable
            className="mt10"
            columns={depFeatureColumn}
            dataSource={offlineRules[offlineIndex].singleRuleRenameTaskVos || []}
            search={false}
            toolBarRender={false}
            bordered
          />
        </div>
      </>
    )
  }

  const updateTask = (status) => {
    const { event, title } = getEventByStatus(status)
    const currentStatus = details.status //当前状态
    Modal.confirm({
      title: title,
      icon: <ExclamationCircleOutlined />,
      //content: 'Some descriptions',
      onOk: async () => {
        const { body, code, message } = await asyncUpdate({ status: currentStatus, event, taskNo })
        if (code == '0') {
          Modal.success({
            title: message,
            afterClose: async () => {
              const { body, code } = await getDetail({
                taskNo,
              })
              if (code == '0') {
                setDetails(body)
              }
            },
          })
        } else if (code == '1') {
          let errInfo = []
          body?.rules?.forEach((item) => {
            const {ruleNo,nodeTypeCode,message,riskDomainCode}=item
            let title = `ruleNo:${ruleNo},错误信息:${message}`
            if (nodeTypeCode) {
              title+=`,规则类型:${cartType[nodeTypeCode]}`
            }
            if (riskDomainCode) {
              title=title+`,${riskDomainSelectEnum[riskDomainCode].text}(${riskDomainCode})`
            }
            errInfo.push(title)
          })
          Modal.error({
            width: '600px',
            title: message,
            content: <div className="wsbs">{errInfo.join('\n\r')}</div>,
          })
        } else {
          Modal.error({
            width: '600px',
            title: '出错信息',
            content: <div className="wsbs">{message}</div>,
          })
        }
      },
      onCancel() {
        console.log('Cancel')
      },
    })
  }
  const getEventByStatus = (status) => {
    let event = '',
      title
    switch (status) {
      case 'RENAME_TASK_CREATION':
        //第一步：发布新特征用的状态
        event = 'CREATE_NEW_RULES_RELEASE_ORDER'
        title = '确认发布新特征吗'
        break
      case 'NEW_RULES_PUBLISHED':
        //第二步：发布依赖特征用的状态
        event = 'CREATE_DEPENDENT_FEATURES_RELEASE_ORDER'
        title = '确认发布依赖特征吗'
        break
      case 'DEPENDENT_FEATURES_PUBLISHED':
        //第三步：发布依赖规则用的状态
        event = 'CREATE_DEPENDENT_RULES_RELEASE_ORDER'
        title = '确认发布依赖规则吗'
        break
      case 'DEPENDENT_RULES_PUBLISHED':
        //第四步：下线旧特征用的状态
        event = 'CREATE_OFFLINE_RULES_RELEASE_ORDER'
        title = '确认下线旧特征吗'
        break
    }
    return { event, title }
  }

  return (
    <div className="rename_view">
      {Object.keys(details).length > 0 && (
        <>
          <Card title="重命名任务详情" headStyle={{ fontWeight: 'bold' }}>
            <div className='fs18 mb10 fwb c008000'>任务编号:{ taskNo}</div>
            <div className="fs18 mb10 fwb c008000">
              当前任务状态:{details.status && fieldStatus.map?.[details.status]}
            </div>
            <div className="borderCor1 pl10 pr10 pt10 mb10">{renderRenameItem()}</div>
            {newRulesView()}
            {depFeatures()}
            {depRules()}
            {offlineRules()}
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
