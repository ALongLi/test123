import { Button, Modal, Radio, Checkbox, Input } from 'antd'
const CheckboxGroup = Checkbox.Group
import React, { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import './index.scss'

export default function Index(props) {
  const { okText, cancelText, type, isModalOpen = false, handleOk, handleCancel } = props
  const [checked, setChecked] = useState(false)
  const [radioValue, setRadioValue] = useState('')
  const [checkedList, setCheckedList] = useState({})
  const userInfo = useSelector(({ common }) => common?.userInfo)
  const teamRiskDomainSelect = useSelector(({ common }) => common?.enumList?.teamRiskDomainSelect)

  const [suffixVal, setSuffixVal] = useState('_copy')

  const checkChange = (e) => {
    setChecked(e.target.checked)
  }
  useEffect(() => {
    //弹窗关闭时，清空下数据
    if (isModalOpen == false) {
      setRadioValue('')
      setChecked(false)
      setSuffixVal('_copy')
    }
  }, [isModalOpen])

  const onGroupChange = (list, code) => {
    if (list.length > 1) {
      Modal.warning({
        title: '不可多选',
        content: '一个风险域只能选一个',
      })
      return
    }
    setCheckedList({
      ...checkedList,
      [code]: [list.pop()],
    })
  }
  const onRadioChange = (e) => {
    setRadioValue(e.target.value)
  }
  const genOptions = (childList) => {
    const val = childList.map((item) => {
      return {
        label: item.title,
        value: item.code,
        disabled: item.code == userInfo.currentDomain.code, //当前风险不能勾选
      }
    })
    return val
  }
  const onOk = () => {
    if (radioValue == '') {
      Modal.warning({
        title: '风险域不可为空',
        content: '请至少选择一个目标风险域',
      })
      return
    }
    if (type == 'feature') {
      handleOk({ targetDomain: radioValue, share: checked })
    } else if (type == 'fastRule') {
      handleOk({ targetDomain: radioValue, nameSuffix: suffixVal })
    } else if (type == 'deepRule') {
      handleOk({ targetDomain: radioValue, nameSuffix: suffixVal })
    }
  }
  return (
    <Modal width={'50%'} title="风险域信息" open={isModalOpen} onOk={onOk} onCancel={handleCancel}>
      <div className="font-bold font-size-20 text-center">选择需要迁移的风险域</div>
      <div className="flex">
        <div className="font-bold">
          <span className="c-#d67878">*</span>风险域：
        </div>
        <div>
          {teamRiskDomainSelect?.map((item) => {
            if (item.riskDomainList.length == 0) {
              return null
            }
            return (
              <div className="flex mb20" key={item.teamName}>
                <div className="w100">{item.teamName}：</div>
                <div>
                  <Radio.Group onChange={(e) => onRadioChange(e)} value={radioValue}>
                    {item.riskDomainList?.map((childItem) => {
                      return (
                        <Radio
                          key={childItem.key}
                          disabled={childItem.key == userInfo.currentDomain.code}
                          value={childItem.key}>
                          {childItem.value}
                        </Radio>
                      )
                    })}
                  </Radio.Group>
                </div>
              </div>
            )
          })}

          {/* {userInfo.authDomainTree?.map((item) => {
            return (
              <div className="flex mb20">
                <div className="w100">{item.title}：</div>
                <div>
                  <Radio.Group onChange={(e) => onRadioChange(e, item.code)} value={radioValue}>
                    {item.children?.map((childItem) => {
                      return (
                        <Radio
                          disabled={childItem.code == userInfo.currentDomain.code}
                          value={childItem.code}>
                          {childItem.title}
                        </Radio>
                      )
                    })}
                  </Radio.Group>
                </div>
              </div>
            )
          })} */}
        </div>
      </div>
      {type == 'feature' && (
        <Checkbox checked={checked} onChange={checkChange} style={{ fontWeight: 'bold' }}>
          同时共享特征
        </Checkbox>
      )}
      {type == 'fastRule' && (
        <div className="flex items-center">
          <span className="mr10 font-bold">复制规则命名后缀：</span>
          <Input
            value={suffixVal}
            style={{ width: '50%' }}
            onChange={(e) => {
              setSuffixVal(e.target.value)
            }}
          />
        </div>
      )}
    </Modal>
  )
}
