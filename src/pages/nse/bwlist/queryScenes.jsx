import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/listLibrary/queryScenes'
// import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import {getBWNSEEnum } from '@/services/bwlist'
import { isCanOption } from '@/utils/member'

@MyHocPage
export default class Dimension extends MyBasePage {
  MyModalRef = React.createRef()
  static menuRule = ['list_library:view']
  pageName = 'query-Scene'
  pageId = '1111'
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
    const result = await this.fetchData({
      url: 'bw/getBWEnum',
      urlType: 'old',
      method: 'GET',
    })
    const bwEnumObj = await getBWNSEEnum(result)
    const scenesFileds = await this.getScenesFileds()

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
      bwEnumObj,
      bwScenesQueryRule,
    } = this.state

    bwScenesConfigEdit = isCanOption(
      this.props.userInfo.roles,
      bwListconfig?.bwScenesConfigEdit || ''
    )
    // bwScenesConfigDisable = isCanOption(
    //   this.props.userInfo.roles,
    //   bwListconfig?.bwScenesConfigDisable || ''
    // )
    bwScenesQueryRule = isCanOption(
      this.props.userInfo.roles,
      bwListconfig?.bwScenesQueryRule || ''
    )
    return (
      <div>
        {/* <span className="content_title">名单库定义</span> */}

        <TableList
          {...this.props}
          bwEnumObj={bwEnumObj}
          bwScenesConfigEdit={bwScenesConfigEdit}
          bwScenesQueryRule={bwScenesQueryRule}></TableList>
      </div>
    )
  }
}
