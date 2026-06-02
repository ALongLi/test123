/*
 * @Author: ziqian.wang
 * @Date: 2021/6/7
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { getEnv } from '@/utils'
import { Button, Input, message } from 'antd'
import { SettingOutlined, PlusOutlined } from '@ant-design/icons'
import { ModalView, ConfirmView, WarningView, ProTableView } from '@/components/index'

import { bizListColumns } from '@/model/basicconfig/bizTable'

import './biz.scss'
import { isCanOption } from '@/components/AuthWrapper'

const { TextArea } = Input

@MyHocPage
export default class Biz extends MyBasePage {
  static menuRule = ['base_configs:view']
  pageName = 'biz'

  MyModalRef = React.createRef()

  saveBizParam = { bizName: '', bizNo: '', memo: '' }

  state = {
    modalViewType: 'add',
    bizColumns: [],
    bizList: [],
    basicConfigEditRule: false,
    basicConfigDeleteRule: false,
    basicConfig: {},
    env: '',
  }

  // init
  getInitialState = async () => {
    const { bizColumns } = bizListColumns(false)
    const env = getEnv()
    this.setState({
      // title: '业务线',
      bizColumns,
      env,
    })
  }

  componentDidMount = async () => {
    await this.getInitialState()
    let { basicConfig } = await this.getQConfig('basicConfig')
    let bizList = await this.getBizList()
    let basicConfigEditRule = isCanOption(this.props.userInfo.roles, [
      basicConfig.basicConfigEditRule,
      'B00000227',
    ])
    let basicConfigDeleteRule = isCanOption(this.props.userInfo.roles, [
      basicConfig.basicConfigDeleteRule,
      'B00000211',
    ])
    const { bizColumns } = bizListColumns(basicConfigEditRule, basicConfigDeleteRule)
    this.setState({
      bizList,
      basicConfigEditRule,
      basicConfigDeleteRule,
      bizColumns,
      basicConfig,
    })
  }

  getBizList = async () => {
    let bizRes = await this.fetchData({ url: 'biz/getBizList', method: 'GET' })
    bizRes.body.bizList.map((item) => {
      item.key = item.bizNo
    })
    return bizRes.body.bizList
  }

  onAdd = async () => {
    this.setState({
      modalViewType: 'add',
    })
    this.MyModalRef.current.show()
  }

  onSaveBizParamChange = (val, type) => {
    this.saveBizParam[type] = val
  }

  refresh = async () => {
    this.saveBizParam = { bizName: '', bizNo: '', memo: '' }
    this.MyModalRef.current.hide()
    let bizList = await this.getBizList()
    this.setState({
      bizList,
    })
  }

  onCreate = () => {
    const { bizNo, bizName } = this.saveBizParam
    let errTitle = []
    const { modalViewType } = this.state

    if (!bizNo || bizNo.trim().length > 20) {
      errTitle.push(<div>业务线数字编号长度不能超过20</div>)
    }
    if (!bizNo || bizNo.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>业务线数字编号不能为空</div>)
    }
    if (!bizNo || bizName.trim().length > 20) {
      errTitle.push(<div>业务线名称长度不能超过20</div>)
    }
    if (!bizName || bizName.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>业务线名称不能为空</div>)
    }
    if (modalViewType === 'add') {
      if (bizNo && !/^[0-9]+$/.test(bizNo)) {
        errTitle.push(<div>业务线编号必须为数字</div>)
      }
    }

    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    this.saveBiz()
  }

  saveBiz = async () => {
    const { modalViewType } = this.state
    let addModel = this.saveBizParam
    let saveUrl = modalViewType === 'add' ? 'biz/addBiz' : 'biz/updateBiz'
    let title = modalViewType === 'add' ? '业务线添加' : '业务线修改'
    const result = await this.fetchData({ url: saveUrl, param: addModel })
    WarningView({
      title: title,
      content: (
        <>
          <div dangerouslySetInnerHTML={{ __html: result.message }} />
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.MyModalRef.current.hide()
          this.refresh()
        }
      },
    })
  }

  onRowClick = async (record, event) => {
    let target = event.target
    if (target.className != 'lookrow') {
      return
    }

    if (target.name === 'edit') {
      Object.keys(this.saveBizParam).forEach((key) => {
        this.saveBizParam[key] = record[key]
      })

      this.setState({
        modalViewType: target.name,
      })

      this.MyModalRef.current.show()
    } else if (target.name === 'delete') {
      ConfirmView({
        title: '删除',
        content: (
          <>
            <div>确认删除当前业务线?</div>
          </>
        ),
        onOk: () => {
          this.deleteByBizNo(record.bizNo)
        },
      })
    }
  }

  deleteByBizNo = async (bizNo) => {
    let result = await this.fetchData({ url: `biz/delete/${bizNo}`, method: 'GET' })
    if (result.code == '0') {
      message.success('业务线已删除')
    } else {
      message.error(`${result.message}`)
    }
    this.refresh()
  }

  renderModalView = () => {
    const { modalViewType } = this.state
    let childElem
    if (modalViewType === 'add') {
      childElem = (
        <ModalView title={'业务线添加'} width={'40%'} ref={this.MyModalRef} onOk={this.onCreate}>
          <div className="flex mb-20px items-center items-center">
            <div className="font-bold w-20%  font-size-15 ">业务线名称：</div>
            <Input
              className="w-78%"
              onChange={(e) => this.onSaveBizParamChange(e.target.value, 'bizName')}
            />
            <span className="ml5 c-#FF0000">*</span>
          </div>
          <div className="flex mb20 items-center">
            <div className="font-bold w-20%  font-size-15 ">业务线数字编号：</div>
            <Input
              className="w-78%"
              onChange={(e) => this.onSaveBizParamChange(e.target.value, 'bizNo')}
            />
            <span className="ml5 c-#FF0000">*</span>
          </div>
          <div className="flex mb20 items-center">
            <div className="font-bold w-20%  font-size-15 ">备注：</div>
            <TextArea
              className="w-78%"
              onChange={(e) => this.onSaveBizParamChange(e.target.value, 'memo')}
            />
          </div>
        </ModalView>
      )
    } else if (modalViewType === 'edit') {
      childElem = (
        <ModalView title={'业务线修改'} width={'40%'} ref={this.MyModalRef} onOk={this.onCreate}>
          <div className="flex mb20 items-center">
            <div className="font-bold w-20%  font-size-15 ">业务线名称：</div>
            <Input
              className="w-78%"
              onChange={(e) => this.onSaveBizParamChange(e.target.value, 'bizName')}
              defaultValue={this.saveBizParam.bizName}
            />
            <span className="ml5 c-#FF0000">*</span>
          </div>
          <div className="flex mb20 items-center">
            <div className="font-bold w-20%  font-size-15 ">业务线数字编号：</div>
            <Input className="w-78%" defaultValue={this.saveBizParam.bizNo} disabled />
          </div>
          <div className="flex mb20 items-center">
            <div className="font-bold w-20%  font-size-15 ">备注：</div>
            <TextArea
              className="w-78%"
              onChange={(e) => this.onSaveBizParamChange(e.target.value, 'memo')}
              defaultValue={this.saveBizParam.memo}
            />
          </div>
        </ModalView>
      )
    }

    return childElem
  }

  render() {
    const { bizColumns, bizList, basicConfigEditRule } = this.state
    return (
      <div>
        {/* <span className="c697882 fs22 mb20">业务线管理</span> */}
        <div className="p24 bg-#fff search">
          <div className="flex justify-between title">
            <div className="font-size-16 font-bold">
              <SettingOutlined /> 业务线管理
            </div>
          </div>
          {basicConfigEditRule && (
            <Button type="primary" className="mt20" onClick={this.onAdd}>
              新建业务线
              <PlusOutlined />
            </Button>
          )}
          <ProTableView columns={bizColumns} dataSource={bizList} onRowClick={this.onRowClick} />
        </div>
        {this.renderModalView()}
      </div>
    )
  }
}
