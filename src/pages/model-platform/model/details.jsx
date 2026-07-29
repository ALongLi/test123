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
import { generateid } from '@/components/AndOr/utility'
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
        // 归一化规则（uniformFlow）
        // 后端返回 expressionJson 为 JSON 字符串，前端需要解析为对象供 AndOrConfig 使用
        if (Array.isArray(details?.uniformFlow) && details.uniformFlow.length > 0) {
          details.uniformFlow = details.uniformFlow.map((item) => {
            // expressionJson 字符串 → 对象（null/undefined 转为空字符串）
            let expressionJson = item?.expressionJson
            if (!expressionJson) {
              expressionJson = ''
            } else if (typeof expressionJson === 'string') {
              try {
                expressionJson = JSON.parse(expressionJson)
              } catch {
                expressionJson = ''
              }
            }
            // 补全上传文件回显（放在行顶层，供 ProFormUploadButton 读取）
            const endNode = item?.endNode || {}
            const uniformFile = endNode?.uniformFileId
              ? [{ name: endNode?.uniformFileName, status: 'done', fileId: endNode?.uniformFileId }]
              : []
            // 确保 type 和 ruleNode 字段存在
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
          // 旧单文件结构 → 合成一个 END 类型的 default 块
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
