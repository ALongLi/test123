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
        details.file = [{ name: details?.fileName, status: 'done', fileId: details?.fileId }]
        if (details?.uniformFileId) {
          details.uniformFile = [{ name: details?.uniformFileName, status: 'done', fileId: details?.uniformFileId }]
        }
        details?.inputs.map((input) => (input.valueSelect = [input?.valueType, input?.value]))
      }
    }
    this.setState({ ...this.state, details, type, ruleNo })
    const { dispatch, modelList } = this.props
    if (!modelList?.modelInputValueMap || modelList?.modelInputValueMap?.length === 0) {
      await dispatch(getModelInputValueTreeData())
    }
  }
  renderView = () => {
    const { type, details } = this.state
    if (type == 'add') {
      return <Datail {...this.props} details={details} />
    } else {
      //编辑或复制，再判断下details有没取到，取到再渲染
      if (details) {
        return <Datail {...this.props} details={details} />
      }
    }
  }
  render() {
    const { type, details } = this.state
    return <div className="main-con">{this.renderView()}</div>
  }
}
function mapStateToProps(state) {
  const { modelList } = state.common
  return { modelList }
}
export default connect(mapStateToProps)(Index)
