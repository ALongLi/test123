import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/listLibrary/rule'


@MyHocPage
export default class Dimension extends MyBasePage {
  // static menuRule = ['list_library:view']
  pageName = 'rule-config'
  pageId = '1111'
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
    console.log("所有枚举---", result)
    const title = '名单库规则配置|风控决策引擎'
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
    return (
      <div>

        <TableList
          {...this.props}
          allEnumObj={allEnumObj}
        ></TableList>

      </div>
    )
  }
}