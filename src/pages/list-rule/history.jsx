/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React,{Component} from 'react'
import { MyHocPage } from '@/components/BasePage'
// import { BasePage } from '@ctrip/nfes-mvc/lib'
// import { NfesContext } from '@ctrip/nfes'
// import { connect } from 'react-redux'
import TableList from '@/views/list-rule/history'
@MyHocPage
class Index extends Component {
  static title = '名单库规则发布历史|风控决策引擎'
  static menuRule = ['nse_flow_selector:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">

        <TableList goto={this.props.goto} roles={roles} />
      </div>
    )
  }
}
export default Index
