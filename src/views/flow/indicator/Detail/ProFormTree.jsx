import { Checkbox, Col, Row, Tree } from 'antd'
import React from 'react'

const res = {
  code: 200,
  msg: '操作成功',
  data: {
    menus: [
      {
        id: 1,
        parentId: 0,
        label: '系统管理',
        weight: 1,
        children: [
          {
            id: 100,
            parentId: 1,
            label: '用户管理',
            weight: 1,
            children: [
              {
                id: 1001,
                parentId: 100,
                label: '用户查询',
                weight: 1,
              },
              {
                id: 1002,
                parentId: 100,
                label: '用户新增',
                weight: 2,
              },
              {
                id: 1003,
                parentId: 100,
                label: '用户修改',
                weight: 3,
              },
              {
                id: 1004,
                parentId: 100,
                label: '用户删除',
                weight: 4,
              },
              {
                id: 1005,
                parentId: 100,
                label: '用户导出',
                weight: 5,
              },
              {
                id: 1006,
                parentId: 100,
                label: '用户导入',
                weight: 6,
              },
              {
                id: 1007,
                parentId: 100,
                label: '重置密码',
                weight: 7,
              },
            ],
          },
          {
            id: 101,
            parentId: 1,
            label: '角色管理',
            weight: 2,
            children: [
              {
                id: 1008,
                parentId: 101,
                label: '角色查询',
                weight: 1,
              },
              {
                id: 1009,
                parentId: 101,
                label: '角色新增',
                weight: 2,
              },
              {
                id: 1010,
                parentId: 101,
                label: '角色修改',
                weight: 3,
              },
              {
                id: 1011,
                parentId: 101,
                label: '角色删除',
                weight: 4,
              },
              {
                id: 1012,
                parentId: 101,
                label: '角色导出',
                weight: 5,
              },
            ],
          },
          {
            id: 102,
            parentId: 1,
            label: '菜单管理',
            weight: 3,
            children: [
              {
                id: 1013,
                parentId: 102,
                label: '菜单查询',
                weight: 1,
              },
              {
                id: 1014,
                parentId: 102,
                label: '菜单新增',
                weight: 2,
              },
              {
                id: 1015,
                parentId: 102,
                label: '菜单修改',
                weight: 3,
              },
              {
                id: 1016,
                parentId: 102,
                label: '菜单删除',
                weight: 4,
              },
            ],
          },
          {
            id: 103,
            parentId: 1,
            label: '部门管理',
            weight: 4,
            children: [
              {
                id: 1017,
                parentId: 103,
                label: '部门查询',
                weight: 1,
              },
              {
                id: 1018,
                parentId: 103,
                label: '部门新增',
                weight: 2,
              },
              {
                id: 1019,
                parentId: 103,
                label: '部门修改',
                weight: 3,
              },
              {
                id: 1020,
                parentId: 103,
                label: '部门删除',
                weight: 4,
              },
            ],
          },
          {
            id: 104,
            parentId: 1,
            label: '岗位管理',
            weight: 5,
            children: [
              {
                id: 1021,
                parentId: 104,
                label: '岗位查询',
                weight: 1,
              },
              {
                id: 1022,
                parentId: 104,
                label: '岗位新增',
                weight: 2,
              },
              {
                id: 1023,
                parentId: 104,
                label: '岗位修改',
                weight: 3,
              },
              {
                id: 1024,
                parentId: 104,
                label: '岗位删除',
                weight: 4,
              },
              {
                id: 1025,
                parentId: 104,
                label: '岗位导出',
                weight: 5,
              },
            ],
          },
          {
            id: 105,
            parentId: 1,
            label: '字典管理',
            weight: 6,
            children: [
              {
                id: 1026,
                parentId: 105,
                label: '字典查询',
                weight: 1,
              },
              {
                id: 1027,
                parentId: 105,
                label: '字典新增',
                weight: 2,
              },
              {
                id: 1028,
                parentId: 105,
                label: '字典修改',
                weight: 3,
              },
              {
                id: 1029,
                parentId: 105,
                label: '字典删除',
                weight: 4,
              },
              {
                id: 1030,
                parentId: 105,
                label: '字典导出',
                weight: 5,
              },
            ],
          },
          {
            id: 106,
            parentId: 1,
            label: '参数设置',
            weight: 7,
            children: [
              {
                id: 1031,
                parentId: 106,
                label: '参数查询',
                weight: 1,
              },
              {
                id: 1032,
                parentId: 106,
                label: '参数新增',
                weight: 2,
              },
              {
                id: 1033,
                parentId: 106,
                label: '参数修改',
                weight: 3,
              },
              {
                id: 1034,
                parentId: 106,
                label: '参数删除',
                weight: 4,
              },
              {
                id: 1035,
                parentId: 106,
                label: '参数导出',
                weight: 5,
              },
            ],
          },
          {
            id: 107,
            parentId: 1,
            label: '通知公告',
            weight: 8,
            children: [
              {
                id: 1036,
                parentId: 107,
                label: '公告查询',
                weight: 1,
              },
              {
                id: 1037,
                parentId: 107,
                label: '公告新增',
                weight: 2,
              },
              {
                id: 1038,
                parentId: 107,
                label: '公告修改',
                weight: 3,
              },
              {
                id: 1039,
                parentId: 107,
                label: '公告删除',
                weight: 4,
              },
            ],
          },
          {
            id: 108,
            parentId: 1,
            label: '日志管理',
            weight: 9,
            children: [
              {
                id: 500,
                parentId: 108,
                label: '操作日志',
                weight: 1,
                children: [
                  {
                    id: 1040,
                    parentId: 500,
                    label: '操作查询',
                    weight: 1,
                  },
                  {
                    id: 1041,
                    parentId: 500,
                    label: '操作删除',
                    weight: 2,
                  },
                  {
                    id: 1042,
                    parentId: 500,
                    label: '日志导出',
                    weight: 4,
                  },
                ],
              },
              {
                id: 501,
                parentId: 108,
                label: '登录日志',
                weight: 2,
                children: [
                  {
                    id: 1043,
                    parentId: 501,
                    label: '登录查询',
                    weight: 1,
                  },
                  {
                    id: 1044,
                    parentId: 501,
                    label: '登录删除',
                    weight: 2,
                  },
                  {
                    id: 1045,
                    parentId: 501,
                    label: '日志导出',
                    weight: 3,
                  },
                  {
                    id: 1050,
                    parentId: 501,
                    label: '账户解锁',
                    weight: 4,
                  },
                ],
              },
            ],
          },
          {
            id: 118,
            parentId: 1,
            label: '文件管理',
            weight: 10,
            children: [
              {
                id: 1600,
                parentId: 118,
                label: '文件查询',
                weight: 1,
              },
              {
                id: 1601,
                parentId: 118,
                label: '文件上传',
                weight: 2,
              },
              {
                id: 1602,
                parentId: 118,
                label: '文件下载',
                weight: 3,
              },
              {
                id: 1603,
                parentId: 118,
                label: '文件删除',
                weight: 4,
              },
              {
                id: 1604,
                parentId: 118,
                label: '配置添加',
                weight: 5,
              },
              {
                id: 1605,
                parentId: 118,
                label: '配置编辑',
                weight: 6,
              },
            ],
          },
        ],
      },
      {
        id: 2,
        parentId: 0,
        label: '系统监控',
        weight: 2,
        children: [
          {
            id: 109,
            parentId: 2,
            label: '在线用户',
            weight: 1,
            children: [
              {
                id: 1046,
                parentId: 109,
                label: '在线查询',
                weight: 1,
              },
              {
                id: 1047,
                parentId: 109,
                label: '批量强退',
                weight: 2,
              },
              {
                id: 1048,
                parentId: 109,
                label: '单条强退',
                weight: 3,
              },
            ],
          },
          {
            id: 113,
            parentId: 2,
            label: '缓存监控',
            weight: 5,
          },
          {
            id: 117,
            parentId: 2,
            label: 'Admin监控',
            weight: 5,
          },
          {
            id: 120,
            parentId: 2,
            label: '任务调度中心',
            weight: 5,
          },
          {
            id: 112,
            parentId: 2,
            label: '缓存列表',
            weight: 6,
          },
        ],
      },
      {
        id: 3,
        parentId: 0,
        label: '系统工具',
        weight: 3,
        children: [
          {
            id: 114,
            parentId: 3,
            label: '表单构建',
            weight: 1,
          },
          {
            id: 115,
            parentId: 3,
            label: '代码生成',
            weight: 2,
            children: [
              {
                id: 1055,
                parentId: 115,
                label: '生成查询',
                weight: 1,
              },
              {
                id: 1056,
                parentId: 115,
                label: '生成修改',
                weight: 2,
              },
              {
                id: 1058,
                parentId: 115,
                label: '导入代码',
                weight: 2,
              },
              {
                id: 1057,
                parentId: 115,
                label: '生成删除',
                weight: 3,
              },
              {
                id: 1059,
                parentId: 115,
                label: '预览代码',
                weight: 4,
              },
              {
                id: 1060,
                parentId: 115,
                label: '生成代码',
                weight: 5,
              },
            ],
          },
        ],
      },
      {
        id: 4,
        parentId: 0,
        label: 'PLUS官网',
        weight: 4,
      },
      {
        id: '1768562886553722881',
        parentId: 0,
        label: '测试奥迪',
        weight: 5,
      },
    ],
    checkedKeys: [
      4, 113, 112, 114, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012,
      1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027,
      1028, 1029, 1030, 1031, 1032, 1033, 1034, 1035, 1036, 1037, 1038, 1039, 1046, 1047, 1048,
      1055, 1056, 1058, 1057, 1059, 1060, 1040, 1041, 1042, 1043, 1044, 1045, 1050,
    ],
  },
}

const checkedKeys = res.data.checkedKeys
const menus = res.data.menus

const getAllIds = (tree) =>
  tree.flatMap((node) => [node.id, ...(node.children ? getAllIds(node.children) : [])])
export default function ProFormTree({ onChange, value }) {
  const [expandedKeys, setExpandedKeys] = React.useState([])
  const [checkedKeys, setCheckedKeys] = React.useState(() => res.data.checkedKeys)
  const onSelect = (selectedKeys, info) => {
    console.log('selected', selectedKeys, info)
  }

  const onCheck = (checkedKeys, info) => {
    console.log('onCheck', checkedKeys, info)
    onChange(checkedKeys)
  }
  return (
    <>
      <Row>
        <Col span={8}>
          <Checkbox
            onChange={(e) => {
              if (e.target.checked) {
                setExpandedKeys(menus.map((item) => item.id))
              } else {
                setExpandedKeys([])
              }
            }}>
            展开/收起
          </Checkbox>
        </Col>
        <Col span={8}>
          <Checkbox
            onChange={(e) => {
              if (e.target.checked) {
                // setCheckedKeys(menus.map((item) => item.id))

                onCheck(getAllIds(menus), {})
              } else {
                setCheckedKeys([])
                onCheck([], {})
              }
            }}>
            全选/全不选
          </Checkbox>
        </Col>
      </Row>
      <Tree
        checkable
        // defaultExpandedKeys={expandedKeys}
        // defaultSelectedKeys={['0-0-0', '0-0-1']}
        checkedKeys={value}
        expandedKeys={expandedKeys}
        onExpand={(expandedKeys) => {
          setExpandedKeys(expandedKeys)
        }}
        onSelect={onSelect}
        onCheck={onCheck}
        fieldNames={{
          title: 'label',
          key: 'id',
          children: 'children',
        }}
        treeData={menus}
      />
    </>
  )
}
