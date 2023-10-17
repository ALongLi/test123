import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/listLibrary/define/index'
// import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import {getBWNSEEnum } from '@/services/bwlist'
import { isCanOption } from '@/utils/member'

@MyHocPage
export default class Dimension extends MyBasePage {
  MyModalRef = React.createRef()
  state = {
    searchType: '',
    modelType: 'add',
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
    bwEnumObj: {},
  }
  constructor(props) {
    super(props)
  }
  getSourceList = (qconfigData) => {
    return qconfigData.sourceList
    // return JSON.parse(sourceStr)
  }
  /**
   *
   * @returns Dimension Map : Every BwList has many data fields and every data field has a public Dimension Map
   */
  getScenesFileds = async () => {
    let scenesResult = await this.fetchData({ url: 'bw/getScenesFiled', urlType: 'old' })
    let scenesFileds = scenesResult.body
    return scenesFileds
  }
  async getInitialState(ctx) {
    let bwListconfig = await this.getQConfig('bwList', ctx)
    const sourceList = this.getSourceList(bwListconfig)
    // const queryDimensionForm = queryDimensionColumns(ctx.req, this)
    const result = await this.fetchData({
      url: 'bw/getBWEnum',
      urlType: 'old',
      method: 'GET',
    })
    const bwEnumObj = await getBWNSEEnum(result)
    const scenesFileds = await this.getScenesFileds()
    console.log("新版bwEnumObj---",bwEnumObj)
    const title = '名单库定义|风控决策引擎'
    this.setState({
      bwListconfig,
      title,
      sourceList,
      // queryDimensionForm,
      bwEnumObj,
      scenesFileds,
      listNo: this.props.query?.listNo || '',
    })
  }
  async componentDidMount() {
    await this.getInitialState()
  }

  render() {
    let {
      bwListconfig,
      bwScenesConfigEdit,
      bwScenesConfigDisable,
      scenesFileds,
      sourceList,
      bwEnumObj,
    } = this.state

    bwScenesConfigEdit = isCanOption(this.props.userInfo.roles, bwListconfig?.bwScenesConfigEdit)
    // bwScenesConfigDisable = isCanOption(
    //   this.props.userInfo.roles,
    //   bwListconfig?.bwScenesConfigDisable
    // )
    Object.keys(scenesFileds).forEach((item) => {
      const scenesFiledsItem = scenesFileds[item]
      for (const key in scenesFiledsItem) {
        if (Object.hasOwnProperty.call(scenesFiledsItem, key)) {
          const element = scenesFiledsItem[key]
          scenesFiledsItem[key] = `${key}(${element})`
        }
      }
    })
    return (
      <div>
        {/* <span className="content_title">名单库定义</span> */}

        {bwListconfig && (
          <TableList
            {...this.props}
            {...this.state}
            bwEnumObj={bwEnumObj}
            bwScenesConfigEdit={bwScenesConfigEdit}
            sourceList={sourceList}></TableList>
        )}
      </div>
    )
  }
}
