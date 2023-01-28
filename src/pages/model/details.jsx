/*
 * @Author: ziqian.wang
 * @Date: 2022-12-06
 * @Description: 模型详情
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import Datail from '@/views/model-platform/model/Details'
import { getDetail } from '@/services/model-platform'
import { getModelInputValueTreeData } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_model:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '模型编辑|风控决策引擎'
    const { type = '', ruleNo = '', ruleVersion = '' } = ctx.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        modelName: ruleNo,
        ruleVersion: ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
        details.file = [{"name": details?.fileName, status: 'done', "fileId": details?.fileId}]
        details?.inputs.map(input => input.valueSelect = [input?.valueType, input?.value])
      }
    }

    return {
      title,
      type,
      details,
    }
  }
  async componentDidMount() {
    const { dispatch, modelList} = this.props
    if (JSON.stringify(modelList?.modelInputValueMap) === '{}') {
      await dispatch(getModelInputValueTreeData())
    }
  }
  render() {
    const {
      userInfo: { roles },
    } = this.props
    const { type, details } = this.state
    return (
      <div className="main-con">
        <NfesContext.Consumer>
          {({ goto }) => (
            <Datail goto={goto} roles={roles} type={type} details={details}></Datail>
          )}
        </NfesContext.Consumer>
      </div>
    )
  }
}
function mapStateToProps(state) {
  const {
    modelList
  } = state
  return { modelList }
}
export default connect(mapStateToProps)(Index)
