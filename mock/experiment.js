// Mock handlers for experiment platform APIs（与 experimentConfig 接口、前端 Details/DetailsView 对齐）

const mockExperimentTypes = [
  { name: 'ATTRIBUTE_MAKEUP', desc: '属性补齐' },
  { name: 'FEATURE_MAKEUP', desc: '特征补齐' },
  { name: 'DEEP_RULE_SET', desc: '深度规则集' },
]

const mockSubjects = [
  { code: 'SUBJECT001', name: '支付风控主体' },
  { code: 'SUBJECT002', name: '信用卡主体' },
  { code: 'SUBJECT003', name: '合规风险主体' },
  { code: 'SUBJECT004', name: '欺诈检测主体' },
  { code: 'test_1691_shenduguizeji', name: '自动化深度规则集主体' },
]

const mockExperimentList = [
  {
    id: '1',
    experimentNo: 'EXP20240001',
    experimentType: 'ATTRIBUTE_MAKEUP',
    experimentDesc: '深度规则实验-支付风控A（SYNC + subjectDetails）',
    runtimeStatus: 'DRAFT',
    draftEnable: true,
    canAddCart: true,
    canDel: true,
    freezingEnable: false,
    onlineEnable: false,
    epNos: ['CP0001001'],
    subjectNos: ['SUBJECT001'],
    mode: 'SYNC',
    createUserName: '张三',
    createUserId: 'user001',
    updateUserName: '张三',
    updateUserId: 'user001',
    createAt: '2024-04-01T10:00:00.000Z',
    updateAt: '2024-04-10T15:30:00.000Z',
  },
  {
    id: '2',
    experimentNo: 'EXP20240002',
    experimentType: 'ATTRIBUTE_MAKEUP',
    experimentDesc: '深度规则实验-信用卡B（NO_SYNC + deepRules）',
    runtimeStatus: 'ONLINE',
    draftEnable: true,
    canAddCart: true,
    canDel: true,
    freezingEnable: true,
    onlineEnable: true,
    epNos: ['CP0001002'],
    subjectNos: ['SUBJECT002', 'SUBJECT003'],
    mode: 'NO_SYNC',
    createUserName: '李四',
    createUserId: 'user002',
    updateUserName: '李四',
    updateUserId: 'user002',
    createAt: '2024-03-15T09:00:00.000Z',
    updateAt: '2024-04-08T11:00:00.000Z',
  },
  {
    id: '3',
    experimentNo: 'EXP20240003',
    experimentType: 'ATTRIBUTE_MAKEUP',
    experimentDesc: '深度规则实验-合规风险C',
    runtimeStatus: 'OFFLINE',
    draftEnable: false,
    canAddCart: false,
    canDel: false,
    freezingEnable: false,
    onlineEnable: false,
    epNos: ['CP0001003'],
    subjectNos: ['SUBJECT004'],
    mode: 'SYNC',
    createUserName: '王五',
    createUserId: 'user003',
    updateUserName: '王五',
    updateUserId: 'user003',
    createAt: '2024-02-20T14:00:00.000Z',
    updateAt: '2024-03-01T16:45:00.000Z',
  },
  {
    id: '999',
    experimentNo: 'EXP_BIG_DATA_001',
    experimentType: 'ATTRIBUTE_MAKEUP',
    experimentDesc: '大数据压力测试：50个配置 + 每个配置200-500条规则',
    runtimeStatus: 'DRAFT',
    draftEnable: true,
    canAddCart: true,
    canDel: true,
    freezingEnable: false,
    onlineEnable: false,
    epNos: ['CP0001001'],
    subjectNos: Array.from({ length: 50 }, (_, i) => `${mockSubjects[i % mockSubjects.length].code}_BIG_${i}`),
    mode: 'SYNC',
    createUserName: '性能测试',
    createUserId: 'perf_test',
    updateUserName: '性能测试',
    updateUserId: 'perf_test',
    createAt: '2024-05-01T10:00:00.000Z',
    updateAt: '2024-05-18T10:00:00.000Z',
  },
  {
    id: '9999',
    experimentNo: 'EXP_VERY_BIG_DATA_001',
    experimentType: 'FEATURE_MAKEUP',
    experimentDesc: '超大数据压力测试：300个配置 + 100,000+条规则',
    runtimeStatus: 'DRAFT',
    draftEnable: true,
    canAddCart: true,
    canDel: true,
    freezingEnable: false,
    onlineEnable: false,
    epNos: ['CP0001001'],
    subjectNos: Array.from({ length: 300 }, (_, i) => `${mockSubjects[i % mockSubjects.length].code}_VERY_BIG_${i}`),
    mode: 'NO_SYNC',
    createUserName: '性能压测',
    createUserId: 'perf_stress_test',
    updateUserName: '性能压测',
    updateUserId: 'perf_stress_test',
    createAt: '2024-05-01T10:00:00.000Z',
    updateAt: '2024-05-18T10:00:00.000Z',
  },
]

/** 详情：优先 subjectDetails[].subjectNo + configDetail（addRules/removeRules/deepRules 对象数组） */
function buildDetailExp20240001() {
  return {
    id: '1',
    experimentNo: 'EXP20240001',
    epNos: ['CP0001001'],
    experimentType: 'ATTRIBUTE_MAKEUP',
    subjectNos: ['SUBJECT001'],
    experimentDesc: '深度规则实验-支付风控A',
    mode: 'SYNC',
    priority: 50,
    conditionExpression: '',
    subjectDetails: [
      {
        subjectNo: 'SUBJECT001',
        sceneCodes: ['SC_PAY_DEFAULT'],
        configDetail: {
          id: null,
          ruleSetNo: null,
          ruleSetDesc: null,
          remark: null,
          riskDomain: null,
          sceneCodes: ['SC_PAY_DEFAULT'],
          deepRules: [],
          addRules: [
            {
              ruleNo: 'DR001',
              ruleDesc: '深度规则001-支付风控检测',
              ruleSetNo: 'RS001',
              riskLevel: 80,
              decisionCode: [],
              decisionCodePaths: ['REJECT', 'REVIEW'],
            },
          ],
          removeRules: [
            {
              ruleNo: 'DR002',
              ruleDesc: '深度规则002-欺诈识别',
              ruleSetNo: 'RS001',
              riskLevel: 60,
              decisionCode: ['DC000055', 'DC000033'],
              decisionCodePaths: null,
            },
          ],
        },
      },
    ],
    createUserName: '张三',
    createUserId: 'user001',
    updateUserName: '张三',
    updateUserId: 'user001',
    createAt: '2024-04-01T10:00:00.000Z',
    updateAt: '2024-04-10T15:30:00.000Z',
  }
}

function buildDetailExp20240002() {
  return {
    id: '2',
    experimentNo: 'EXP20240002',
    epNos: ['CP0001002'],
    experimentType: 'ATTRIBUTE_MAKEUP',
    subjectNos: ['SUBJECT002', 'SUBJECT003'],
    experimentDesc: '深度规则实验-信用卡B',
    mode: 'NO_SYNC',
    priority: 30,
    conditionExpression: '',
    subjectDetails: [
      {
        subjectNo: 'SUBJECT002',
        configDetail: {
          addRules: [],
          removeRules: [],
          deepRules: [
            {
              ruleNo: 'DR003',
              ruleDesc: '深度规则003-信用卡审核',
              ruleSetNo: 'RS002',
              riskLevel: 70,
              decisionCode: [],
              decisionCodePaths: ['REJECT', 'APPROVED'],
            },
            {
              ruleNo: 'DR004',
              ruleDesc: '深度规则004-风险评分',
              ruleSetNo: 'RS002',
              riskLevel: 50,
              decisionCode: [],
              decisionCodePaths: ['APPROVED'],
            },
          ],
        },
      },
    ],
    createUserName: '李四',
    createUserId: 'user002',
    updateUserName: '李四',
    updateUserId: 'user002',
    createAt: '2024-03-15T09:00:00.000Z',
    updateAt: '2024-04-08T11:00:00.000Z',
  }
}

function buildDetailExp20240003() {
  return {
    id: '3',
    experimentNo: 'EXP20240003',
    epNos: ['CP0001003'],
    experimentType: 'ATTRIBUTE_MAKEUP',
    subjectNos: ['SUBJECT004'],
    experimentDesc: '深度规则实验-合规风险C',
    mode: 'SYNC',
    priority: 10,
    conditionExpression: '',
    subjectDetails: [
      {
        subjectNo: 'test_1691_shenduguizeji',
        configDetail: {
          addRules: [
            {
              ruleNo: 'auto_test_stanrule_juece',
              ruleDesc: '标准属性-自定义决策取值-异常值&默认值',
              decisionCode: [],
              decisionCodePaths: [],
            },
          ],
          removeRules: [
            {
              ruleNo: 'auto_test_ruledepth_pys',
              ruleDesc: '自动化测试深度规则',
              decisionCode: [],
              decisionCodePaths: null,
            },
            {
              ruleNo: 'relaysand_01',
              ruleDesc: '依赖属性类型变化规则',
              decisionCode: ['DC000055', 'DC000033', 'DC000177'],
              decisionCodePaths: null,
            },
          ],
          deepRules: [],
        },
      },
    ],
    createUserName: '王五',
    createUserId: 'user003',
    updateUserName: '王五',
    updateUserId: 'user003',
    createAt: '2024-02-20T14:00:00.000Z',
    updateAt: '2024-03-01T16:45:00.000Z',
  }
}

/** 大数据场景：多个实验配置 + 大量规则 */
function buildDetailExpBigData() {
  const generateRules = (count, prefix) => {
    return Array.from({ length: count }, (_, i) => ({
      ruleNo: `${prefix}_${i + 1}`,
      ruleDesc: `${prefix}规则${i + 1}-风险识别规则`,
      ruleSetNo: `RS${Math.floor(i / 50) + 1}`,
      riskLevel: 30 + Math.random() * 70,
      decisionCode: [],
      decisionCodePaths: ['REJECT', 'REVIEW', 'APPROVED'][Math.floor(Math.random() * 3)] ? ['REJECT', 'REVIEW', 'APPROVED'] : [],
    }))
  }

  // 生成 50 个实验配置行，每行有 200-500 条规则
  const subjectDetails = Array.from({ length: 50 }, (_, i) => {
    const subject = mockSubjects[i % mockSubjects.length]
    const addRuleCount = 200 + Math.floor(Math.random() * 200)
    const removeRuleCount = 50 + Math.floor(Math.random() * 150)
    const deepRuleCount = 100 + Math.floor(Math.random() * 200)

    return {
      subjectNo: `${subject.code}_BIG_${i}`,
      sceneCodes: [`SCENE_BIG_${i}`],
      configDetail: {
        addRules: generateRules(addRuleCount, 'ADD'),
        removeRules: generateRules(removeRuleCount, 'REMOVE'),
        deepRules: generateRules(deepRuleCount, 'DEEP'),
      },
    }
  })

  return {
    id: '999',
    experimentNo: 'EXP_BIG_DATA_001',
    epNos: ['CP0001001'],
    experimentType: 'ATTRIBUTE_MAKEUP',
    subjectNos: subjectDetails.map((s) => s.subjectNo),
    experimentDesc: '大数据压力测试：50个配置 + 每个配置200-500条规则',
    mode: 'SYNC',
    priority: 99,
    conditionExpression: '',
    subjectDetails,
    createUserName: '性能测试',
    createUserId: 'perf_test',
    updateUserName: '性能测试',
    updateUserId: 'perf_test',
    createAt: '2024-05-01T10:00:00.000Z',
    updateAt: '2024-05-18T10:00:00.000Z',
  }
}

/** 超大数据场景：300+个实验配置 + 100,000+条规则 */
function buildDetailExpVeryBigData() {
  const generateRules = (count, prefix) => {
    return Array.from({ length: count }, (_, i) => ({
      ruleNo: `${prefix}_${i + 1}`,
      ruleDesc: `${prefix}规则${i + 1}-${['支付风控', '欺诈检测', '合规审查', '信用评分'][i % 4]}`,
      ruleSetNo: `RS${(i % 20) + 1}`,
      riskLevel: 30 + Math.random() * 70,
      decisionCode: [],
      decisionCodePaths: ['REJECT', 'REVIEW', 'APPROVED'][i % 3] ? ['REJECT', 'REVIEW', 'APPROVED'] : [],
    }))
  }

  // 生成 300 个实验配置行，每行有 500-1000 条规则（总计 100,000+ 条规则）
  const subjectDetails = Array.from({ length: 300 }, (_, i) => {
    const subject = mockSubjects[i % mockSubjects.length]
    const addRuleCount = 300 + Math.floor(Math.random() * 400)
    const removeRuleCount = 100 + Math.floor(Math.random() * 300)
    const deepRuleCount = 200 + Math.floor(Math.random() * 400)

    return {
      subjectNo: `${subject.code}_VERY_BIG_${i}`,
      sceneCodes: [`SCENE_VERY_BIG_${i}`],
      configDetail: {
        addRules: generateRules(addRuleCount, `ADD_VB${i}`),
        removeRules: generateRules(removeRuleCount, `REMOVE_VB${i}`),
        deepRules: generateRules(deepRuleCount, `DEEP_VB${i}`),
      },
    }
  })

  return {
    id: '9999',
    experimentNo: 'EXP_VERY_BIG_DATA_001',
    epNos: ['CP0001001'],
    experimentType: 'FEATURE_MAKEUP',
    subjectNos: subjectDetails.map((s) => s.subjectNo),
    experimentDesc: '超大数据压力测试：300个配置 + 每个配置500-1000条规则（总计100,000+条规则）',
    mode: 'NO_SYNC',
    priority: 98,
    conditionExpression: '',
    subjectDetails,
    createUserName: '性能压测',
    createUserId: 'perf_stress_test',
    updateUserName: '性能压测',
    updateUserId: 'perf_stress_test',
    createAt: '2024-05-01T10:00:00.000Z',
    updateAt: '2024-05-18T10:00:00.000Z',
  }
}

const mockDetailByExperimentNo = {
  EXP20240001: buildDetailExp20240001,
  EXP20240002: buildDetailExp20240002,
  EXP20240003: buildDetailExp20240003,
  EXP_BIG_DATA_001: buildDetailExpBigData,
  EXP_VERY_BIG_DATA_001: buildDetailExpVeryBigData,
}

const mockDeepRules = [
  {
    ruleNo: 'DR001',
    ruleDesc: '深度规则001-支付风控检测',
    ruleSetNo: 'RS001',
    riskLevel: 80,
    decisionCodePaths: ['REJECT', 'REVIEW'],
  },
  {
    ruleNo: 'DR002',
    ruleDesc: '深度规则002-欺诈识别',
    ruleSetNo: 'RS001',
    riskLevel: 60,
    decisionCodePaths: ['REVIEW'],
  },
  {
    ruleNo: 'DR003',
    ruleDesc: '深度规则003-信用卡审核',
    ruleSetNo: 'RS002',
    riskLevel: 70,
    decisionCodePaths: ['REJECT', 'APPROVED'],
  },
  {
    ruleNo: 'DR004',
    ruleDesc: '深度规则004-风险评分',
    ruleSetNo: 'RS002',
    riskLevel: 50,
    decisionCodePaths: ['APPROVED'],
  },
  {
    ruleNo: 'auto_test_stanrule_juece',
    ruleDesc: '标准属性-自定义决策取值-异常值&默认值',
    ruleSetNo: 'RS001',
    riskLevel: 70,
    decisionCodePaths: [],
  },
  {
    ruleNo: 'auto_test_ruledepth_pys',
    ruleDesc: '自动化测试深度规则',
    ruleSetNo: 'RS001',
    riskLevel: 65,
    decisionCodePaths: [],
  },
  {
    ruleNo: 'relaysand_01',
    ruleDesc: '依赖属性类型变化规则',
    ruleSetNo: 'RS002',
    riskLevel: 55,
    decisionCodePaths: [],
  },
  // 大数据场景：生成 1000+ 条规则
  ...Array.from({ length: 1000 }, (_, i) => ({
    ruleNo: `PERF_RULE_${i + 1}`,
    ruleDesc: `性能测试规则${i + 1}-${['支付风控', '欺诈识别', '信用评分', '合规检查'][i % 4]}`,
    ruleSetNo: `RS${(i % 10) + 1}`,
    riskLevel: 30 + Math.random() * 70,
    decisionCodePaths: ['REJECT', 'REVIEW', 'APPROVED'][i % 3] ? ['REJECT', 'REVIEW', 'APPROVED'] : [],
  })),
]

const mockRuleSets = [
  { label: 'RS001-规则集一', value: 'RS001' },
  { label: 'RS002-规则集二', value: 'RS002' },
  { label: 'RS003-规则集三', value: 'RS003' },
]

const success = (body) => ({ code: '0', message: '操作成功', body, success: true })

const mockVersionList = {
  EXP20240001: [
    { expVersion: 'v3', status: 'DRAFT', comment: '调整优先级至50', updateUserName: '张三', updateAt: '2024-04-10 15:30:00', canAddCart: false },
    { expVersion: 'v2', status: 'ONLINE', comment: '新增深度规则DR002', updateUserName: '张三', updateAt: '2024-04-05 10:00:00', canAddCart: true },
    { expVersion: 'v1', status: 'RELEASE', comment: '初始版本', updateUserName: '张三', updateAt: '2024-04-01 10:00:00', canAddCart: false },
  ],
  EXP20240002: [
    { expVersion: 'v2', status: 'ONLINE', comment: '线上稳定版本', updateUserName: '李四', updateAt: '2024-04-08 11:00:00', canAddCart: true },
    { expVersion: 'v1', status: 'RELEASE', comment: '初始版本', updateUserName: '李四', updateAt: '2024-03-15 09:00:00', canAddCart: false },
  ],
  EXP20240003: [
    { expVersion: 'v1', status: 'RELEASE', comment: '初始版本', updateUserName: '王五', updateAt: '2024-02-20 14:00:00', canAddCart: false },
  ],
  EXP_BIG_DATA_001: [
    { expVersion: 'v1', status: 'DRAFT', comment: '50个配置 + 1000+条规则的性能测试版本', updateUserName: '性能测试', updateAt: '2024-05-18 10:00:00', canAddCart: true },
  ],
  EXP_VERY_BIG_DATA_001: [
    { expVersion: 'v1', status: 'DRAFT', comment: '300个配置 + 100,000+条规则的超大数据压力测试版本', updateUserName: '性能压测', updateAt: '2024-05-18 10:00:00', canAddCart: true },
  ],
}

function resolveExperimentDetail(query) {
  const experimentNo = query?.experimentNo || query?.ruleNo || 'EXP20240001'
  const builder = mockDetailByExperimentNo[experimentNo]
  if (typeof builder === 'function') return builder()
  return buildDetailExp20240001()
}

export default [
  {
    url: '/experimentConfig/page',
    method: 'post',
    response: (body) => {
      let data = [...mockExperimentList]
      const p = body || {}
      const { experimentNo, experimentType, runtimeStatus } = p
      const pageNo = Number(p.pageNo || p.current || 1) || 1
      const pageSize = Number(p.pageSize || 10) || 10
      if (experimentNo) {
        data = data.filter((r) => String(r.experimentNo).includes(String(experimentNo)))
      }
      if (experimentType) {
        data = data.filter((r) => r.experimentType === experimentType)
      }
      if (runtimeStatus) {
        data = data.filter((r) => r.runtimeStatus === runtimeStatus)
      }
      const start = (pageNo - 1) * pageSize
      const slice = data.slice(start, start + pageSize)
      return success({
        data: slice,
        totalCount: data.length,
        pageSize,
        pageNo,
      })
    },
  },
  {
    url: '/experimentConfig/detail',
    method: 'get',
    response: ({ query }) => success(resolveExperimentDetail(query || {})),
  },
  {
    url: '/experimentConfig/save',
    method: 'post',
    response: (body) =>
      success({
        ok: true,
        experimentNo: body?.experimentNo || `EXP_MOCK_${Date.now()}`,
      }),
  },
  {
    url: '/experimentConfig/delete',
    method: 'post',
    response: () => success(true),
  },
  {
    url: '/experimentConfig/enable',
    method: 'post',
    response: () => success(true),
  },
  {
    url: '/experimentConfig/fuzzySubject',
    method: 'get',
    response: ({ query }) => {
      const text = (query && (query.text ?? query.keyword)) || ''
      const list = mockSubjects.filter(
        (s) => !text || s.name.includes(text) || String(s.code).includes(text)
      )
      return success(list)
    },
  },
  {
    url: '/common/expHistoryType',
    method: 'get',
    response: () => success(mockExperimentTypes),
  },
  {
    url: '/deepRule/queryEnableDeepRuleByDomain',
    method: 'get',
    response: () => success(mockDeepRules),
  },
  {
    url: '/deepRuleSet/queryEnableSetByDomain',
    method: 'get',
    response: () => success(mockRuleSets),
  },
  {
    url: '/configs/rule/shopping-cart/batchAdd',
    method: 'post',
    response: () => ({ code: '0', message: '添加成功' }),
  },
  { url: '/history/list/EXPERIMENT_CONFIG/EXP20240001', method: 'get', response: () => success(mockVersionList.EXP20240001) },
  { url: '/history/list/EXPERIMENT_CONFIG/EXP20240002', method: 'get', response: () => success(mockVersionList.EXP20240002) },
  { url: '/history/list/EXPERIMENT_CONFIG/EXP20240003', method: 'get', response: () => success(mockVersionList.EXP20240003) },
  { url: '/history/list/EXPERIMENT_CONFIG/EXP_BIG_DATA_001', method: 'get', response: () => success(mockVersionList.EXP_BIG_DATA_001) },
  { url: '/history/list/EXPERIMENT_CONFIG/EXP_VERY_BIG_DATA_001', method: 'get', response: () => success(mockVersionList.EXP_VERY_BIG_DATA_001) },
  { url: '/history/list/EXPERIMENT/EXP20240001', method: 'get', response: () => success(mockVersionList.EXP20240001) },
  { url: '/history/list/EXPERIMENT/EXP20240002', method: 'get', response: () => success(mockVersionList.EXP20240002) },
  { url: '/history/list/EXPERIMENT/EXP20240003', method: 'get', response: () => success(mockVersionList.EXP20240003) },
  { url: '/history/list/EXPERIMENT/EXP_BIG_DATA_001', method: 'get', response: () => success(mockVersionList.EXP_BIG_DATA_001) },
  { url: '/history/list/EXPERIMENT/EXP_VERY_BIG_DATA_001', method: 'get', response: () => success(mockVersionList.EXP_VERY_BIG_DATA_001) },
]
