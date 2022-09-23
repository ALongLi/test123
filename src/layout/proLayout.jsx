import {
  CrownOutlined,
  InfoCircleOutlined,
  MergeCellsOutlined,
  QuestionCircleOutlined,
  TabletOutlined,
  UserOutlined,
} from '@ant-design/icons'
import ProLayout, { PageContainer } from '@ant-design/pro-layout'
import { Button, Result } from 'antd'
import { useState } from 'react'
import {
  Outlet,
  Link,
  useMatch,
  useLocation,
  useNavigate,
  Navigate,
  matchRoutes,
} from 'react-router-dom'
export default () => {
  const navigate = useNavigate()
  const [pathname, setPathname] = useState('/welcome')
  console.log('pathname', pathname)
  return (
    <div
      id="test-pro-layout"
      style={{
        height: '100vh',
      }}>
      <ProLayout
        fixSiderbar
        route={{
          path: '/',
          routes: [
            {
              path: '/user',
              name: '管理页',
              icon: <CrownOutlined />,
              access: 'canAdmin',
              component: './Admin',
              //   routes: [
              //     {
              //       path: '/admin/sub-page1',
              //       name: '一级页面',
              //       icon: <CrownOutlined />,
              //       component: './Welcome',
              //     },
              //     {
              //       path: '/admin/sub-page2',
              //       name: '二级页面',
              //       icon: <CrownOutlined />,
              //       component: './Welcome',
              //     },
              //     {
              //       path: '/admin/sub-page3',
              //       name: '三级页面',
              //       icon: <CrownOutlined />,
              //       component: './Welcome',
              //     },
              //   ],
            },
            {
              name: '列表页',
              icon: <TabletOutlined />,
              path: '/role',
              component: './ListTableList',
              //   routes: [
              //     {
              //       path: '/list/sub-page2',
              //       name: '二级列表页面',
              //       icon: <CrownOutlined />,
              //       component: './Welcome',
              //     },
              //     {
              //       path: '/list/sub-page3',
              //       name: '三级列表页面',
              //       icon: <CrownOutlined />,
              //       component: './Welcome',
              //     },
              //   ],
            },
          ],
        }}
        layout="mix"
        location={{
          pathname,
        }}
        waterMarkProps={{
          content: 'Pro Layout',
        }}
        avatarProps={{
          icon: <UserOutlined />,
          size: 'small',
          title: '七妮妮',
        }}
        actionsRender={() => [
          <InfoCircleOutlined key="InfoCircleOutlined" />,
          <QuestionCircleOutlined key="QuestionCircleOutlined" />,
          <MergeCellsOutlined key="MergeCellsOutlined" />,
        ]}
        menuFooterRender={false}
        onMenuHeaderClick={(e) => console.log(e)}
        menuItemRender={(item, dom) => (
          <a
            onClick={() => {
              console.log({
                item,
                dom,
              })
              //   setPathname(item.path || '/welcome')
              navigate(item.path)
            }}>
            {dom}
          </a>
        )}>
        <PageContainer>
          {/* <ProCard
            style={{
              height: '120vh',
              minHeight: 600,
            }}>
            <Result
              status="404"
              style={{
                height: '100%',
              }}
              title="Hello World"
              subTitle="Sorry, you are not authorized to access this page."
              extra={<Button type="primary">Back Home</Button>}
            />
          </ProCard> */}
          <Outlet></Outlet>
        </PageContainer>
      </ProLayout>
    </div>
  )
}
