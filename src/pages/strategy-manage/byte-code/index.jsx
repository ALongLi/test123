/*
 * @Author: binbinyu
 * @Date: 2023-11-22
 * @LastEditTime: 2023-11-22
 * @LastEditors: binbinyu
 * @Description: Action推送管理
 */
import React from 'react'
import BasePage,{ MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/ByteCode/TableList'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_fast_rule:view'] //菜单权限所用字段 要修改
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '字节码管理|风控决策引擎'
  
    this.setState({
      title
    })
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
    } = this.props
    return (
      <div className="main-con">
        <TableList goto={this.props.goto} roles={roles}  />
      </div>
    )
  }
}

export default Index
