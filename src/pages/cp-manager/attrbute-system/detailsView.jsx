/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React,{Component} from 'react'
import { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/cp-manager/AttrbuteSystem/DetailsView'
import { getDetail } from '@/services/cp-manager/attrbute-system'
@MyHocPage
class Index extends Component {
  static menuRule = ['nse_feature:view'] //菜单权限所用字段
  state={}
  async componentDidMount() {
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        configNo: ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
      ruleNo,
      ruleVersion
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details, ruleNo, ruleVersion } = this.state
    return (
      <div className="main-con">
        {details && (
          <DetailsView
            goto={goto}
            ruleNo={ruleNo}
            ruleVersion={ruleVersion}
            roles={roles}
            details={details}></DetailsView>
        )}
      </div>
    )
  }
}

export default Index
