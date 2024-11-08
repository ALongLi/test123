/*
 * @Author: ziqian.wang
 * @Date: 2022-12-22
 * @LastEditTime: 2022-12-22
 * @LastEditors: ziqian.wang
 * @Description: 模型编辑
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/model-platform/model/DetailsView'
import { getDetail } from '@/services/model-platform'
import { getModelInputValueTreeData } from '@/store/stateSlice/commonSlice'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_model:view'] //菜单权限所用字段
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
        details.file = [{ "name": details?.fileName, status: 'done', "fileId": details?.fileId }]
        if (details?.uniformFileId) {
          details.uniformFile = [{ name: details?.uniformFileName, status: 'done', fileId: details?.uniformFileId }]
        }
        details?.inputs.map(input => input.valueSelect = [input?.valueType, input?.value])
      }
    }
    this.setState({ ...this.state, details, ruleVersion })
    const { dispatch, modelList } = this.props
    if (!modelList?.modelInputValueMap || modelList?.modelInputValueMap?.length === 0) {
      await dispatch(getModelInputValueTreeData())
    }
  }
  render() {
    const { details } = this.state
    return (
      <div className="main-con">
        {/* <h3 className="main-title">特征详情</h3> */}
        {
          details && <DetailsView {...this.props} details={details}></DetailsView>
        }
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
