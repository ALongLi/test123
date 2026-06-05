// 生成超过10行的 post_content 示例数据
const generateLongPostContent = () => {
  return `这是第一行内容
这是第二行内容
这是第三行内容
这是第四行内容
这是第五行内容
这是第六行内容
这是第七行内容
这是第八行内容
这是第九行内容
这是第十行内容
这是第十一行内容 - 超过10行的开始
这是第十二行内容
这是第十三行内容
这是第十四行内容
这是第十五行内容`
}

export default [
  {
    url: '/events/list',
    method: 'post',
    response: () => {
      return {
        code: '0',
        message: '查询成功',
        body: {
          totalCount: 100,
          eventQueryList: [
            {
              eventId: '1',
              timestamp: 1717225200000,
              post_content: generateLongPostContent(),
              eventPoint: 'test_event_1',
              userId: 'user123',
              action: 'create',
              sceneRisklevel: '80,90,75',
              ruleRisklevel: '70,85',
              dataColumn: {
                post_content: generateLongPostContent(),
                eventPoint: 'test_event_1',
                userId: 'user123',
                action: 'create',
              },
            },
            {
              eventId: '2',
              timestamp: 1717225300000,
              post_content: '这是较短的内容\n第二行',
              eventPoint: 'test_event_2',
              userId: 'user456',
              action: 'update',
              sceneRisklevel: '60,70',
              ruleRisklevel: '65',
              dataColumn: {
                post_content: '这是较短的内容\n第二行',
                eventPoint: 'test_event_2',
                userId: 'user456',
                action: 'update',
              },
            },
            {
              eventId: '3',
              timestamp: 1717225400000,
              post_content: generateLongPostContent(),
              eventPoint: 'test_event_3',
              userId: 'user789',
              action: 'delete',
              sceneRisklevel: '85,92,88',
              ruleRisklevel: '80,90',
              dataColumn: {
                post_content: generateLongPostContent(),
                eventPoint: 'test_event_3',
                userId: 'user789',
                action: 'delete',
              },
            },
            {
              eventId: '4',
              timestamp: 1717225500000,
              post_content: `这是另一个很长的内容示第二行：包含了非常多的文本内容第三行：用来测试折叠功能第四行：当超过10行时会自动折叠第五行：用户可以点击"展开全部"按钮查看全部内容第六行：也支持鼠标hover时自动展开第七行：离开鼠标时自动恢复折叠状态第八行：这样可以节省表格的显示空间第九行：同时又能查看完整内容第十行：边界行第十一行：超过10行的第一行第十二行：内容持续增加第十三行：测试折叠功能的有效性第十四行：确保交互体验良好第十五行：最后一行内容`,
              eventPoint: 'test_event_4',
              userId: 'user999',
              action: 'query',
              sceneRisklevel: '95,98,92',
              ruleRisklevel: '93,96',
              dataColumn: {
                post_content: `这是另一个很长的内容示例第二行：包含了非常多的文本内容第三行：用来测试折叠功能第四行：当超过10行时会自动折叠第五行：用户可以点击"展开全部"按钮查看全部内容第六行：也支持鼠标hover时自动展开
第七行：离开鼠标时自动恢复折叠状态第八行：这样可以节省表格的显示空间第九行：同时又能查看完整内容
第十行：边界行第十一行：超过10行的第一行第十二行：内容持续增加第十三行：测试折叠功能的有效性第十四行：确保交互体验良好第十五行：最后一行内容`,
                eventPoint: 'test_event_4',
                userId: 'user999',
                action: 'query',
              },
            },
          ],
        },
      }
    },
  },
  {
    url: '/common/getAllScenesInCp',
    method: 'get',
    response: () => {
      return {
        code: '0',
        message: '查询成功',
        body: [
          { key: 'scene1', value: '场景1' },
          { key: 'scene2', value: '场景2' },
          { key: 'scene3', value: '场景3' },
        ],
      }
    },
  },
  {
    url: '/events/dataTypeOperatorsMapping',
    method: 'get',
    response: () => {
      return {
        code: '0',
        message: '查询成功',
        body: {
          string: ['equals', 'contains', 'startsWith', 'endsWith'],
          long: ['equals', 'greaterThan', 'lessThan', 'between'],
          double: ['equals', 'greaterThan', 'lessThan', 'between'],
        },
      }
    },
  },
  {
    url: '/events/allOperators',
    method: 'get',
    response: () => {
      return {
        code: '0',
        message: '查询成功',
        body: [
          { key: 'equals', value: '等于' },
          { key: 'contains', value: '包含' },
          { key: 'startsWith', value: '以...开始' },
          { key: 'endsWith', value: '以...结束' },
          { key: 'greaterThan', value: '大于' },
          { key: 'lessThan', value: '小于' },
          { key: 'between', value: '范围' },
        ],
      }
    },
  },
  {
    url: '/events/dynamicCriteria',
    method: 'post',
    response: () => {
      return {
        code: '0',
        message: '查询成功',
        body: {
          post_content: {
            key: 'post_content',
            value: 'post_content',
            label: '发帖内容',
            dataType: 'string',
            props: {
              isDisplay: true,
              isSensitive: false,
            },
          },
          eventPoint: {
            key: 'eventPoint',
            value: 'eventPoint',
            label: '接入点',
            dataType: 'string',
            props: {
              isDisplay: true,
              isSensitive: false,
            },
          },
          userId: {
            key: 'userId',
            value: 'userId',
            label: '用户ID',
            dataType: 'string',
            props: {
              isDisplay: true,
              isSensitive: true,
            },
          },
          action: {
            key: 'action',
            value: 'action',
            label: '操作类型',
            dataType: 'string',
            props: {
              isDisplay: true,
              isSensitive: false,
            },
          },
        },
      }
    },
  },
]
