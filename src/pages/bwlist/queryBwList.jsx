import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import { isCanOption } from '@/utils/member'

import { Button, Input, message, Select } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import {
  SelectView,
  TableView,
  ModalView,
  ConfirmView,
  WarningView,
  ProTableView,
} from '@/components/antdView'
export { getConfigInfosec } from '@/config/website'
import { queryBwListColumns } from '@/model/bwlist/queryBwTable'

import './queryBwList.scss'

const { Option } = Select
const { TextArea } = Input

/**
 * @description Query Library Lists Page
 * @author ziqian.wang
 * @since 2021/3/29
 */
class QueryBwList extends MyBasePage {
  static menuRule = ['bwlist_detail:view']
  pageName = 'queryBwList-list'

  MyModalRef = React.createRef()

  oldPageUrl = 'http://configs.infosec.fat78.qa.nt.ctripcorp.com/bwlist/'

  // the params of local sreach: name, type, value, role, source, status
  localSearchParams = {}

  // the params of scene sreach: listNo, type, value
  sceneSearchParams = {}

  // the params of create and edit
  createListParam = {}
  dimensionParam = {}
  state = {
    modalViewType: 'add',
    queryType: '0', // local search or scene search
    pageNo: 1,
    pageSize: 1000,
    queryBwList: [],
    inputListNo: [],
    bylistAuth: [],
    globalSearchContent: '',
    alreadyConfigScenesNo: [],
    scenesFileds: {},
    bwScenesQueryRule: false,
    queryBwListForm: [],
  }

  constructor(props) {
    super(props)
  }

  componentDidMount = async () => {
    const bwListconfig = await this.getQConfig('bwList')
    const { queryType } = this.state
    let queryBwList = await this.getQueryBWList(true, queryType)
    let inputListNo = await this.getInputListNo()
    let bylistAuth = await this.getBWListNoByAuth()
    let alreadyConfigScenesNo = await this.getAlreadyConfigScenesNo()
    const scenesFileds = await this.getScenesFileds()
    let bwScenesQueryRule = isCanOption(this.props.userInfo.roles, bwListconfig.bwScenesQueryRule)
    const queryBwListForm = queryBwListColumns(bwScenesQueryRule)
    const localField = await this.getLocalField()
    this.setState({
      bwListconfig,
      queryBwList,
      inputListNo,
      bylistAuth,
      alreadyConfigScenesNo,
      scenesFileds,
      bwScenesQueryRule,
      queryBwListForm,
      localField,
    })
  }

  getAlreadyConfigScenesNo = async (param = {}) => {
    let scenesNoList = []
    let alreadyConfigScenesNo = await this.fetchData({
      url: 'bw/getAlreadyConfigScenesNo',
      param: param,
    })
    if (alreadyConfigScenesNo.code == '0' && alreadyConfigScenesNo.body) {
      for (let key in alreadyConfigScenesNo.body) {
        scenesNoList.push({
          value: key,
          desc: `${key}(${alreadyConfigScenesNo.body[key]})`,
          key: key,
        })
      }
    }
    return scenesNoList
  }

  getQueryBWList = async (all, queryType) => {
    const { env } = this.props
    if (queryType == '1' && Object.keys(this.sceneSearchParams).length == 0) {
      return []
    }

    const { pageNo, pageSize } = this.state
    let bWListQueryDto = {
      pageNo: pageNo,
      pageSize: pageSize,
      queryType: queryType,
      cfQueryDto: all ? {} : this.localSearchParams,
      scQueryDto: this.sceneSearchParams,
    }

    let bwListResult = await this.fetchData({ url: 'bw/getBWList', param: bWListQueryDto })
    if (bwListResult.code == '0' && bwListResult.body && bwListResult.body.lists) {
      bwListResult.body.lists.map((item) => {
        item['key'] = item['id']
        item['oldQueryPage'] = `/bwlist/log?id=${item['id']}`
      })
      return bwListResult.body.lists
    }

    return []
  }
  getLocalField = async () => {
    const result = await this.fetchData({ url: 'bw/getLocalField' })
    let localFieldArr = []
    if (result.code == '0' && result.body) {
      for (let key in result.body) {
        localFieldArr.push({
          key,
          name: key,
          desc: result.body[key],
        })
      }
    }
    return localFieldArr
  }
  getInputListNo = async () => {
    const { bizRoles } = this.props.userInfo
    let data = []
    const param = {}
    const inputListNoResult = await this.fetchData({ url: 'bw/getInputListNo', param: param })
    if (inputListNoResult.code == '0' && inputListNoResult.body) {
      for (let key in inputListNoResult.body) {
        //if(bizRoles && bizRoles.listNoU && bizRoles.listNoU.includes(inputListNoResult.body[key])){
        //此处根据权限筛选
        data.push({
          key,
          code: key,
          desc: `${key}(${inputListNoResult.body[key]})`,
        })
        //}
      }
    }
    return data
  }

  getBWListNoByAuth = async () => {
    let bwlist = []
    const bwlistByAuth = await this.fetchData({ url: 'bw/getBWListNoByAuth' })
    if (bwlistByAuth.code == '0' && bwlistByAuth.body) {
      for (let key in bwlistByAuth.body) {
        bwlist.push({
          key,
          value: key,
          desc: `${key}(${bwlistByAuth.body[key]})`,
        })
      }
    }
    return bwlist
  }

  onAdd = async () => {
    this.setState({
      modalViewType: 'add',
      dimensionList: [],
    })
    this.MyModalRef.current.show()
  }

  /**
   * Each time exiting the Create page, you need to refresh the cache and update the bwList
   */
  refresh = async () => {
    //this.search()
    this.createListParam = {}
    this.dimensionParam = {}
    this.MyModalRef.current.hide()
  }

  onRowClick = async (record, event) => {
    const { id } = record
    let target = event.target
    if (target.className === 'delete') {
      ConfirmView({
        title: '禁用',
        content: (
          <>
            <div>确认禁用当前记录?</div>
          </>
        ),
        onOk: () => {
          this.delBwList(id)
        },
      })
    }
  }

  /**
   *
   * @returns Dimension Map : Every BwList has many data fields and every data field has a public Dimension Map
   */
  getScenesFileds = async () => {
    const param = {}
    let scenesResult = await this.fetchData({ url: 'bw/getScenesFiled', param })
    //let scenesFileds = scenesResult.body
    let scenesFileds = []
    if (scenesResult.code == '0' && scenesResult.body) {
      for (let key in scenesResult.body.default) {
        scenesFileds.push({
          key,
          name: key,
          desc: `${key}(${scenesResult.body.default[key]})`,
        })
      }
    }
    return scenesFileds
  }

  delBwList = async (id) => {
    const param = {}
    let result = await this.fetchData({ url: 'bw/bwDelete?id=' + id, param: param })
    if (result.code == '0') {
      message.success('名单库已删除')
    } else {
      message.error('名单库删除失败')
    }
    this.search()
    this.refresh()
  }
  getInputDimension = async (listNo) => {
    const result = await this.fetchData({ url: `bw/getInputDimension?listNo=${listNo}` })
    return result
  }

  onQueryTypeChange = async (queryTypeValue) => {
    if (queryTypeValue === '0') {
    }
    this.localSearchParams = {}
    this.sceneSearchParams = {}
    let queryBwList = await this.getQueryBWList(true, queryTypeValue)

    this.setState({
      queryType: queryTypeValue,
      queryBwList,
    })
  }

  /**
   * the createListParam would be updated if the data of the bwList would be created has been changed
   *
   * @param {*} value
   * @param {*} type input, select
   */
  onCreateListPramChange = async (value, type) => {
    this.createListParam[type] = value
    if (type == 'listNo') {
      const result = await this.getInputDimension(value)
      if (result.code == '0' && result.body) {
        result.body.forEach((item) => {
          item.key = item.code
        })
        this.setState({
          dimensionList: result.body,
        })
      }
    }
  }
  onDimensionChange = (value, type) => {
    this.dimensionParam[type] = value
  }

  onLocalSearchChange = (value, type) => {
    this.localSearchParams[type] = value
    if (value === '-1' || !value || value.replace(/\s/g, '').length === 0) {
      delete this.localSearchParams[type]
    }
  }

  onSceneSearchChange = (value, type) => {
    this.sceneSearchParams[type] = value
    if (value === '-1' || !value || value.replace(/\s/g, '').length === 0) {
      delete this.localSearchParams[type]
    }
  }

  // local search
  search = async () => {
    const { queryType } = this.state
    let errTitle = []

    if (queryType == '1') {
      if (
        !this.sceneSearchParams.scenesNo ||
        this.sceneSearchParams.scenesNo.replace(/\s/g, '').length === 0
      ) {
        errTitle.push(<div>场景编号不能为空</div>)
      }
      if (
        !this.sceneSearchParams.type ||
        this.sceneSearchParams.type.replace(/\s/g, '').length === 0
      ) {
        errTitle.push(<div>类型不能为空</div>)
      }
      if (
        !this.sceneSearchParams.value ||
        this.sceneSearchParams.value.replace(/\s/g, '').length === 0
      ) {
        errTitle.push(<div>值不能为空</div>)
      }
    }
    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }

    let queryBwList = await this.getQueryBWList(false, queryType)
    this.setState({
      queryBwList,
    })
  }

  onCreate = async () => {
    let errTitle = []
    if (!this.createListParam.validity || this.createListParam.validity < 1) {
      errTitle.push(<div>有效期必须大于0</div>)
    }

    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    this.saveBwList()
  }

  saveBwList = async () => {
    let addModel = this.createListParam
    addModel.dimension = this.dimensionParam
    const result = await this.fetchData({ url: 'bw/inputBWList', param: addModel, loading: true })
    WarningView({
      title: '人工录入',
      content: (
        <>
          <div dangerouslySetInnerHTML={{ __html: result.message }} />
        </>
      ),
      afterClose: () => {
        if (result.code == '0') {
          this.search()
          //this.MyModalRef.current.hide()
          this.refresh()
        }
      },
    })
  }
  renderDimension = () => {
    const { dimensionList = [] } = this.state
    return dimensionList.map((item) => {
      return (
        <div className="mr20 w31% flex items-center mb10">
          <div className="font-bold font-size-15 whitespace-pre">{item.desc}：</div>
          <Input
            className="wspre"
            onChange={(e) => this.onDimensionChange(e.target.value, item.code)}
          />
        </div>
      )
    })
  }
  // render the modal of create, edit, check
  renderModalView = () => {
    const { modalViewType, inputListNo, dimensionList = [] } = this.state
    let childElem
    switch (modalViewType) {
      case 'add':
        childElem = (
          <ModalView
            title={'人工录入'}
            width={'50%'}
            ref={this.MyModalRef}
            onOk={() => this.onCreate()}
            onClose={() => this.refresh()}
            onModalClose={() => this.refresh()}>
            <div className="flex mb15 items-center">
              <div className="font-bold w10% font-size-15">名单库编号：</div>
              <div className="w50%">
                <SelectView
                  option={inputListNo}
                  onChange={(val) => this.onCreateListPramChange(val, 'listNo')}
                />
              </div>
            </div>
            {dimensionList.length > 0 && (
              <div className="flex mb15 items-center flex-wrap p10 dimensionList pt20">
                {this.renderDimension()}
              </div>
            )}
            <div className="flex mb15 items-center">
              <div className="font-bold w10% font-size-15">版本号：</div>
              <Input className="w50%" defaultValue="0" disabled />
            </div>
            <div className="flex mb15 items-center">
              <div className="font-bold w10% font-size-15">有效期：</div>
              <Input
                className="w50%"
                onChange={(e) => this.onCreateListPramChange(parseInt(e.target.value), 'validity')}
              />
              天
            </div>
            <div className="flex mb15 items-center">
              <div className="font-bold w10% font-size-15">录入类型：</div>
              {/* <Select showSearch placeholder="请选择" className='w50%' onChange={(val) => this.onCreateListPramChange(val, "flag")}>
                                <Option key="black_type_create" value={1}>黑</Option>
                                <Option key="white_type_create" value={2}>白</Option>
                            </Select> */}
              <SelectView
                option={[
                  { value: '1', desc: '黑', key: 'black_type_create' },
                  { value: '2', desc: '白', key: 'white_type_create' },
                ]}
                onChange={(val) => this.onCreateListPramChange(val, 'flag')}
              />
            </div>
            <div className="flex items-center">
              <div className="font-bold w10% font-size-15">录入描述：</div>
              <TextArea
                rows={4}
                className="w90%"
                onChange={(e) => this.onCreateListPramChange(e.target.value, 'listHitDetail')}
              />
            </div>
          </ModalView>
        )
        break
    }

    return childElem
  }

  render() {
    const {
      bwScenesQueryRule,
      queryType,
      queryBwListForm,
      queryBwList,
      bylistAuth,
      alreadyConfigScenesNo,
      scenesFileds,
      localField,
    } = this.state
    return (
      <div>
        <span className="c-#697882 font-size-22 mb20">名单查询</span>
        <div className="p-24 bg-#fff search">
          <div className="flex justify-between title">
            <div className="font-size-16 font-bold">查询条件</div>
            {queryType === '0' && bwScenesQueryRule && (
              <Button type="primary" onClick={this.onAdd}>
                人工录入
              </Button>
            )}
          </div>
          <div className="flex mt20">
            <div className="flex items-center searchItem w30%">
              <label className="w20% text-right">查询类型</label>
              <div className="w80% pl10 pr10">
                {/* <Select showSearch defaultValue="本地查询" style={{ width: 120 }} onChange={(value)=>this.onQueryTypeChange(value)}>
                                    <Option value="0" key="local_queryType">本地查询</Option>
                                    <Option value="1" key="scene_queryType">场景查询</Option>
                                </Select> */}
                <SelectView
                  option={[
                    { value: '0', desc: '本地查询', key: 'local_queryType' },
                    { value: '1', desc: '场景查询', key: 'scene_queryType' },
                  ]}
                  value={queryType}
                  onChange={(val) => this.onQueryTypeChange(val)}
                />
              </div>
            </div>
          </div>
          {queryType === '0' && (
            <>
              <div className="flex mt30">
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">名单库编号 </label>
                  <div className="w80% pl10 pr10">
                    {/* <Select defaultValue="全部" style={{ width: '100%' }} onChange={(value)=>{this.onLocalSearchChange(value,'role')}}
                                    filterOption={(input, option) => option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0}>
                                        <Option value="-1" key="all_role_local">全部</Option>
                                        {
                                            allRoles.map(role => {
                                                return <Option value={role} key={role}>{role}</Option>
                                            })
                                        }
                                    </Select> */}

                    <SelectView
                      option={bylistAuth}
                      onChange={(val) => this.onLocalSearchChange(val, 'listNo')}
                    />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">类型 </label>
                  <div className="w80% pl10 pr10">
                    {/* <Select defaultValue="全部" style={{ width: '100%' }} onChange={(value)=>this.onLocalSearchChange(value,'type')}>
                                            <Option value="-1" key="all_type_local">全部</Option>
                                            <Option value="1" key="identityCard_type_local">身份证(identity_code)</Option>
                                            <Option value="2" key="mobile_type_local">手机号(mobile)</Option>
                                        </Select> */}
                    <SelectView
                      option={localField}
                      onChange={(val) => this.onLocalSearchChange(val, 'type')}
                    />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">值 </label>
                  <div className="w80% pl10 pr10">
                    <Input
                      placeholder="如果加解密失败，按原值查询"
                      onChange={(e) => this.onLocalSearchChange(e.target.value, 'value')}
                    />
                  </div>
                </div>
              </div>
              <div className="flex mt30">
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">来源 </label>
                  <div className="w80% pl10 pr10">
                    {/* <Select defaultValue="全部" style={{ width: '100%' }} onChange={(value)=>{this.onLocalSearchChange(value,'source')}}>
                                        <Option value="-1" key="all_role_local">全部</Option>
                                        <Option value="1" key="realTime_source_local">实时</Option>
                                        <Option value="2" key="offlinereng_source_local">离线</Option>
                                        <Option value="3" key="manual_source_local">人工</Option>
                                    </Select> */}
                    <SelectView
                      option={[
                        { value: '1', desc: '实时', key: 'realTime_source_local' },
                        { value: '2', desc: '离线', key: 'offlinereng_source_local' },
                        { value: '3', desc: '人工', key: 'manual_source_local' },
                      ]}
                      onChange={(val) => this.onLocalSearchChange(val, 'source')}
                    />
                  </div>
                </div>
                <div className="flex items-center searchItem w30%">
                  <label className="w20% text-right">状态 </label>
                  <div className="w80% pl10 pr10">
                    {/* <Select defaultValue="全部" style={{ width: '100%' }} onChange={(value)=>{this.onLocalSearchChange(value,'status')}}>
                                        <Option value="-1" key="all_status_local">全部</Option>
                                        <Option value="0" key="valid_status_local">有效</Option>
                                        <Option value="1" key="invalid_status_local">无效</Option>
                                    </Select> */}
                    <SelectView
                      option={[
                        { value: '0', desc: '有效', key: 'valid_status_local' },
                        { value: '1', desc: '无效', key: 'invalid_status_local' },
                      ]}
                      onChange={(val) => this.onLocalSearchChange(val, 'status')}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
          {queryType === '1' && (
            <div className="flex mt30">
              <div className="flex items-center searchItem w30%">
                <label className="w20% text-right">场景编号 </label>
                <div className="w80% pl10 pr10">
                  {/* <Select showSearch style={{ width: '100%' }} onChange={(value)=>{this.onSceneSearchChange(value,'scenesNo')}}
                                    filterOption={(input, option) => option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0}>
                                        {
                                            alreadyConfigScenesNo.map(item=>{
                                                return <Option value={item.name} key={item.name}>{item.desc}</Option>
                                            })
                                        }
                                    </Select> */}

                  <SelectView
                    option={alreadyConfigScenesNo}
                    onChange={(val) => this.onSceneSearchChange(val, 'scenesNo')}
                  />
                </div>
              </div>
              <div className="flex items-center searchItem w30%">
                <label className="w20% text-right">类型 </label>
                <div className="w80% pl10 pr10">
                  {/* <Select showSearch style={{ width: '100%' }} placeholder="请选择" onChange={(value)=>this.onSceneSearchChange(value,'type')}
                                        filterOption={(input, option) => option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0}>
                                            {
                                                Object.keys(scenesFileds.default).map(key=>{
                                                    return <Option value={key} key={key}>{`${scenesFileds.default[key]}(${key})`}</Option>
                                                })
                                            }
                                            <Option value="-1" key="all_type_local">请选择</Option>
                                        </Select> */}
                  <SelectView
                    option={scenesFileds}
                    onChange={(val) => this.onSceneSearchChange(val, 'type')}
                  />
                </div>
              </div>
              <div className="flex items-center searchItem w30%">
                <label className="w20% text-right">值 </label>
                <div className="w80% pl10 pr10">
                  <Input onChange={(e) => this.onSceneSearchChange(e.target.value, 'value')} />
                </div>
              </div>
            </div>
          )}
          <div className="mt30 text-center borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search.bind(this)}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bg-#fff mt30 mytable">
          <ProTableView
            scroll={{
              x: 1500,
            }}
            columns={
              queryType === '0' ? queryBwListForm.localSearchList : queryBwListForm.sceneSearchList
            }
            dataSource={queryBwList}
            onRowClick={this.onRowClick}
          />
        </div>
        {this.renderModalView()}
      </div>
    )
  }
}
export default MyHocPage(QueryBwList)
