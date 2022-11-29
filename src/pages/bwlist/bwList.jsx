import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'

import { Button, Input, message, Select,InputNumber  } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import {
  SelectBox,
  ModalView,
  ConfirmView,
  WarningView,
  ProTableView,
} from '@/components/antdView'
import {Required} from '@/components/index'

import {getBWEnum} from '@/services/bwlist'
import { bwListColumns } from '@/model/bwlist/bwTable'
import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import { existRepeatingElement } from '@/utils/common'
import { isCanOption } from '@/utils/member'
import {enctyType} from '@/config/bwconfig'
import './bwList.scss'
import './bwList.ctc.css'

const { Option } = Select

/**
 * @description List Library Definition Page
 * @author ziqian.wang
 * @since 2021/3/26
 */
class BwList extends MyBasePage {
  static menuRule = ['list_library:view']
  pageName = 'bw-list'

  MyModalRef = React.createRef()
  ProTableRef = React.createRef()
  // the params of sreach
  selectParam = { listNo: '', source: '', listName: '', dataCreatedName: '' }

  // the params of create and edit
  createListParam = {
    createListName: '',
    createListNo: '',
    createOriginListNo: '',
    createSource: '2',
    enType:'sd'
  }
  createQueryDimension = {}
  state = {
    modalViewType: 'add',
    bwList: { body: { list: [] } },
    sourceList: [],
    originNameList: [],
    queryDimension: [],
    //createQueryDimension: {},
    originNameSelect: '',
    scenesFileds: {},
    sourceFileds: {},
    bwScenesConfigDisable: false,
    bwScenesConfigEdit: false,
    bwListForm: [],
    bwEnumObj:{}
  }

  constructor(props) {
    super(props)
    //this.onDimensionSelect=this.onDimensionSelect.bind(this)
  }

  // init
  async getInitialState() {
    let bwListconfig = await this.getQConfig('bwList')
    //const sourceList = this.getSourceList(bwListconfig)
    const sourceList=bwListconfig.sourceList
    const queryDimensionForm = queryDimensionColumns({}, this)
    const bwEnumObj = await getBWEnum()
    return {
      bwListconfig,
      sourceList,
      queryDimensionForm,
      bwEnumObj
    }
  }

  componentDidMount = async () => {
    const { bwListconfig, sourceList, queryDimensionForm, bwEnumObj } = await this.getInitialState()
    let {bwScenesConfigEdit, bwScenesConfigDisable } = this.state
    const bwList = await this.getAllBwLists({},bwEnumObj)
    const scenesFileds = await this.getScenesFileds()
    //let bwScenesDefineRule = isCanOption(this.props.userInfo.roles, JSON.parse(bwListconfig.bwScenesDefineRule))
    bwScenesConfigEdit = isCanOption(this.props.userInfo.roles,bwListconfig.bwScenesConfigEdit)
    bwScenesConfigDisable = isCanOption(this.props.userInfo.roles,bwListconfig.bwScenesConfigDisable)
    const bwListForm = bwListColumns(bwScenesConfigEdit)
    this.setState({
      bwListconfig,
      sourceList,
      queryDimensionForm,
      bwEnumObj,
      bwList,
      scenesFileds,
      bwScenesConfigEdit,
      bwScenesConfigDisable,
      bwListForm,
    })
  }



  /**
   *
   * @returns Dimension Map : Every BwList has many data fields and every data field has a public Dimension Map
   */
  getScenesFileds = async () => {
    const param = {}
    let scenesResult = await this.fetchData({ url: 'bw/getScenesFiled', param })
    let scenesFileds = scenesResult.body
    return scenesFileds
  }

  /**
   *
   * @param {*} param criteria of posting a search request
   * @returns A BwList that meets the criteria
   */
  getAllBwLists = async (param = {},bwEnum) => {
    const bwEnumObj=bwEnum?bwEnum:this.state.bwEnumObj
    this.ProTableRef.current && this.ProTableRef.current.destroyAll()
    let bwList = await this.fetchData({ url: 'bw/queryBWListDefine', param: param })
    if (bwList.code == '0') {
      bwList.body.list.map((item, index) => {
        item.key = item.listNo //表格渲染时每行数据都要有个key
        item['source'] = item['source'].replace(/,null/g, '').replace(/null/g, '')
        item['bizLineDesc'] = bwEnumObj.body['0'][item.bizLine] || '' //业务线
        item['riskSceneDesc'] = bwEnumObj.body['1'][item.riskScene] //风险场景
        item['riskLabelDesc'] = bwEnumObj.body['2'][item.riskLabel] //风险标签
        if (item.enType == 'sd') {
          item['enTypeDesc']='神盾加密'
        } else if (item.enType == 'tc') {
          item['enTypeDesc']='TC加密'
        } else if (item.enType == 'plain') {
          item['enTypeDesc']='明文'
        } else {
          item['enTypeDesc']=''
        }
      })
    }
    return bwList
  }

  onAdd = async () => {
    this.setState({
      modalViewType: 'add',
    })
    this.MyModalRef.current.show()
  }

  /**
   * Each time exiting the Create and Edit page, you need to refresh the cache and update the bwList
   */
  refresh = async () => {
    const param = {}
    Object.keys(this.selectParam).forEach((key) => {
      if (!!this.selectParam[key]) {
        param[key] = this.selectParam[key]
      }
    })
    this.createListParam = {
      createListName: '',
      createListNo: '',
      createOriginListNo: '',
      createSource: '',
    }
    this.MyModalRef.current.hide()
    const bwList = await this.getAllBwLists(param)
    this.createQueryDimension = {}
    this.setState({
      bwList,
      originNameSelect: '',
      originNameList: [],
      queryDimension: [],
    })
  }
  onRowClick = async (record, event) => {
    let target = event.target
    if (target.className != 'lookrow') {
      return
    }

    this.convertQueryDimensionToList(record.dimensionNew)
    const filedToDimens = await this.getFiledBySource(record)
    this.createListParam = record
    this.setState({
      currentBwList: record,
      modalViewType: target.name,
      filedToDimens,
    })
    this.MyModalRef.current.show()
  }
  getFiledBySource = async (record) => {
    let { dimensionNew } = record
    let originCodeList = []
    let newfiled = []
    let posturl = `bw/getSourceFiled?source=${record.sourceId}`
    if (record.originName) posturl += `&id=${record.originName}`
    const result = await this.fetchData({ url: posturl })
    if (result.code == '0' && result.body) {
      dimensionNew.forEach((item) => {
        originCodeList.push(item.originCode)
      })
      for (let key in result.body) {
        if (originCodeList.includes(key)) {
          //映射列表里已有此属性
        } else {
          //无此属性
          const flag = result.body[key]['flag'] || ''
          newfiled.push({
            key,
            value: `${key}@@${flag}`,
            desc: `${key}(${result.body[key]['desc']})`,
          })
        }
      }
    }
    return newfiled
  }
  convertQueryDimensionToList = (queryDimension) => {
    const { scenesFileds } = this.state
    queryDimension.forEach((item, index) => {
      const { flag, originCode, originDesc } = item
      // const obj={
      //     key:`queryDimension_${index}`,
      //     flag,
      //     dataField:originCode,
      //     dataFieldDesc:`(${originCode})${originDesc}`,
      //     dataFidleName:originDesc,
      //     dimensionList:flag?this.formartObjToList(scenesFileds[flag]):this.formartObjToList(scenesFileds['default']),
      //     newCode
      // }
      item.key = `queryDimension_${index}`
      ;(item.dataFieldDesc = `${originCode}(${originDesc})`),
        (item.dimensionList = flag
          ? this.formartObjToList(scenesFileds[flag])
          : this.formartObjToList(scenesFileds['default']))
    })
    //return queryDimension
  }

  /**
   *
   * @param {*} rowKeys the keys of the rows you want to enable or disable
   * @param {*} status 1: enable, 0: disable
   */
  batchOperation = (status) => {
    const { selectedRowKeys } = this.ProTableRef.current.state
    if (selectedRowKeys.length < 1) {
      WarningView({
        title: '请先选择要启用的名单库编号',
        content: (
          <div className="mt20">
            <div>选择名单库编号后才能启用</div>
          </div>
        ),
      })
      return
    }

    let action = status == 1 ? '启用' : '禁用'
    ConfirmView({
      title: action,
      content: (
        <>
          <div>确认要{action}吗?</div>
        </>
      ),
      onOk: () => {
        this.enOrDisableAll(selectedRowKeys, status)
      },
    })
  }

  enOrDisableAll = async (rowKeys, status) => {
    let action = status == 1 ? '启用' : '禁用'
    let param = { invokeScenes: 1, status: status }
    param['listNos'] = rowKeys
    let result = await this.fetchData({ url: 'bw/changeBWListStatus', param: param })
    if (result.code == '0' && result.body) {
      message.success('成功' + result.body.successItem + '条 忽略' + result.body.ignoreItem + '条')
      this.ProTableRef.current.destroy()
    } else {
      message.error(result.message)
    }

    // refresh the bwList table
    const bwList = await this.getAllBwLists()
    this.setState({
      bwList,
    })
  }

  /**
   * add or delete a dimension of createQueryDimension
   *
   * @param {*} val the selected dimension
   * @param {*} record the information of the selected dimension
   */
  onDimensionSelect = (val, option, record) => {
    if (val) {
      const { dataFidleName, dataField, dataFieldDesc, flag, key } = record
      this.createQueryDimension[record.dataField] = {
        dataFieldDesc,
        value: val,
        valueDesc: option.children,
        flag: record.flag,
        dataFidleName,
      }
    } else {
      delete this.createQueryDimension[record.dataField]
    }
  }
  updateCurrentNewCode = async (val, option, index) => {
    let { currentBwList } = this.state
    currentBwList.dimensionNew[index]['newCode'] = val
    this.setState({
      currentBwList,
    })
  }
  updateCurrentOriginCode = async (val, option, index) => {
    let { currentBwList, scenesFileds } = this.state
    //val格式为:类型_flag，示例:customerid@@L0001N001--keyType
    if (val && val.split('@@').length == 2) {
      const tempVal = val.split('@@')
      const flag = tempVal[1]
      // currentBwList.dimensionNew[index].dimensionList=flag?this.formartObjToList(scenesFileds[flag]):this.formartObjToList(scenesFileds['default'])
      // currentBwList.dimensionNew[index]={originCode:tempVal[0],originDesc:option.children,flag,type:'add'}
      currentBwList.dimensionNew[index] = {
        originCode: tempVal[0],
        originDesc: option.children,
        flag,
        type: 'add',
        selectCode: val,
        dimensionList: flag
          ? this.formartObjToList(scenesFileds[flag])
          : this.formartObjToList(scenesFileds['default']),
      }
    } else {
      // currentBwList.queryDimensionList[index].dimensionList=[]
      currentBwList.dimensionNew.splice(index, 1)
    }
    this.setState({
      currentBwList,
    })
  }

  /**
   * the createListParam would be updated if the data of the bwList would be created has been changed
   *
   * @param {*} value
   * @param {*} type input, select
   */
  onCreateListPramChange = async (value, type) => {
    let createParamsState = {}
    this.createListParam[type] = value

    // if the source has been changed, the origin bwList should also be updated and createOriginListNo should be set to 'unselected'
    if (type == 'createSource') {
      if (!value) {
        this.setState({
          originNameSelect: '',
          originNameList: [],
          queryDimension: [],
        })
        return
      }
      let originNameList = await this.getOriginNameList(value)
      let queryDimension = await this.getQueryDimension(value)
      // let originNameList = originNameResult.originNameList
      // let showAll = originNameResult.showAll

      this.createListParam.createOriginListNo = ''
      //createParamsState.originNameSelect = ''
      // createParamsState.originNameList=originNameList
      // createParamsState.queryDimension = queryDimension
      createParamsState = {
        originNameSelect: '',
        originNameList,
        ...queryDimension,
      }
      this.createQueryDimension = {}
      this.setState(createParamsState)
      // createParamsState.showAll = showAll
      // createParamsState.originNameList = originNameList
    }

    if (type == 'createOriginListNo') {
      //createParamsState.originNameSelect = value
      let queryDimension = await this.getQueryDimension(value)
      //createParamsState.queryDimension = queryDimension
      createParamsState = {
        originNameSelect: value,
        ...queryDimension,
      }
      this.createQueryDimension = {}
      this.setState(createParamsState)
    }

    // if the source or origin bwList has been changed, the diemension map should also be updated and then refresh the cache
    // if (type == 'createSource' || type == 'createOriginListNo') {
    //     let queryDimension = await this.getQueryDimension(value)

    //     createParamsState.queryDimension = queryDimension
    // }
  }

  /**
   *
   * @returns data fileds and dimension maps
   */
  getQueryDimension = async () => {
    const { scenesFileds } = this.state
    // Deep Copy: every datafiled has a same data of dimension map, so they could use same one
    //const copyScenesFileds = JSON.parse(JSON.stringify(scenesFileds))
    const { createSource, createOriginListNo } = this.createListParam
    let sourceFiledURL = 'bw/getSourceFiled/?source=' + createSource

    let queryDimension = []
    //6:count黑名单,8:offline业务名单库，12：MAXX变量库
    if (['6','8','12'].includes(createSource)) {
      if (!createOriginListNo || createOriginListNo.replace(/\s/g, '').length === 0) {
        return { queryDimension, sourceFileds: {} }
      } else {
        sourceFiledURL += '&id=' + createOriginListNo
      }
    }

    let sourceResult = await this.fetchData({ url: sourceFiledURL, param: {} })
    let sourceFileds = sourceResult.body
    if (sourceFileds) {
      Object.keys(sourceFileds).forEach((sourceFiledKey) => {
        const flag = sourceFileds[sourceFiledKey].flag || ''
        const item = {
          key: sourceFiledKey,
          flag,
          dataField: sourceFiledKey,
          dataFieldDesc: `${sourceFiledKey}(${sourceFileds[sourceFiledKey].desc})`,
          dataFidleName: sourceFileds[sourceFiledKey].desc,
          dimensionList: flag
            ? this.formartObjToList(scenesFileds[flag])
            : this.formartObjToList(scenesFileds['default']),
        }
        // let item = {'dataField': sourceFileds[sourceFiledKey].desc + "( " + sourceFiledKey + " )"}
        // item['dataFieldMap'] = {[sourceFiledKey]: sourceFileds[sourceFiledKey]}
        // item['dimensionMap'] = copyScenesFileds
        // item['source'] = createSource
        // item['createQueryDimension'] = createQueryDimension
        // item['key'] = sourceFiledKey
        queryDimension.push(item)
      })
    }

    // this.setState({
    //     sourceFileds
    // })

    return {
      sourceFileds,
      queryDimension,
    }
  }
  formartObjToList = (obj = []) => {
    let list = []
    for (let key in obj) {
      list.push({ key, value: key, desc: `${key}(${obj[key]})`, cnName: obj[key] })
    }
    return list
  }
  getOriginNameList = async (sourceNo) => {
    let originNameList = []

    //if (sourceNo != '5') {
    const param = {}
    let result = await this.fetchData({ url: 'bw/getOriginNameList/?source=' + sourceNo, param })
    if (result.code === '0') {
      Object.keys(result.body).forEach((key) => {
        originNameList.push({
          desc: (sourceNo == 6 || sourceNo == 8 || sourceNo == 12) ? `${key}(${result.body[key]})` : result.body[key],
          value: key,
          key,
        })
      })
    }
    //}
    // showAll : true - display the origin list , false - do not display
    //let showAll = originNameList.length > 1 ? true : false
    return originNameList
    // return {
    //     originNameList,
    //     showAll
    // }
  }

  onCreate = () => {
    const { createQueryDimension } = this
    const { createListName, createListNo, createOriginListNo, createSource,enType } = this.createListParam
    let errTitle = [],
      test = []
    let isTwoDimension = false //是否二维数组标识，带了flag标识即二维数组

    if (!createListName || createListName.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>名单库名称不能为空</div>)
    }
    if (!createListNo || createListNo.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>名单库编号不能为空</div>)
    }
    if (!createSource || createSource.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>来源不能为空</div>)
    }
    if (createSource == '6' || createSource == '8') {
      if (!createOriginListNo || createOriginListNo.replace(/\s/g, '').length === 0) {
        errTitle.push(<div>原始名单库不能为空</div>)
      }
    }
    if (!enType) {
        errTitle.push(<div>加密方式不能为空</div>)
    }
    if (!createQueryDimension || Object.keys(createQueryDimension).length === 0) {
      errTitle.push(<div>请至少选择一个查询维度</div>)
    }
    if (parseInt(createSource) >0 && parseInt(createSource) <4) {
      if (!createQueryDimension['mobile'] && !createQueryDimension['identityCode']) {
        errTitle.push(<div>身份证号、手机号二者不可同时为空</div>)
      }
    }
    for (let key in createQueryDimension) {
      if (createQueryDimension[key]['flag']) {
        isTwoDimension = true
      }
      test.push(createQueryDimension[key].value)
    }
    if (existRepeatingElement(test)) {
      //二维数组维度可重复, 一维不可重复
      if (!isTwoDimension) {
        errTitle.push(<div>查询维度不可重复</div>)
      }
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
    const { sourceFileds, scenesFileds } = this.state
    const { createQueryDimension } = this
    const { createListName, createListNo, createOriginListNo, createSource,accuracy,bizLine,enType,riskLabel,riskScene} = this.createListParam

    // param
    //let createDimensionDesc = this.getDimensionDesc(createQueryDimension, sourceFileds, scenesFileds)
    // let addModel = {listName: createListName, listNo: createListNo, source: createSource, queryDimension: createQueryDimension, dimensionDesc: createDimensionDesc}
    // if (createOriginListNo && createOriginListNo != 'unselected' && createOriginListNo.replace(/\s/g,'').length > 0) {
    //     addModel['originListNo'] = createOriginListNo
    // }
    let queryDimension = [],
      dimensionDesc = {}
    let expression = ''
    for (let key in createQueryDimension) {
      const itemObj = createQueryDimension[key]
      // queryDimension[key]=itemObj.flag?`fix:${itemObj.value}`:itemObj.value
      // dimensionDesc[itemObj['dataFieldDesc']]=itemObj.valueDesc
      queryDimension.push({
        flag: itemObj.flag,
        newCode: itemObj.value,
        newDesc: itemObj.flag
          ? scenesFileds[itemObj.flag][itemObj.value]
          : scenesFileds['default'][itemObj.value],
        originCode: key,
        originDesc: itemObj.dataFidleName,
      })
      if (!!itemObj.flag) {
        expression = itemObj.value
      }
    }
    let addModel = {
      listName: createListName,
      listNo: createListNo,
      source: createSource,
      accuracy,
      bizLine,
      enType,
      riskLabel,
      riskScene,  
      queryDimension,
    }
    if (createOriginListNo) {
      addModel['originListNo'] = createOriginListNo
    }
    addModel['expression'] = expression

    // add
    const result = await this.fetchData({ url: 'bw/addBWList', param: addModel,loading:true })
    WarningView({
      title: '创建名单库',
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

  onEdit = (e) => {
    const { listName,enType } = this.createListParam
    const { currentBwList } = this.state
    let dimensionNew = [],
      test = [],
      originCodeTest = [],
      mobAndIdenEmpty = true,
      isTwoDimension = false
    let errTitle = []
    if (!listName || listName.replace(/\s/g, '').length === 0) {
      errTitle.push(<div>名单库名称不能为空</div>)
    }
    if (!enType) {
      errTitle.push(<div>加密方式不能为空</div>)
  }

    currentBwList.dimensionNew.forEach((item) => {
      if (!!item.newCode) {
        dimensionNew.push(item)
        test.push(item.newCode)
        originCodeTest.push(item.originCode)
      }
      if (item.newCode == 'mobile' || item.newCode == 'identityCode') {
        mobAndIdenEmpty = false
      }
      if (!!item.flag) {
        isTwoDimension = true
      }
    })
    if (dimensionNew.length == 0) {
      errTitle.push(<div>请至少选择一个查询维度</div>)
    }
    if (
      parseInt(currentBwList.createSource) > 0 &&
      parseInt(currentBwList.createSource) < 4 &&
      mobAndIdenEmpty == true
    ) {
      errTitle.push(<div>身份证号、手机号二者不可同时为空</div>)
    }
    if (existRepeatingElement(test)) {
      //二维数组维度可重复, 一维不可重复
      if (!isTwoDimension) {
        errTitle.push(<div>查询维度不可重复</div>)
      }
    }
    if (existRepeatingElement(originCodeTest)) {
      //二维数组维度可重复, 一维不可重复
      errTitle.push(<div>数据字段不可重复</div>)
    }
    if (isTwoDimension && dimensionNew.length != currentBwList.dimensionNew.length) {
      //二维关系时(带flag)，维度关系不可删除
      errTitle.push(<div>二维映射，所有维度不可为空</div>)
    }

    if (errTitle.length > 0) {
      WarningView({
        title: '警告:缺少必填项',
        content: <div className="mt20">{errTitle}</div>,
      })
      return
    }
    this.editBwList()
  }

  editBwList = async () => {
    const {
      currentBwList: { id, listNo, source, originName = '', dimensionNew },
    } = this.state
    const { listName,accuracy,bizLine,enType,riskLabel,riskScene } = this.createListParam
    let queryDimension = []
    let expression = ''
    dimensionNew.forEach((item) => {
      if (!!item.flag) {
        expression = item.newCode
      }
      if (!!item.newCode) {
        const { originCode, originDesc, flag, newDesc, newCode } = item
        queryDimension.push({
          originCode,
          originDesc,
          flag,
          newDesc,
          newCode,
        })
      }
    })
    const param = {
      id,
      listNo,
      source,
      originName,
      listName,
      queryDimension,
      expression,
      accuracy,
      bizLine,
      enType,
      riskLabel,
      riskScene,  
    }
    const result = await this.fetchData({ url: 'bw/editBWList', param,loading:true })
    WarningView({
      title: '编辑名单库',
      content: <div>{result.message}</div>,
      afterClose: () => {
        if (result.code == '0') {
          this.refresh()
        }
      },
    })
  }

  // update the data of searching
  onEnumChange = (value, type) => {
    this.selectParam[type] = value
  }

  // local search
  search = async () => {
    const param = {}
    Object.keys(this.selectParam).forEach((key) => {
      if (!!this.selectParam[key]) {
        param[key] = this.selectParam[key]
      }
    })
    const bwList = await this.getAllBwLists(param)
    this.setState({
      bwList,
    })
  }
  // render the modal of create, edit, check
  renderModalView = () => {
    const {
      bwListconfig,
      modalViewType,
      sourceList,
      bwListForm,
      bwList,
      originNameList,
      queryDimensionForm,
      queryDimension,
      currentBwList,
      originNameSelect,
      filedToDimens,
      bwEnumObj
    } = this.state
    let childElem
    if (modalViewType == 'add') {
      childElem = (
        <ModalView
          title={'创建名单库'}
          width={'50%'}
          ref={this.MyModalRef}
          onOk={() => this.onCreate()}
          onClose={() => this.refresh()}
          onModalClose={() => this.refresh()}>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15"><Required/>名单库编号：</div>
            <Input
              className="w88b"
              onChange={(e) => this.onCreateListPramChange(e.target.value, 'createListNo')}
            />
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15"><Required/>来源：</div>
            <div className="w35b">
              <SelectBox
                options={sourceList || []}
                onChange={(val) => this.onCreateListPramChange(val, 'createSource')}
              />
            </div>
            {originNameList.length > 0 && (
              <>
                <div className="fwb w12b fs15" style={{ marginLeft: '6%' }}>
                <Required/>原始名单库：
                </div>
                <div className="w35b">
                  <SelectBox
                    value={originNameSelect}
                    options={originNameList || []}
                    onChange={(val) => this.onCreateListPramChange(val, 'createOriginListNo')}
                  />
                </div>
              </>
            )}
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15"><Required/>名单库名称：</div>
            <Input
              className="w88b"
              onChange={(e) => this.onCreateListPramChange(e.target.value, 'createListName')}
            />
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">业务线：</div>
            <div   className='w35b'>
            <SelectBox
                    options={bwEnumObj.businsee}
                    onChange={(val) => this.onCreateListPramChange(val, 'bizLine')}
              />
              </div>
            <div className="fwb w12b fs15" style={{marginLeft:'6%'}}>准确率(%)：</div>
            <InputNumber 
              className='w35b'
              min={1}
              max={100}
              onChange={(val) => this.onCreateListPramChange(val, 'accuracy')}
            />
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">风险场景：</div>
            <div   className='w35b'>
            <SelectBox
                    options={bwEnumObj.riskScene}
                    onChange={(val) => this.onCreateListPramChange(val, 'riskScene')}
              />
              </div>
            <div className="fwb w12b fs15" style={{marginLeft:'6%'}}>风险标签：</div>
            <div   className='w35b'>
            <SelectBox
                    options={bwEnumObj.riskLabel}
                    onChange={(val) => this.onCreateListPramChange(val, 'riskLabel')}
              />
              </div>
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15"><Required/>加密方式：</div>
            <div   className='w35b'>
              <SelectBox
                disabled
                options={enctyType}
                defaultValue={'sd'}
                    onChange={(val) => this.onCreateListPramChange(val, 'enType')}
              />
              </div>
          </div>
          {
            queryDimension && queryDimension.length > 0 && this.renderForDimension(queryDimension)
            // <ProTableView columns={queryDimensionForm.list} isShowHeaderTitle={false} toolBarRender={false}  dataSource={queryDimension} pagination={{ pageSize:4}} />
          }
        </ModalView>
      )
    } else if (['edit', 'check'].includes(modalViewType)) {
      childElem = (
        <ModalView
          title={'编辑名单库'}
          width={'50%'}
          isButtonShow={modalViewType == 'check' ? false : true}
          ref={this.MyModalRef}
          onOk={this.onEdit}
          onClose={() => this.refresh()}
          onModalClose={() => this.refresh()}>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">名单库编号：</div>
            <Input className="w88b" defaultValue={currentBwList.listNo} disabled />
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">来源：</div>
            <div className="w35b">
              <SelectBox options={[]} defaultValue={currentBwList.source} disabled />
            </div>
            {currentBwList.originName && (
              <div className="fwb w12b fs15" style={{ marginLeft: '6%' }}>
                原始名单库：
              </div>
            )}
            {currentBwList.originName && (
              <div className="w35b">
                <SelectBox
                  options={[]}
                  key={currentBwList.originName}
                  defaultValue={currentBwList.originName}
                  disabled
                />
              </div>
            )}
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">名单库名称：</div>
            <Input
              className="w88b"
              defaultValue={currentBwList.listName}
              onChange={(e) => this.onCreateListPramChange(e.target.value, 'listName')}
              disabled={modalViewType == 'edit' ? false : true}
            />
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">业务线：</div>
            <div   className='w35b'>
            <SelectBox
                options={bwEnumObj.businsee}
                defaultValue={currentBwList.bizLine}
                    onChange={(val) => this.onCreateListPramChange(val, 'bizLine')}
              />
              </div>
            <div className="fwb w12b fs15" style={{marginLeft:'6%'}}>准确率(%)：</div>
            <InputNumber 
              className='w35b'
              min={1}
              max={100}
              defaultValue={currentBwList.accuracy}
              onChange={(val) => this.onCreateListPramChange(val, 'accuracy')}
            />
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15">风险场景：</div>
            <div   className='w35b'>
              <SelectBox
                      defaultValue={currentBwList.riskScene}
                    options={bwEnumObj.riskScene}
                    onChange={(val) => this.onCreateListPramChange(val, 'riskScene')}
              />
              </div>
            <div className="fwb w12b fs15" style={{marginLeft:'6%'}}>风险标签：</div>
            <div   className='w35b'>
              <SelectBox
                       defaultValue={currentBwList.riskLabel}
                    options={bwEnumObj.riskLabel}
                    onChange={(val) => this.onCreateListPramChange(val, 'riskLabel')}
              />
              </div>
          </div>
          <div className="df mb10 aic">
            <div className="fwb w12b fs15"><Required/>加密方式：</div>
            <div   className='w35b'>
              <SelectBox
                  defaultValue={currentBwList.enType}
                options={enctyType}
                disabled
                    onChange={(val) => this.onCreateListPramChange(val, 'enType')}
              />
              </div>
          </div>
          {
            currentBwList.dimensionNew &&
              currentBwList.dimensionNew.length > 0 &&
              this.renderCurrentBwList(currentBwList.dimensionNew)
            // <ProTableView columns={queryDimensionForm.editAndCheckList} isShowHeaderTitle={false} toolBarRender={false}  dataSource={currentBwList.queryDimensionList} pagination={{ pageSize:4}} />
          }
          {filedToDimens && filedToDimens.length > 0 && (
            <Button type="primary" className="mt20 mr10" onClick={() => this.addDimensionList()}>
              新增映射
            </Button>
          )}
        </ModalView>
      )
    }
    return childElem
  }
  addDimensionList = () => {
    let { currentBwList, filedToDimens } = this.state
    currentBwList.dimensionNew.push({
      key: 'queryDimension_' + currentBwList.dimensionNew.length,
      type: 'add',
      dimensionList: [],
    })

    this.setState({
      currentBwList,
    })
  }
  renderForDimension = (dimensionNew) => {
    return (
      <>
        <table cellPadding="10" border="1" className="mt10 w100b bwlistTable">
          <colgroup>
            <col style={{ width: '300px' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>数据字段</th>
              <th>查询维度</th>
            </tr>
          </thead>
        </table>
        <div className="mah300 table-body ofa">
          <table cellPadding="10" border="1" className="w100b bwlistTable">
            <colgroup>
              <col style={{ width: '300px' }} />
              <col />
            </colgroup>
            <tbody>
              {dimensionNew.map((item, index) => {
                return (
                  <tr key={`dimension_${item.key}`}>
                    <td>
                      {item.dataFieldDesc}
                      {item.flag && (
                        <span className="dib  pl10 pr10 pt3 pb3 br20 bgc002062 cFFFFFF tac ml10">
                          固定值
                        </span>
                      )}
                    </td>
                    <td>
                      <SelectBox
                        options={item.dimensionList || []}
                        onChange={(val, option) => this.onDimensionSelect(val, option, item)}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </>
    )
  }
  renderCurrentBwList = (dimensionNew) => {
    const { filedToDimens } = this.state
    const { type } = dimensionNew
    return (
      <>
        <table cellPadding="10" border="1" className="mt10 w100b bwlistTable">
          <colgroup>
            <col style={{ width: '300px' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>数据字段</th>
              <th>查询维度</th>
            </tr>
          </thead>
        </table>
        <div className="mah300 table-body">
          <table cellPadding="10" border="1" className="w100b bwlistTable">
            <colgroup>
              <col style={{ width: '300px' }} />
              <col />
            </colgroup>
            <tbody>
              {dimensionNew.map((item, index) => {
                return (
                  <tr key={`bwlist_${index}`}>
                    <td>
                      {item.type == 'add' ? (
                        <SelectBox
                          options={filedToDimens || []}
                          value={item.selectCode || ''}
                          onChange={(val, option) =>
                            this.updateCurrentOriginCode(val, option, index)
                          }
                        />
                      ) : (
                        <>
                          {item.originCode}({item.originDesc})
                          {item.flag && (
                            <span className="dib  pl10 pr10 pt3 pb3 br20 bgc002062 cFFFFFF tac ml10">
                              固定值
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td>
                      <SelectBox
                        options={item.dimensionList || []}
                        value={item.newCode}
                        onChange={(val, option) => this.updateCurrentNewCode(val, option, index)}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  render() {
    const {
      qconfigData,
      title,
      globalSearchRelease = {},
      bwListForm,
      bwList,
      sourceList,
      globalSearchList,
      currentBwList,
      bwScenesConfigEdit,
      bwScenesConfigDisable,
    } = this.state
    return (
      <div>
        <span className="c697882 fs22 mb20">名单库定义</span>
        <div className="p24 bgcfff search">
          <div className="df jcsb title">
            <div className="fs16 fwb">查询条件</div>
            {bwScenesConfigEdit && (
              <Button type="primary" onClick={this.onAdd}>
                新建
              </Button>
            )}
          </div>
          <div className="df mt30">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">名单库编号</label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'listNo')} />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">来源 </label>
              <div className="w80b pl10 pr10">
                <SelectBox
                  options={sourceList || []}
                  onChange={(val) => this.onEnumChange(val, 'source')}
                />
              </div>
            </div>
            <div className="df aic searchItem w30b">
              <label className="w20b tar">名单库名称 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'listName')} />
              </div>
            </div>
          </div>
          <div className="df mt20">
            <div className="df aic searchItem w30b">
              <label className="w20b tar">创建人 </label>
              <div className="w80b pl10 pr10">
                <Input onChange={(e) => this.onEnumChange(e.target.value, 'dataCreatedName')} />
              </div>
            </div>
          </div>
          <div className="mt30 tac borderTSearch">
            <Button type="primary" icon={<SearchOutlined />} onClick={this.search.bind(this)}>
              搜索
            </Button>
          </div>
        </div>

        <div className="content bgcfff mt30 mytable">
          <div className="tar pt20 pr20">
            {bwScenesConfigDisable && (
              <>
                <Button type="primary" className="mr10" onClick={() => this.batchOperation(1)}>
                  标记为启用
                </Button>
                <Button type="primary" danger onClick={() => this.batchOperation(0)}>
                  标记为禁用
                </Button>
              </>
            )}
          </div>
          {bwList.body && bwList.body.list && (
            <ProTableView
              scroll={{
                x: 1500,
              }}
              columns={bwListForm.list}
              ref={this.ProTableRef}
              dataSource={bwList.body.list}
              onRowClick={this.onRowClick}
              rowSelection={true}
            />
          )}
        </div>
        {this.renderModalView()}
      </div>
    )
  }
}

export default MyHocPage(BwList)
