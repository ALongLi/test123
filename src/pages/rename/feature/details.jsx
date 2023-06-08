import { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { Card, Form, message, Select, Input, Button, Space, Modal, Segmented } from 'antd'
import { MinusCircleOutlined } from '@ant-design/icons'

import { getDetail, save } from '@/services/rename'
import { getNodeTypeSelectList } from '@/services/common'
import { useSelector } from 'react-redux'
import { useAsyncEffect } from 'ahooks'
import './details.scss'
import './details.ctc.css'
// import { isCanOption } from '@/utils/member'
import { withNavigation, MyHocPage } from '@/components/BasePage'
import Loading, { showLoading, hideLoading } from '@/components/SpinLoading'
import AuthWrapper from '@/components/AuthWrapper'
import ProTable from '@ant-design/pro-table'
import cloneDeep from 'lodash/cloneDeep'
import { getEnumMap, convertListToMap } from '@/utils/common'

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
  const [cartType, setCartType] = useState({})
  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const riskDomainSelectEnum = getEnumMap(riskDomainSelect)

  const ids = decodeURIComponent(query.ids)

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
      title: '版本号',
      dataIndex: 'oldVersion',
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
      title: '版本号',
      dataIndex: 'oldVersion',
    },
    {
      title: '警告信息',
      dataIndex: 'message',
    },
  ]
  useAsyncEffect(async () => {
    if (!ids) {
      //没有传递特征名，
      return
    }
    const idArr = ids.split(',')
    const renameItems = idArr.map((item) => {
      return {
        nodeTypeCode: 'feature',
        oldName: item,
        newName: '',
        key: item,
      }
    })
    setrenameList(renameItems)
    const { body, code } = await getDetail({
      singeRenameItemDtos: renameItems,
      // taskNo: 'RENAME_TASK022',
    })
    let result = await getNodeTypeSelectList()
    if (result.code == '0') {
      const cartType = convertListToMap('key', 'label', result.body)
      setCartType(cartType)
    }
    if (code == '0') {
      setDetails(body)
    }
  }, [])

  const delFeature = (index) => {
    let newData = cloneDeep(renameList)
    newData.splice(index, 1)
    setrenameList(newData)
  }
  const addFeature = () => {
    let newData = cloneDeep(renameList)
    newData.push({
      nodeTypeCode: 'feature',
      oldName: '',
      newName: '',
      key: new Date().getTime(),
    })
    setrenameList(newData)
  }
  const change = (value, type, rowIndex) => {
    let newData = cloneDeep(renameList)
    newData[rowIndex][type] = value
    setrenameList(newData)
  }
  const renderRenameItem = () => {
    const list = renameList.map((item, index) => {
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
              className="w88b"
              defaultValue={item.oldName}
              onChange={(e) => change(e.target.value, 'oldName', index)}
            />
          </div>
          <div className="df w30b aic ml20">
            <span className="w14b">新名字：</span>
            <Input
              placeholder="Basic usage"
              className="w88b"
              defaultValue={item.newName}
              onChange={(e) => change(e.target.value, 'newName', index)}
            />
          </div>
          <MinusCircleOutlined className="fs18 ml20 cff0000" onClick={() => delFeature(index)} />
        </div>
      )
    })
    return (
      <>
        {list.length == 0 ? (
          <span className="fs18 mb10">没有需要重命名的特征，请检查特征列表</span>
        ) : (
          list
        )}
        <div className="marginleft70b mb10">
          <Button type="primary" onClick={() => addFeature()}>
            新增一行
          </Button>
        </div>
      </>
    )
  }
  const depFeatures = () => {
    /* 依赖特征展示逻辑 */
    let segList = []
    const { dependentFeatures = [] } = details
    if (dependentFeatures.length == 0) {
      return <></>
    }
    dependentFeatures.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <div className="borderCor1 mt10 p10">
        <div className="fs16 fwb c0055f4 mb10">依赖特征</div>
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
    )
  }
  const depRules = () => {
    /* 依赖规则展示逻辑 */
    let segList = []
    const { dependentRules = [] } = details
    if (dependentRules.length == 0) {
      return <></>
    }
    dependentRules.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <div className="borderCor1 mt10 p10">
        <div className="fs16 fwb c0055f4 mb10">依赖规则</div>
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
    )
  }
  const offlineRules = () => {
    /* 依赖规则展示逻辑 */
    let segList = []
    const { offlineRules = [] } = details
    if (offlineRules.length == 0) {
      return <></>
    }
    offlineRules.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <div className="borderCor1 mt10 p10">
        <div className="fs16 fwb c0055f4 mb10">待下线特征</div>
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
    )
  }
  const newRulesView = () => {
    /* 新特征展示逻辑 */
    let segList = []
    const { newRules = [] } = details
    if (newRules.length == 0) {
      return <></>
    }
    newRules.forEach((item, index) => {
      segList.push({ label: riskDomainSelectEnum[item.riskDomainCode].text, value: index })
    })
    return (
      <div className="borderCor1 mt10 p10">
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
    )
  }

  const analyseDep = async () => {
    showLoading()
    const { body, code } = await getDetail({
      singeRenameItemDtos: renameList,
    })
    if (code == '0') {
      setDetails(body)
    }
    hideLoading()
  }
  const checkParam = () => {
    let isCheck = true
    renameList.forEach((item) => {
      if (!item.oldName || !item.newName) {
        isCheck = false
      }
    })
    return isCheck
  }
  const onSave = async () => {
    if (renameList.length == 0) {
      Modal.warning({
        title: '请检查特征名称',
        content: '至少需要有一条重命名的特征',
      })
      return
    }
    if (!checkParam()) {
      Modal.warning({
        title: '请检查特征名称',
        content: '特征旧名称，新名称不可为空',
      })
      return
    }
    showLoading()
    const { body, code, message } = await save({
      renameItemDtos: renameList,
    })
    hideLoading()
    if (code == '0') {
      Modal.success({
        title: message,
        content: <div>任务编号:{body}</div>,
        afterClose: () => {
          goto('/feature-manage/rename')
        },
      })
    } else if (code == '1') {
      let errInfo = []
      body.rules?.forEach((item) => {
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
  }
  return (
    <div className="rename_view">
      <Card title="新建重命名任务" headStyle={{ fontWeight: 'bold' }}>
        <div className="borderCor1 pl10 pr10 pt10">{renderRenameItem()}</div>
        {newRulesView()}
        {depFeatures()}
        {depRules()}
        {offlineRules()}
      </Card>
      <div className={'fmDetails_footer'}>
        <div className={'fmDetails_footer_left'}></div>
        <Space>
          <Button type="primary" onClick={() => analyseDep()}>
            分析依赖
          </Button>
          <AuthWrapper auth={['nse_feature:edit']}>
            <Button type="primary" htmlType="submit" onClick={() => onSave()}>
              任务创建
            </Button>
          </AuthWrapper>
          <Button
            onClick={() => {
              goto('/feature-manage/rename')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
export default MyHocPage(Details)
