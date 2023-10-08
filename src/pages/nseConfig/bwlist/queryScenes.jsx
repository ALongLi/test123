import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/MyBasePage'

import { NfesContext } from '@ctrip/nfes'
import TableList from '@/views/listLibrary/queryScenes'
// import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import { getBWEnum } from '@/services/bwlist'
import { isCanOption } from '@/util/member'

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
    // const queryDimensionForm = queryDimensionColumns(ctx.req, this)
    const bwEnumObj = await getBWEnum()
    const scenesFileds = await this.getScenesFileds()

    const title = '名单库查询|风控决策引擎'
    return {
      qconfigData,
      bwListconfig,
      title,
      // queryDimensionForm,
      bwEnumObj,
      scenesFileds,
      listNo: ctx.query?.listNo || '',
      bwScenesQueryRule: false,
    }
  }
  // componentDidMount = async () => {}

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
      JSON.parse(bwListconfig.bwScenesConfigEdit)
    )
    bwScenesConfigDisable = isCanOption(
      this.props.userInfo.roles,
      JSON.parse(bwListconfig.bwScenesConfigDisable)
    )
     bwScenesQueryRule = isCanOption(
      this.props.userInfo.roles,
      JSON.parse(bwListconfig.bwScenesQueryRule)
    )
    return (
      <div>
        {/* <span className="content_title">名单库定义</span> */}
        <NfesContext.Consumer>
          {({ goto }) => (
            <TableList
              goto={goto}
              bwEnumObj={bwEnumObj}
              bwScenesConfigEdit={bwScenesConfigEdit}
              bwScenesQueryRule={bwScenesQueryRule}
             ></TableList>
          )}
        </NfesContext.Consumer>
      </div>
    )
  }
}
