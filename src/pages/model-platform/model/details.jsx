/*
 * @Author: ziqian.wang
 * @Date: 2022-12-06
 * @Description: 模型详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import Datail from '@/views/model-platform/model/Details'
import { getDetail } from '@/services/model-platform'
import { getModelInputValueTreeData } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_model:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  async componentDidMount() {
    const { type = '', ruleNo = '', ruleVersion = '' } = this.props.query || {}
    let details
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
    this.setState({ ...this.state, details, type })
    const { dispatch, modelList } = this.props
    if (!modelList?.modelInputValueMap || JSON.stringify(modelList?.modelInputValueMap) === '{}') {
      await dispatch(getModelInputValueTreeData())
    }
  }

  render() {
    const { type, details } = this.state
    return (
      <div className="main-con">
        <Datail {...this.props} details={details} />
      </div>
    )
  }
}
function mapStateToProps(state) {
  const {
    modelList
  } = state.common
  return { modelList }
}
export default connect(mapStateToProps)(Index)
