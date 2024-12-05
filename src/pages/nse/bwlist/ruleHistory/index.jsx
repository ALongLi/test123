import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/listLibrary/history'


@MyHocPage
export default class Dimension extends MyBasePage {
  // static menuRule = ['list_library:view']
  pageName = 'rule-history'
  state = {
    allEnumObj: {},
  }
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {

    const result = await this.fetchData({
      url: 'rsk-bwlist/list-rule/common',
      method: 'GET',
    })
    const title = '规则发布历史|风控决策引擎'
    this.setState({
      title,
      allEnumObj: result?.body,
    })
  }

  async componentDidMount() {
    await this.getInitialState()
  }


  render() {
    let {allEnumObj} =this.state
    
    return <TableList {...this.props}  allEnumObj={allEnumObj}/>
    
  }
}