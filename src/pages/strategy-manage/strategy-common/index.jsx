/*
 * @Author: zhenwangYang
 * @Date: 2022-2-8
 * @LastEditTime: 2022-2-8
 * @LastEditors: zhenwangYang
 * @Description: 快速规则
 */

import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import TableList from '@/views/StrategyManage/StrategyCommon/TableList'
import { getRuleCategory } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  //static menuRule = ['nse_fast_rule:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '规则查询|风控决策引擎'
    return {
      title,
    }
  }

  async componentDidMount() {
    const { dispatch, ruleCategoryList } = this.props
    if (ruleCategoryList?.treeData?.length === 0) {
      await dispatch(getRuleCategory())
    }
  }
  render() {
    const {
      userInfo: { roles },
      eventPoint,
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">快速规则</h3> */}
        <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles} eventPoint={eventPoint}></TableList>}
        </NfesContext.Consumer>
      </div>
    )
  }
}
function mapStateToProps(state) {
  const { ruleCategoryList } = state.common
  return { ruleCategoryList }
}
export default connect(mapStateToProps)(Index)
