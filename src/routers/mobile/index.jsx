import MobileLayout from '@/layout/MobileLayout'
import { getQConfig } from '@/services/common'
import { getTenantAndDomain } from '@/services/tenant/tenAndUser'
import { SendOutlined } from '@ant-design/icons'
import { FactMonitorModule, IndexRouteItem } from '../common'
import { lazyLoad } from '../lazyload'
import { EventQueryModule } from '../common'
// 移动端路由配置 - 只保留业务监控和发布管理
const mobileRouteList = [
    {
        path: '',
        element: <MobileLayout />,
        id: 'root-layout',
        loader: async ({ params, ...rest }) => {
            if (window.tenantAndDomain?.rsk_tenant_id) {
                return window.tenantAndDomain
            }
            const res = await getTenantAndDomain()
            return res || null
        },
        children: [
            IndexRouteItem,
            {
                path: 'event-query',
                label: '事件查询',
                role: ['risk_event:view', 'risk_event_bypass:view', 'M00000001'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/eventQuery')),
            },
            {
                path: 'event-query/detailsView',
                label: '事件查询详情',
                role: ['risk_event:view', 'risk_event_bypass:view', 'B00000001'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/eventQuery/details')),
            },
            // 业务监控
            FactMonitorModule,

            // 发布管理
            {
                icon: <SendOutlined />,
                label: '发布管理',
                path: '',
                key: 'publish-manage',
                role: ['P00000015'],
                children: [
                    {
                        path: 'bypass/toPublish',
                        label: '待验证清单',
                        role: ['M00000036'],
                        element: lazyLoad(() => import('@/pages/publish/toPublish')),
                    },
                    {
                        path: 'publish/toPublish',
                        label: '待验证清单',
                        role: ['M00000036'],
                        hidden: true,
                        element: lazyLoad(() => import('@/pages/publish/toPublish')),
                    },
                    {
                        path: 'bypass/task',
                        label: '旁路验证任务',
                        role: ['M00000036'],
                        element: lazyLoad(() => import('@/pages/publish/list/list')),
                    },
                    {
                        path: 'publish/approve',
                        label: '待审核',
                        role: ['M00000042'],
                        element: lazyLoad(() => import('@/pages/publish/approve')),
                    },
                    {
                        path: 'publish/release',
                        label: '待发布',
                        role: ['M00000043'],
                        element: lazyLoad(() => import('@/pages/publish/release')),
                    },
                    {
                        path: 'publish/releaseHis',
                        label: '发布历史',
                        role: ['M00000043'],
                        element: lazyLoad(() => import('@/pages/publish/release')),
                    },
                    {
                        path: 'publish/history',
                        label: '发布历史(策略维度)',
                        role: ['M00000044'],
                        element: lazyLoad(() => import('@/pages/publish/history/history')),
                    },
                    {
                        path: 'publish/report',
                        label: '旁路报告',
                        hidden: true,
                        element: lazyLoad(() => import('@/pages/publish/report')),
                    },
                ],
            },

            // 错误页面
            {
                path: '403',
                name: '无权限',
                hidden: true,
                element: lazyLoad(() => import('@/pages/forbidden')),
            },
            {
                path: '*',
                name: 'No Match',
                hidden: true,
                key: '*',
                element: lazyLoad(() => import('@/pages/noMatch')),
            },
        ],
    },
]

export default mobileRouteList 