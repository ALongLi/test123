import React from 'react'
import Head from '@ctrip/nfes-next/head'
import MyBasePage, { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { getEnv, getStroage, setStroage } from '@/util'

import { Button, Input, message, Checkbox, Spin } from 'antd'
import Loading from '@ctrip/nfes-ui/lib/components/Loading'
const { TextArea } = Input
import { SearchOutlined } from '@ant-design/icons'
import { SelectView, ModalView, ConfirmView, WarningView, ProTableView } from '@/components/index'

import { scenesColumns } from '@/model/bwlist/scenes'
import { getCommonData } from '@/model/common'
import { scenesStatus, enctyType } from '@/config/bwconfig'
import { isCanOption } from '@/util/member'

import './queryScenes.scss'
import './queryScenes.ctc.css'

@MyHocPage
export default class List extends MyBasePage {
  // Initial Page
  static menuRule = ['list_library:view']
  pageName = 'query-Scene'
  pageId = '1111'
  MyModalRef = React.createRef()
  ProTableRef = React.createRef()
  selectParam = { listNo: '', scenesName: '', scenesNo: '', status: '', pageNo: 1, pageSize: 100 }
  addParam = {}
  clickIndex = 0
  comment = ''
  remark = ''
  state = {
    modalViewType: 'add',
    scenesList: [],
    searchType: '',
    bwScenesConfigEdit: false,
    bwScenesConfigDisable: false,
    columns: { list: [] },
    currentScenes: {},
    bwList: [],
  }
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    let bwListconfig = await this.getQConfig('bwList', ctx)
    const scenesList = await this.queryScenesConfig()

    const title = '服务场景配置|风控决策引擎'
    return {
      title,
      scenesList,
      bwListconfig,
    }
  }
  componentDidMount = async () => {
    let { bwListconfig, bwScenesConfigEdit, bwScenesConfigDisable } = this.state
    bwScenesConfigEdit = isCanOption(
      this.props.userInfo.roles,
      JSON.parse(bwListconfig.bwScenesConfigEdit)
    )
    bwScenesConfigDisable = isCanOption(
      this.props.userInfo.roles,
      JSON.parse(bwListconfig.bwScenesConfigDisable)
    )
    const columns = scenesColumns(bwScenesConfigEdit)
    this.setState({
      bwScenesConfigEdit,
      bwScenesConfigDisable,
      columns,
    })
  }
  getBWListNo = async (value) => {
    let newBWList = []
    const list = await this.fetchData({
      method: 'GET',
      url: 'bw/getBWListNoByEnType',
      param: { enType: value },
    })
    if (list.code == '0' && list.body) {
      for (let key in list.body) {
        newBWList.push({ key, value: key, desc: `${list.body[key]}(${key})` })
      }
      return newBWList
    }
    return newBWList
  }
  queryScenesConfig = async () => {
    let param = {}
    Object.keys(this.selectParam).forEach((key) => {
      if (this.selectParam[key]) {
        param[key] = this.selectParam[key]
      }
    })
    this.ProTableRef.current && this.ProTableRef.current.destroyAll()
    const list = await this.fetchData({ url: 'bw/queryScenesConfig', param: param })
    if (list.code == '0' && list.body && list.body.lists) {
      list.body.lists.map((item, index) => {
        item.key = item.scenesNo
        //item.key=item.id+'_'+item.   //表格渲染时每行数据都要有个key
        //   if (item.dataUpdateName && item.dataUpdateName.replace(/\s/g,'').length > 0) {
        //     item.dataUpdateName = item.dataUpdateName.replace(/(）.*)|(（)/g, "")
        //   }
        //item.queryDimension=item.queryDimension.replace(/\s/g,'')
        // if (item.queryDimension) {
        //let queryDimensionList = item.queryDimension.split(",")
        // queryDimensionList = queryDimensionList.map(dimension=>{
        //     dimension = dimension.replace(/:/, "(")
        //     dimension += ")"
        //     return dimension
        // })
        //item.queryDimension = queryDimensionList.join("\n\r")
        //}
        if (item.enType == 'sd') {
          item['enTypeDesc']='神盾加密'
        } else if (item.enType == 'tc') {
          item['enTypeDesc']='TC加密'
        } else if (item.enType == 'plain') {
          item['enTypeDesc']='明文'
        } else {
          item['enTypeDesc']=''
        }
        let newQueryDimension = []
        for (let key in item.queryDimension) {
          newQueryDimension.push(`${item.queryDimension[key]}(${key})`)
        }
        item.newQueryDimension = newQueryDimension
      })
      return list.body.lists
    }
    return []
  }
  onAuditBatch = async (status) => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    if (selectedRowKeys.length < 1) {
      WarningView({
        title: '未选中任何项',
        content: (
          <>
            <div>请先选择场景编号</div>
          </>
        ),
      })
      return
    }
    ConfirmView({
      title: '状态更新',
      content: (
        <>
          <div>{`确认执行${status == '1' ? '批量启用' : '批量禁用'}?`}</div>
        </>
      ),
      onOk: () => this.onAudit(status),
    })
  }
  onAudit = async (status) => {
    Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    const { selectedRowKeys } = this.ProTableRef.current.state
    //    const currentScenesList listNos=this.state.scenesList.filter((item)=>{
    //        return item.key==selectedRowKeys
    //    })
    const param = { invokeScenes: '2', listNos: selectedRowKeys, status }
    const result = await this.fetchData({ url: 'bw/changeBWListStatus', param: param })
    Loading.hide()
    WarningView({
      title: '更新结果',
      content: (
        <>
          <div>{result.message}</div>
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.ProTableRef.current.destroy()
        }
      },
    })
    const scenesList = await this.queryScenesConfig()
    this.setState({
      scenesList,
    })
  }
  onSave = async () => {
    const { listNos, scenesDesc, scenesName, scenesNo, status,enType } = this.addParam
    const that = this
    const param = {
      listNos,
      scenesDesc,
      scenesName,
      scenesNo,
      status,
      enType
    }

    // verify
    let errTitle = []

    if (!param.listNos || param.listNos.length === 0) {
      errTitle.push(<div>名单库配置不能为空</div>)
    }
    if (!param.scenesName || param.scenesName.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>场景名称不能为空</div>)
    }
    if (!param.scenesNo || param.scenesNo.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>场景编号不能为空</div>)
    }
    if (!param.status || param.status.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>状态不能为空</div>)
    }
    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })

    const result = await this.fetchData({ url: 'bw/addScenesConfig', param: param })
    Loading.hide()
    const scenesList = await this.queryScenesConfig()
    this.setState({
      scenesList,
      searchType: '',
    })
    WarningView({
      title: '新增结果',
      content: (
        <>
          <div>{result.message}</div>
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.ProTableRef.current.destroy()
          that.MyModalRef.current.hide()
        }
      },
    })
  }
  onEdit = async () => {
    const { listNos, scenesDesc, scenesName, scenesNo, status, id,enType } = this.state.currentScenes
    const that = this
    const param = {
      listNos,
      scenesDesc,
      scenesName,
      scenesNo,
      status,
      id,
      enType
    }
    // verify
    let errTitle = []

    if (!param.listNos || param.listNos.length === 0) {
      errTitle.push(<div>名单库配置不能为空</div>)
    }
    if (!param.scenesName || param.scenesName.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>场景名称不能为空</div>)
    }
    if (!param.scenesNo || param.scenesNo.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>场景编号不能为空</div>)
    }
    if (!param.status || param.status.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>状态不能为空</div>)
    }
    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })

    const result = await this.fetchData({ url: 'bw/editScenesConfig', param: param })
    Loading.hide()
    const scenesList = await this.queryScenesConfig()
    this.setState({
      scenesList,
      searchType: '',
    })
    WarningView({
      title: '修改结果',
      content: (
        <>
          <div>{result.message}</div>
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.ProTableRef.current.destroy()
          that.MyModalRef.current.hide()
        }
      },
    })
  }
  onRowClick = async (record, event) => {
    let target = event.target
    if (target.className != 'editrow') {
      return
    }
    let newRowData = JSON.parse(JSON.stringify(record))
    newRowData.status = record.status == '启用' ? '1' : '0'
    const bwList = await this.getBWListNo(record.enType || '')
    this.setState({
      currentScenes: newRowData,
      modalViewType: 'edit',
      bwList
    })
    this.MyModalRef.current.show()
  }

  delScenes = async (scenesNo) => {
    const result = await this.fetchData({
      url: `bw/delScenesConfig/?scenesNo=${scenesNo}`,
      method: 'GET',
    })
    WarningView({
      title: '删除结果',
      content: (
        <div className="mt20">
          <div>{result.message}</div>
        </div>
      ),
    })
    const scenesList = await this.queryScenesConfig()
    this.setState({
      scenesList,
    })
  }
  onClose = () => {
    this.setState({
      bwList:[]
    })
    this.addParam={}
    this.MyModalRef.current.hide()
  }

  renderModalView = () => {
    const { bwList, modalViewType, currentScenes } = this.state
    if (modalViewType == 'add') {
      return (
        <ModalView
          title={'新增服务场景'}
          width={'40%'}
          ref={this.MyModalRef}
          okText={'保存'}
          cancelText={'取消'}
          onOk={this.onSave}
          onClose={this.onClose }
          onModalClose={this.onClose}
        >
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">场景编号：</div>
            <Input
              className="w86b"
              onChange={(e) => this.onDescChange(e.target.value, 'scenesNo')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">场景名称：</div>
            <Input
              className="w86b"
              onChange={(e) => this.onDescChange(e.target.value, 'scenesName')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">场景描述：</div>
            <Input
              className="h50"
              style={{ width: '84.5%' }}
              onChange={(e) => this.onDescChange(e.target.value, 'scenesDesc')}
            />
            <span className="ml5 cFF0000"> </span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">状态：</div>
            <SelectView
              style={{ width: '86%' }}
              option={scenesStatus}
              onChange={(val) => this.onDescChange(val, 'status')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>

          <div className="df mb20 aic">
            <div className="fwb w14b fs15">加密方式：</div>
            <SelectView
              style={{ width: '86%' }}
              option={enctyType}
              onChange={this.getBwListByChange}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
            <div className="df aic">
              <div className="fwb w14b fs15">名单库配置：</div>
              <SelectView
                mode="multiple"
                style={{ width: '86%' }}
                option={bwList}
                onChange={(val) => this.onDescChange(val, 'listNos')}
              />
              <span className="ml5 cFF0000">*</span>
            </div>
        </ModalView>
      )
    } else if (modalViewType == 'edit') {
      const { scenesNo, scenesName, scenesDesc, listNos, status,enType } = currentScenes
      return (
        <ModalView
          title={'编辑服务场景'}
          width={'40%'}
          ref={this.MyModalRef}
          okText={'保存'}
          cancelText={'取消'}
          onOk={() => this.onEdit()}
          onClose={this.onClose }
          onModalClose={this.onClose}
        >
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">场景编号：</div>
            <Input
              className="w86b"
              value={scenesNo}
              disabled
              onChange={(e) => this.onDescChange(e.target.value, 'scenesNo')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">场景名称：</div>
            <Input
              className="w86b"
              value={scenesName}
              onChange={(e) => this.onDescChange(e.target.value, 'scenesName')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">场景描述：</div>
            <Input
              className="h50"
              value={scenesDesc}
              style={{ width: '84.5%' }}
              onChange={(e) => this.onDescChange(e.target.value, 'scenesDesc')}
            />
            <span className="ml5 cFF0000"> </span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">状态：</div>
            <SelectView
              style={{ width: '86%' }}
              value={status}
              option={scenesStatus}
              onChange={(val) => this.onDescChange(val, 'status')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
          <div className="df mb20 aic">
            <div className="fwb w14b fs15">加密方式：</div>
            <SelectView
              value={enType}
              style={{ width: '86%' }}
              option={enctyType}
              onChange={this.getBwListByChange}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
          <div className="df aic">
            <div className="fwb w14b fs15">名单库配置：</div>
            <SelectView
              mode="multiple"
              value={listNos}
              style={{ width: '86%' }}
              option={bwList}
              onChange={(val) => this.onDescChange(val, 'listNos')}
            />
            <span className="ml5 cFF0000">*</span>
          </div>
        </ModalView>
      )
    }
  }
  onEnumChange = (value, type) => {
    this.selectParam[type] = value
  }
  onDescChange = (value, type) => {
    const { modalViewType, currentScenes } = this.state
    this.addParam[type] = value
    if (modalViewType == 'edit') {
      currentScenes[type] = value
      this.setState(currentScenes)
    }
  }
  getBwListByChange = async (value) => {
    const { modalViewType, currentScenes } = this.state
    this.addParam['enType'] = value
    const bwList = await this.getBWListNo(value)
    if (modalViewType == 'edit') {
      currentScenes['listNos'] = []  //切换加密方式后,已选中的listNos要清空
      currentScenes['enType']=value
      this.setState({
        bwList,
        currentScenes
      })
    } else if (modalViewType == 'add') {
      this.setState({
        bwList,
      })
    }
  }
  search = async () => {
    const scenesList = await this.queryScenesConfig()
    this.setState({
      scenesList,
      searchType: '',
    })
  }
  onAdd = async () => {
    this.setState({
      modalViewType: 'add',
    })
    this.MyModalRef.current.show()
  }

  render() {
    const {
      title,
      columns,
      searchType,
      scenesList,
      globalList,
      bwScenesConfigEdit,
      bwScenesConfigDisable,
    } = this.state
    return (
      <div>
        <span className="c697882 fs22 mb20">服务场景配置</span>
        <div className="p24 bgcfff search">
          <div className="df jcsb title">
            <div className="fs16 fwb"></div>
            {bwScenesConfigEdit && (
              <Button type="primary" className="ml20" onClick={this.onAdd.bind(this)}>
                新增
              </Button>
            )}
          </div>
          <div className="df mt20">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">名单库编号 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'listNo')} />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">场景名称 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'scenesName')} />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">场景编号</label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'scenesNo')} />
              </div>
            </div>
          </div>
          <div className="df mt20">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">状态</label>
              <div className="w80b pl10 pr10">
                <SelectView
                  option={scenesStatus}
                  onChange={(val) => this.onEnumChange(val, 'status')}
                />
              </div>
            </div>
          </div>
          <div className="mt30 tac borderTSearch">
            <Button
              type="primary"
              className="ml100"
              icon={<SearchOutlined />}
              onClick={this.search.bind(this)}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30">
            <div className="tar pt20 pr20">
              {bwScenesConfigDisable && (
                <>
                  <Button type="primary" className="mr10" onClick={() => this.onAuditBatch('1')}>
                    标记为启用
                  </Button>
                  <Button type="primary" danger onClick={() => this.onAuditBatch('0')}>
                    标记为禁用
                  </Button>
                </>
              )}
            </div>

          {
            // <ProTableView columns={columns.list} globleSearch={this.globalSearch}  dataSource={searchType=='global'?globalSearchRelease.body:releaseTar.body || []} onRowClick={(record,e)=>this.onRowClick(record,e)} selectedRowKeys={selectedRowKeys} onSelectChange={this.onSelectChange}  />
          }

          <ProTableView
            scroll={{
              x: 1500,
            }}
            columns={columns.list}
            ref={this.ProTableRef}
            dataSource={scenesList}
            onRowClick={this.onRowClick}
            rowSelection={true}
          />
        </div>
        {this.renderModalView()}
      </div>
    )
  }
}
