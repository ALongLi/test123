const ok = (body) => ({ code: '0', message: '操作成功', body })
const LARGE_MOCK_LINE_COUNT = 3000
const viewParamInvalid = (scriptNo) => ({
  code: 'VIEW_PARAM_INVALID',
  message: `更新失败！${scriptNo || 'mock_script'}视图入参不合法(入参只允许为属性、常量、ofMap中的一种)，失败详情如下: \nline1, 不合法的入参:**test_feature_input`,
  body: null,
})

const buildLargeReason = (configName, invalidParam) => [
  `更新失败！${configName}视图入参不合法(入参只允许为属性、常量、ofMap中的一种)，失败详情如下:`,
  ...Array.from({ length: 200 }, (_, index) => {
    const lineNo = index + 1
    return `line${lineNo}, 不合法的入参:${invalidParam}_${lineNo}, 关联视图:view_param_mock_${lineNo}`
  }),
].join('\n')

const buildLargeSuggestion = () => [
  '建议将不合法的视图入参统一改为属性、常量或 ofMap 取值，避免直接传入特征/属性表达式。',
  ...Array.from({ length: 300 }, (_, index) => {
    const step = index + 1
    return `${step}. 第${step}处建议使用 ofMap("mock_param_${step}") 或已上线属性 mock_attribute_${step} 替代。`
  }),
].join('\n')

const buildLargeSuggestionCode = (scriptSceneType) => {
  const prefix = scriptSceneType === 'Attribute' ? 'attribute' : 'feature'
  return Array.from({ length: LARGE_MOCK_LINE_COUNT }, (_, index) => {
    const lineNo = index + 1
    return `// AI建议代码 line ${lineNo}\nString mockParam${lineNo} = ofMap("${prefix}_mock_param_${lineNo}");`
  }).join('\n')
}

export default [
  {
    url: '/feature/save',
    method: 'post',
    response: ({ fname }) => viewParamInvalid(fname),
  },
  {
    url: '/feature/update',
    method: 'post',
    response: ({ fname }) => viewParamInvalid(fname),
  },
  {
    url: '/standardAttribute/save',
    method: 'post',
    response: ({ attributeCode, code }) => viewParamInvalid(attributeCode || code),
  },
  {
    url: '/view/viewParamAiSuggestion',
    method: 'post',
    response: ({ scriptSceneType = 'Feature', scriptNo = '', scriptBody = '' }) => {
      const configName = scriptNo || (scriptSceneType === 'Attribute' ? 'test_attribute' : 'test_feature')
      const invalidParam = scriptSceneType === 'Attribute'
        ? '**test_attribute_input'
        : '**test_feature_input'

      return ok({
        reason: buildLargeReason(configName, invalidParam),
        suggestion: buildLargeSuggestion(),
        suggestionCode: buildLargeSuggestionCode(scriptSceneType),
        details: [],
      })
    },
  },
  {
    url: '/view/viewWhitelistApproval',
    method: 'post',
    response: () => ok(true),
  },
]
