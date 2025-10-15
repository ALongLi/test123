/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage, { withNavigation } from '@/components/BasePage'

// import { connect } from 'react-redux'
import TableList from '@/views/data-view/Detail/index'
import { getDetail } from '@/services/data-view'
class Index extends BasePage {
  static menuRule = ['nse_data_view:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details = { supportOutputMapping: true }
    if (ruleNo) {
      let res = await getDetail({
        dvName: ruleNo,
        version: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    console.log(this.props)
    this.setState({ ...this.state, details, type })
    // console.log(this.props)
  }
  render() {
    const { type, details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">{`视图编辑`}</h3> */}

        {details && (
          <TableList
            {...this.props}
            type={type}
            details={{
              configMark: 'Normal',
              ...details,
            }}></TableList>
        )}
      </div>
    )
  }
}

export default withNavigation(Index)
