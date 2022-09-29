/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React from 'react'
import BasePage, { withNavigation } from '@/components/BasePage'

import TableList from '@/views/data-view'
class Index extends BasePage {
  static menuRule = ['nse_data_view:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState() {
    const title = '数据视图|风控决策引擎'
    return {
      title,
    }
  }
  componentDidMount() {
    console.log(this.props)
  }
  render() {
    return (
      <div className="main-con">
        {/* <h3 className="main-title">数据视图</h3> */}

        {<TableList {...this.props}></TableList>}
      </div>
    )
  }
}

export default withNavigation(Index)
