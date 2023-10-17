import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/listLibrary/queryBwList'
// import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import {getBWNSEEnum } from '@/services/bwlist'
import { isCanOption } from '@/utils/member'

@MyHocPage
export default class Dimension extends BasePage {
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

    const title = '名单库查询|风控决策引擎'
    this.setState({
      bwListconfig,
      sourceList,
      bwEnumObj,
      scenesFileds,
      listNo: this.props.query?.listNo || '',
      bwScenesQueryRule: false,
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
      listNo,
      sourceList,
      bwEnumObj,
      scenesFileds,
      bwScenesQueryRule,
    } = this.state

    bwScenesConfigEdit = isCanOption(
      this.props.userInfo.roles,
      bwListconfig?.bwScenesConfigEdit || ''
    )
    bwScenesConfigDisable = isCanOption(
      this.props.userInfo.roles,
      bwListconfig?.bwScenesConfigDisable || ''
    )
    bwScenesQueryRule = isCanOption(
      this.props.userInfo.roles,
      bwListconfig?.bwScenesQueryRule || ''
    )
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
        {/* <span className="content_title">名单查询</span> */}
        {bwListconfig && (
          <TableList
            {...this.props}
            bwEnumObj={bwEnumObj}
            scenesFileds={scenesFileds}
            bwScenesConfigEdit={bwScenesConfigEdit}
            bwScenesQueryRule={bwScenesQueryRule}
            sourceList={sourceList}></TableList>
        )}
      </div>
    )
  }
}
