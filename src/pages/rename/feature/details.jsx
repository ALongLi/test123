import { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { Card, Form, message, Select, Input, Button, Space, Modal, Segmented } from 'antd'
import { MinusCircleOutlined } from '@ant-design/icons'

import { getDetail, save } from '@/services/rename'
import { getNodeTypeSelectList } from '@/services/common'
import { useSelector } from 'react-redux'
import { useAsyncEffect } from 'ahooks'
import './details.scss'
// import { isCanOption } from '@/utils/member'
import Loading, { showLoading, hideLoading } from '@/components/SpinLoading'
import AuthWrapper from '@/components/AuthWrapper'
import ProTable from '@ant-design/pro-table'
import cloneDeep from 'lodash/cloneDeep'
import { convertListToMap, getLinkForRename } from '@/utils/common'
import { getFuzzyFeature } from '@/services/cp-manager/contract-manage'
import { MyHocPage } from '@/components/BasePage'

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
let timeid = null
function Details({ roles, query, goto }) {
  const [details, setDetails] = useState({})
  const [renameList, setrenameList] = useState([])
  const [cartType, setCartType] = useState({})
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
    if (/[ ]+/.test(value)) {
      if (type == 'oldName') {
        newData[rowIndex]['oldError'] = true
      }
      if (type == 'newName') {
        newData[rowIndex]['newError'] = true
      }
    } else {
      if (type == 'oldName') {
        newData[rowIndex]['oldError'] = false
      }
      if (type == 'newName') {
        newData[rowIndex]['newError'] = false
      }
    }
    setrenameList(newData)
  }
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
  const renderRenameItem = () => {
    const list = renameList.map((item, index) => {
      return (
        <div className="w100% mb10 flex items-center" key={item.key}>
          <div className="flex w30% items-center ml20">
            <span>规则类型：</span>
            <Select defaultValue="feature" style={{ width: '75%' }} disabled options={renameType} />
          </div>

          <div className="flex w30% items-center ml20">
            <span className="">旧特征：</span>
            <Select
              showSearch
              style={{ width: '80%' }}
              defaultValue={item.oldName}
              defaultActiveFirstOption={false}
              suffixIcon={null}
              filterOption={false}
              options={item.oldOptions || []}
              onSearch={(value) => {
                const run = debounce(
                  async () => {
                    const result = await getFuzzyFeature({
                      text: value,
                    })
                    if (result.code == '0') {
                      const options = result.body.map((item) => {
                        return {
                          label: `${item.fName}(${item.dataType})(${item.desc})`,
                          value: item.fName,
                        }
                      })
                      let newData = cloneDeep(renameList)
                      newData[index]['oldOptions'] = options
                      setrenameList(newData)
                    }
                  },
                  1000,
                  value
                )
                run()
              }}
              onChange={(value) => change(value, 'oldName', index)}
            />
          </div>

          <div className="flex w30% items-center ml20">
            <span className="">新特征：</span>
            {/* <Input
              placeholder="Basic usage"
              className="w88b"
              defaultValue={item.oldName}
              style={{border:item.oldError?'1px solid red':null}}
              onChange={(e) => change(e.target.value, 'oldName', index)}
            /> */}

            <Select
              showSearch
              style={{ width: '80%' }}
              defaultValue={item.newName}
              defaultActiveFirstOption={false}
              suffixIcon={null}
              filterOption={false}
              options={item.newOptions || []}
              onSearch={(value) => {
                const run = debounce(
                  async () => {
                    const result = await getFuzzyFeature({
                      text: value,
                    })
                    if (result.code == '0') {
                      const options = result.body.map((item) => {
                        return {
                          label: `${item.fName}(${item.dataType})(${item.desc})`,
                          value: item.fName,
                        }
                      })
                      let newData = cloneDeep(renameList)
                      newData[index]['newOptions'] = options
                      setrenameList(newData)
                    }
                  },
                  1000,
                  value
                )
                run()
              }}
              onChange={(value) => change(value, 'newName', index)}
            />
          </div>
          <MinusCircleOutlined
            className="font-size-18  c-#ff0000"
            onClick={() => delFeature(index)}
          />
        </div>
      )
    })
    return (
      <>
        {list.length == 0 ? (
          <span className="font-size-18 mb10">没有需要特征批量替换的特征，请检查特征列表</span>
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
  const depRules = () => {
    /* 依赖规则展示逻辑 */
    const { dependentRules = [] } = details
    if (dependentRules.length == 0) {
      return <></>
    }
    return (
      <div className="borderCor1 mt10 p10">
        <div className="font-size-16 font-bold c-#0055f4 mb10">依赖规则</div>
        <ProTable
          className="mt10"
          columns={depFeatureColumn}
          dataSource={dependentRules[0].singleRuleRenameTaskVos || []}
          search={false}
          toolBarRender={false}
          bordered
        />
      </div>
    )
  }
  const offlineRules = () => {
    /* 依赖规则展示逻辑 */
    const { offlineRules = [] } = details
    if (offlineRules.length == 0) {
      return <></>
    }
    return (
      <div className="borderCor1 mt10 p10">
        <div className="font-size-16 font-bold c-#0055f4 mb10">待下线特征</div>
        <ProTable
          className="mt10"
          columns={depFeatureColumn}
          dataSource={offlineRules[0].singleRuleRenameTaskVos || []}
          search={false}
          toolBarRender={false}
          bordered
        />
      </div>
    )
  }
  const newRulesView = () => {
    /* 新特征展示逻辑 */
    const { newRules = [] } = details
    if (newRules.length == 0) {
      return <></>
    }
    return (
      <div className="borderCor1 mt10 p10">
        <div className="font-size-16 font-bold c-#0055f4 mb10">新建特征信息</div>
        <ProTable
          className="mt10"
          columns={newRuleColumn}
          dataSource={newRules[0].singleRuleRenameTaskVos || []}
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
    let oldNotBlank = true
    let newNotBlank = true
    const newData = cloneDeep(renameList)
    newData.forEach((item) => {
      const { oldName = '', newName = '' } = item
      if (!oldName) {
        isCheck = false
        item.oldError = true
      }
      if (!newName) {
        isCheck = false
        item.newError = true
      }
      if (/[ ]+/.test(oldName)) {
        item.oldError = true
        oldNotBlank = false
      }
      if (/[ ]+/.test(newName)) {
        item.newError = true
        newNotBlank = false
      }
    })
    if (isCheck == false) {
      Modal.warning({
        title: '请检查特征名称',
        content: '特征旧名称，新名称不可为空',
      })
      setrenameList(newData)
      return false
    }
    if (oldNotBlank == false || newNotBlank == false) {
      Modal.warning({
        title: '请检查特征名称',
        content: '特征名字不可以空字符串开头，或空字符串结尾',
      })
      setrenameList(newData)
      return false
    }
    return true
  }
  const onSave = async () => {
    if (renameList.length == 0) {
      Modal.warning({
        title: '请检查特征名称',
        content: '至少需要有一条批量替换的特征',
      })
      return
    }
    if (!checkParam()) {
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
    } else {
      let errInfo = []
      body?.forEach((item) => {
        errInfo.push(item)
      })
      Modal.error({
        width: '600px',
        title: message,
        content: <div className="whitespace-break-spaces">{errInfo.join('\n\r')}</div>,
      })
    }
  }
  return (
    <div className="rename_view">
      <Card title="新建特征批量替换任务" headStyle={{ fontWeight: 'bold' }}>
        <div className="borderCor1 pl10 pr10 pt10">{renderRenameItem()}</div>
        {/* {newRulesView()} */}
        {/* {depFeatures()} */}
        {depRules()}
        {/* {offlineRules()} */}
      </Card>
      <div className={'fmDetails_footer'}>
        <div className={'fmDetails_footer_left'}></div>
        <Space>
          <Button type="primary" onClick={() => analyseDep()}>
            分析依赖
          </Button>
          <AuthWrapper auth={['nse_rename_task:edit', 'B00000034']}>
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
