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
import { generateid } from '@/components/AndOr/utility'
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
        // 归一化规则（uniformFlow）：后端返回 expressionJson 为 JSON 字符串，前端解析为对象供 AndOrConfig 使用
        if (Array.isArray(details?.uniformFlow) && details.uniformFlow.length > 0) {
          details.uniformFlow = details.uniformFlow.map((item) => {
            let expressionJson = item?.expressionJson
            // null/undefined 转为空字符串
            if (!expressionJson) {
              expressionJson = ''
            } else if (typeof expressionJson === 'string') {
              try {
                expressionJson = JSON.parse(expressionJson)
              } catch {
                expressionJson = ''
              }
            }
            const endNode = item?.endNode || {}
            const uniformFile = endNode?.uniformFileId
              ? [{ name: endNode?.uniformFileName, status: 'done', fileId: endNode?.uniformFileId }]
              : []
            return {
              ...item,
              type: item?.type || (endNode?.uniformFileId && !expressionJson ? 'END' : 'RULE'),
              ruleNode: item?.ruleNode || [],
              expressionJson,
              endNode,
              uniformFile,
            }
          })
        } else if (details?.uniformFileId) {
          details.uniformFlow = [
            {
              name: generateid(),
              desc: '默认执行文件',
              type: 'END',
              ruleNode: [],
              endNode: {
                desc: '',
                name: '',
                uniformFileId: details?.uniformFileId,
                uniformFileName: details?.uniformFileName,
                uniformFileVersion: 0,
                uniformFile: [
                  { name: details?.uniformFileName, status: 'done', fileId: details?.uniformFileId },
                ],
              },
              expressionJson: '',
            },
          ]
        } else {
          // 既没有 uniformFlow 也没有 uniformFileId → 初始化一个空的 default 块
          details.uniformFlow = [
            {
              name: generateid(),
              desc: '默认执行文件',
              type: 'END',
              ruleNode: [],
              endNode: {
                desc: '',
                name: '',
                uniformFileId: '',
                uniformFileName: '',
                uniformFileVersion: 0,
                uniformFile: [],
              },
              expressionJson: '',
            },
          ]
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
