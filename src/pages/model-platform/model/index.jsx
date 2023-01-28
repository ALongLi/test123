/*
 * @Author: ziqian.wang
 * @Date: 2022-12-22
 * @LastEditTime: 2022-12-22
 * @LastEditors: ziqian.wang
 * @Description: 模型
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import TableList from '@/views/model-platform/model/TableList'
import { getFeatureTreeData } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_model:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '特征|风控决策引擎'
    console.log('ctx------', ctx)
    return {
      title,
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征</h3> */}
        <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} roles={roles}></TableList>}
        </NfesContext.Consumer>
      </div>
    )
  }
}
export default Index
