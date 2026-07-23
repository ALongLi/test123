const ok = (body) => ({ code: '0', message: '操作成功', body })

const mockFeatureTreeData = [
  {
    title: 'Mock一级分类',
    value: 'mock_level_1',
    key: 'mock_level_1',
    children: [
      {
        title: 'Mock二级分类',
        value: 'mock_level_1_1',
        key: 'mock_level_1_1',
        children: [
          {
            title: 'Mock三级分类',
            value: 'mock_level_1_1_1',
            key: 'mock_level_1_1_1',
            children: [],
          },
        ],
      },
    ],
  },
  {
    title: '测试分类',
    value: 'mock_test',
    key: 'mock_test',
    children: [
      {
        title: '测试子分类',
        value: 'mock_test_child',
        key: 'mock_test_child',
        children: [],
      },
    ],
  },
]

export default [
  {
    url: '/feature-category/featureTreeData',
    method: 'get',
    response: () => ok({
      treeData: mockFeatureTreeData,
      newData: mockFeatureTreeData,
    }),
  },
]
