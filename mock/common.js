const ok = (body) => ({ code: '0', message: '操作成功', body })

const mockFeatureTreeData = [
  {
    title: 'Mock一级分类',
    value: 'mock_level_1',
    key: 'mock_level_1',
    code: 'mock_level_1',
    name: 'Mock一级分类',
    children: [
      {
        title: 'Mock二级分类',
        value: 'mock_level_1_1',
        key: 'mock_level_1_1',
        code: 'mock_level_1_1',
        name: 'Mock二级分类',
        children: [
          {
            title: 'Mock三级分类',
            value: 'mock_level_1_1_1',
            key: 'mock_level_1_1_1',
            code: 'mock_level_1_1_1',
            name: 'Mock三级分类',
            children: [],
          },
        ],
      },
    ],
  },
]

const mockFeatureCategoryList = [
  {
    code: 'mock_level_1',
    name: 'Mock一级分类',
    desc: 'Mock一级分类',
    createUserName: 'mock_user',
    createAt: '2026-06-08 17:00:00',
    updateUserName: 'mock_user',
    updateAt: '2026-06-08 17:00:00',
    children: [
      {
        code: 'mock_level_1_1',
        name: 'Mock二级分类',
        desc: 'Mock二级分类',
        parentCode: 'mock_level_1',
        createUserName: 'mock_user',
        createAt: '2026-06-08 17:00:00',
        updateUserName: 'mock_user',
        updateAt: '2026-06-08 17:00:00',
        children: [
          {
            code: 'mock_level_1_1_1',
            name: 'Mock三级分类',
            desc: 'Mock三级分类',
            parentCode: 'mock_level_1_1',
            createUserName: 'mock_user',
            createAt: '2026-06-08 17:00:00',
            updateUserName: 'mock_user',
            updateAt: '2026-06-08 17:00:00',
            children: [],
          },
        ],
      },
    ],
  },
]

export default [
  { url: '/common/getEventPoints', method: 'get', response: () => ok([{ code: 'CP0001001', name: '支付适配' }, { code: 'CP0002001', name: '信用风险' }]) },
  { url: '/common/getSceneContractSelectList', method: 'get', response: () => ok({}) },
  { url: '/common/getEventPointRoleMap', method: 'get', response: () => ok({ bizRuleR: [], bizRuleW: [], riskEventR: [] }) },
  { url: '/common/contractDataType', method: 'get', response: () => ok([]) },
  { url: '/common/platForms', method: 'get', response: () => ok([]) },
  {
    url: '/common/getAllDomains',
    method: 'get',
    response: () => ok([
      {
        teamName: 'mock风险域',
        domainVos: [
          { domainCode: 'mock_domain', domainName: 'Mock风险域' },
          { domainCode: 'mock_pay', domainName: 'Mock支付风险域' },
        ],
      },
    ]),
  },
  {
    url: '/feature-category/featureTreeData',
    method: 'get',
    response: () => ok({
      treeData: mockFeatureTreeData,
      newData: mockFeatureTreeData,
    }),
  },
  {
    url: '/feature-category/list',
    method: 'post',
    response: () => ok({
      data: mockFeatureCategoryList,
      totalCount: mockFeatureCategoryList.length,
    }),
  },
  {
    url: '/feature/detail',
    method: 'get',
    response: ({ query }) => ok({
      fname: query?.fName || 'mock_feature',
      desc: 'Mock特征',
      fcno: 'mock_level_1_1_1',
      dataType: 'STRING',
      defaultValue: '',
      configMark: 'Normal',
      scriptBody: 'return **test_feature_input;',
      remark: 'mock',
      illegalValues: [],
    }),
  },
  {
    url: '/feature/list',
    method: 'post',
    response: () => ok({
      data: [
        {
          fname: 'mock_feature',
          desc: 'Mock特征',
          fcno: 'mock_level_1_1_1',
          categoryPath: 'Mock一级分类/Mock二级分类/Mock三级分类',
          dataType: 'STRING',
          runtimeStatus: 'DRAFT',
          draftEnable: true,
          riskDomain: 'mock_domain',
          shared: false,
        },
      ],
      totalCount: 1,
    }),
  },
  {
    url: '/script/testHistory',
    method: 'post',
    response: () => ok([
      {
        configNo: 'mock_feature',
        sceneType: 'Feature',
        testTime: '2026-06-08 17:00:00',
      },
    ]),
  },
  {
    url: '/common/replaceScript',
    method: 'post',
    response: ({ content = '' }) => ok({
      replaceItems: [],
      result: content,
    }),
  },
  {
    url: '/nseHelper/codeComplete',
    method: 'post',
    response: () => ok({
      suggestions: [],
      content: '',
      code: '',
    }),
  },
  {
    url: '/nseHelper/aiLog',
    method: 'get',
    response: () => ok(true),
  },
  {
    url: '/clogging/clog',
    method: 'post',
    response: () => ok(true),
  },
  {
    url: '/history/list/FEATURE/mock_feature',
    method: 'get',
    response: () => ok([
      {
        ruleVersion: '1',
        status: 'DRAFT',
        comment: 'mock草稿版本',
        updateUserName: 'mock_user',
        updateAt: '2026-06-08 17:00:00',
        canAddCart: true,
      },
      {
        ruleVersion: '0',
        status: 'ONLINE',
        comment: 'mock线上版本',
        updateUserName: 'mock_user',
        updateAt: '2026-06-08 16:00:00',
        canAddCart: false,
      },
    ]),
  },
  {
    url: '/history/list/FEATURE/test_feature',
    method: 'get',
    response: () => ok([
      {
        ruleVersion: '1',
        status: 'DRAFT',
        comment: 'mock草稿版本',
        updateUserName: 'mock_user',
        updateAt: '2026-06-08 17:00:00',
        canAddCart: true,
      },
    ]),
  },
  { url: '/qconfig', method: 'get', response: () => ok({}) },
  { url: '/history/canDirectSave', method: 'get', response: () => ok(true) },
]
