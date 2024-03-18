/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-6
 * @LastEditors: zhenwangYang
 * @Description: 特征
 */
import React,{Component} from 'react'
import { MyHocPage } from '@/components/BasePage'


// import { connect } from 'react-redux'
import TableList from '@/views/flow/selector'
@MyHocPage
class Index extends Component {
  static title = '选择器|风控决策引擎'
  static menuRule = ['nse_flow_selector:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  // async getInitialState() {
  //   const title = '选择器|风控决策引擎'
  //   return {
  //     title,
  //   }
  // }
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
      userInfo: { roles },
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">决策流</h3> */}
        {/* <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles}></TableList>}
        </NfesContext.Consumer> */}

        <TableList goto={this.props.goto} roles={roles} 
        eventPointRead={eventPointRead} 
        eventPointWrite={eventPointWrite}/>
      </div>
    )
  }
}
// function mapStateToProps(state) {
//   const { userInfo } = state
//   return { userInfo }
// }
// export default connect(mapStateToProps)(Index)
export default Index
