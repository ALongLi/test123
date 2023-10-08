import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import TableList from '@/views/listLibrary/queryBwList'
// import { queryDimensionColumns } from '@/model/bwlist/queryDimensionTable'
import { getBWEnum } from '@/services/bwlist'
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
    // const bwEnumObj = await getBWEnum()
    const bwEnumObj = {
      "body": {
          "0": {
              "0": "hotel",
              "1": "flght",
              "2": "market"
          },
          "1": {
              "0": "反欺诈",
              "1": "反养蜂",
              "2": "恶意下单"
          },
          "2": {
              "0": "业务录黑-C",
              "1": "业务录黑一级关联",
              "2": "业务录白"
          }
      },
      "businsee": [
          {
              "key": "business_0",
              "value": 0,
              "desc": "hotel",
              "label": "hotel"
          },
          {
              "key": "business_1",
              "value": 1,
              "desc": "flght",
              "label": "flght"
          },
          {
              "key": "business_2",
              "value": 2,
              "desc": "market",
              "label": "market"
          }
      ],
      "bizLine": [
          {
              "key": "business_0",
              "value": 0,
              "desc": "hotel",
              "label": "hotel"
          },
          {
              "key": "business_1",
              "value": 1,
              "desc": "flght",
              "label": "flght"
          },
          {
              "key": "business_2",
              "value": 2,
              "desc": "market",
              "label": "market"
          }
      ],
      "riskScene": [
          {
              "key": "riskscene_0",
              "value": 0,
              "desc": "反欺诈",
              "label": "反欺诈"
          },
          {
              "key": "riskscene_1",
              "value": 1,
              "desc": "反养蜂",
              "label": "反养蜂"
          },
          {
              "key": "riskscene_2",
              "value": 2,
              "desc": "恶意下单",
              "label": "恶意下单"
          }
      ],
      "riskLabel": [
          {
              "key": "risklabel_0",
              "value": 0,
              "desc": "业务录黑-C",
              "label": "业务录黑-C"
          },
          {
              "key": "risklabel_1",
              "value": 1,
              "desc": "业务录黑一级关联",
              "label": "业务录黑一级关联"
          },
          {
              "key": "risklabel_2",
              "value": 2,
              "desc": "业务录白",
              "label": "业务录白"
          }
      ]
    }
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
