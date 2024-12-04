import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import DetailForm from '@/views/listLibrary/rule/detail'
import DetailsView from '@/views/listLibrary/rule/detailsView'
import { getViewDetail, getViewDetailByVersion } from '@/services/bwlist/rule'
import { message } from 'antd'
@MyHocPage
export default class Dimension extends MyBasePage {
  state = {
    allEnumObj: {},
    type: '',
    ruleNo: '',
    ruleVersion: '',
  }


  constructor(props) {
    super(props)
  }

  async componentDidMount() {
    // 所有枚举
    const result = await this.fetchData({
      url: 'rsk-bwlist/list-rule/common',
      method: 'GET',
    })
    const title = '名单库规则配置|风控决策引擎'
    // 详情信息
    const { type = '', ruleNo, id } = this.props.query || {}

    this.setState({
      title,
      allEnumObj: result?.body,
      type,
      ruleNo,
      id
    })
  }

  render() {
    let { allEnumObj, type, ruleNo, id } = this.state

    return (
      <div>
        {type == 'view' ? <>
          <DetailsView
            {...this.props}
            type={type}
            ruleNo={ruleNo}
            id={id}
            allEnumObj={allEnumObj}
          />
        </> : <DetailForm
          {...this.props}
          type={type}
          ruleNo={ruleNo}
          id={id}
          allEnumObj={allEnumObj}
        />}
      </div>
    )
  }
}