import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/MyBasePage'

import { NfesContext } from '@ctrip/nfes'
import TableList from '@/views/listLibrary/define/index'
// import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import { getBWEnum } from '@/services/bwlist'
import { isCanOption } from '@/util/member'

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
    let sourceStr = qconfigData.sourceList
    return JSON.parse(sourceStr)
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
  async getInitialState(ctx) {
    let qconfigData = await this.getQConfig('home', ctx)
    let bwListconfig = await this.getQConfig('bwList', ctx)
    const sourceList = this.getSourceList(bwListconfig)
    // const queryDimensionForm = queryDimensionColumns(ctx.req, this)
    const bwEnumObj = await getBWEnum()
    const scenesFileds = await this.getScenesFileds()

    const title = '名单库定义|风控决策引擎'
    return {
      qconfigData,
      bwListconfig,
      title,
      sourceList,
      // queryDimensionForm,
      bwEnumObj,
      scenesFileds,
      listNo: ctx.query?.listNo || '',
    }
  }
  // componentDidMount = async () => {}

  render() {
    let { bwListconfig, bwScenesConfigEdit, bwScenesConfigDisable, scenesFileds,sourceList ,bwEnumObj} = this.state

    bwScenesConfigEdit = isCanOption(
      this.props.userInfo.roles,
      JSON.parse(bwListconfig.bwScenesConfigEdit)
    )
    bwScenesConfigDisable = isCanOption(
      this.props.userInfo.roles,
      JSON.parse(bwListconfig.bwScenesConfigDisable)
    )
    Object.keys(scenesFileds).forEach((item) => {
      const scenesFiledsItem = scenesFileds[item];
      for (const key in scenesFiledsItem) {
        if (Object.hasOwnProperty.call(scenesFiledsItem, key)) {
          const element = scenesFiledsItem[key];
          scenesFiledsItem[key] =`${key}(${element})`
        }
      }
    });
    return (
      <div>
        {/* <span className="content_title">名单库定义</span> */}
        <NfesContext.Consumer>
          {({ goto }) => (
            <TableList    {...this.state} goto={goto} bwEnumObj={bwEnumObj} bwScenesConfigEdit={bwScenesConfigEdit} sourceList={sourceList}></TableList>
          )}
        </NfesContext.Consumer>
      </div>
    )
  }
}
