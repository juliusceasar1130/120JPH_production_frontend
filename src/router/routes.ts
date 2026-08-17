//对外暴露配置路由(常量路由)
export const constantRoute = [
    {
        //登录
        path: '/login',
        component: () => import('@/views/login/index.vue'),
        name: 'Login',//命名路由，用于权限等
        meta: {
            title: '登录',//菜单需要标题
            hidden: true,//路由的标题在菜单中隐藏 1：隐藏
            icon: "Promotion"//菜单图标
        }
    },
    {
        //登录成功展示数据
        path: '/',
        component: () => import('@/layout/index.vue'),
        name: 'layout',
        meta: {
            title: '',//菜单需要标题 空为了方便面包屑组件显示HOME
            hidden: false,
            icon: "Minus"
        },
        redirect: '/home',
        children: [
            {
                path: '/home',
                component: () => import('@/views/home/index.vue'),
                meta: {
                    title: '首页',//菜单需要标题
                    hidden: false,
                    icon: "HomeFilled"
                }
            },

        ]
    },
    // {
    //     path: '/screen',
    //     component: () => import('@/views/screen/index.vue'),
    //     name: 'Screen',
    //     meta: {
    //         title: '数据大屏',//菜单需要标题
    //         hidden: false,
    //         icon: "DataBoard"
    //     }
    // },

    {
        //404
        path: '/404',
        component: () => import('@/views/404/index.vue'),
        name: '404',
        meta: {
            title: '404',//菜单需要标题
            hidden: true,
            icon: "Female"
        }
    },
    {
        path: '/acl',
        component: () => import('@/layout/index.vue'),
        name: 'Acl',
        meta: {
            title: '权限管理',//菜单需要标题
            hidden: false,
            icon: "Lock"
        },
        redirect: '/acl/user',
        children: [
            {
                path: '/acl/user',
                component: () => import('@/views/acl/user/index.vue'),
                name: 'User',
                meta: {
                    title: '用户管理',//菜单需要标题
                    hidden: false,
                    icon: "User"
                }
            },
            {
                path: '/acl/role',
                component: () => import('@/views/acl/role/index.vue'),
                name: 'Role',
                meta: {
                    title: '角色管理',//菜单需要标题
                    hidden: false,
                    icon: "UserFilled"
                }
            },
            {
                path: '/acl/permission',
                component: () => import('@/views/acl/permission/index.vue'),
                name: 'Permission',
                meta: {
                    title: '菜单管理',//菜单需要标题
                    hidden: false,
                    icon: "Histogram"
                }
            },
        ]
    },
    {
        path: '/quality',
        component: () => import('@/layout/index.vue'),
        name: 'quality',
        meta: {
            title: '质量管理',//菜单需要标题
            hidden: false,
            icon: "Goods"
        },
        redirect: '/quality/rp2',
        children: [
            //门槛二线
            {
                path: '/quality/rp2',
                component: () => import('@/views/rockpanel/line2/index.vue'),
                name: 'rp2',
                meta: {
                    title: '门槛二线',//菜单需要标题
                    hidden: false,
                    icon: "Picture"
                }
            },
            //门槛三线
            {
                path: '/quality/rp3',
                component: () => import('@/views/rockpanel/line3/index.vue'),
                name: 'rp3',
                meta: {
                    title: '门槛三线',//菜单需要标题
                    hidden: false,
                    icon: "Picture"
                }
            },

            //面漆一线缺陷检测
            // {
            //     path: '/quality/topline1',
            //     component: () => import('@/views/rockpanel/topline1/index.vue'),
            //     name: 'topline1',
            //     meta: {
            //         title: 'test',//菜单需要标题
            //         hidden: false,
            //         icon: "Picture"
            //     }
            // },
            // {
            //     path: '/quality/toplinecheck',
            //     component: () => import('@/views/rockpanel/toplinecheck/index.vue'),
            //     name: 'toplinecheck',
            //     meta: {
            //         title: '面漆缺陷检测',//菜单需要标题
            //         hidden: false,
            //         icon: "Picture"
            //     }
            // },
            //SPU管理
            // {
            //     path: '/product/spu',
            //     component: () => import('@/views/product/spu/index.vue'),
            //     name: 'Spu',
            //     meta: {
            //         title: 'SPU管理',//菜单需要标题
            //         hidden: false,
            //         icon: "User"
            //     }
            // },
            // //SKU管理
            // {
            //     path: '/product/sku',
            //     component: () => import('@/views/product/sku/index.vue'),
            //     name: 'Sku',
            //     meta: {
            //         title: 'SPU管理',//菜单需要标题
            //         hidden: false,
            //         icon: "User"
            //     }
            // },
        ]
    },
    {
        path: '/cp',
        component: () => import('@/layout/index.vue'),
        name: 'ChangePoint',
        meta: {
            title: '变化点管理',//菜单需要标题
            hidden: false,
            icon: "Warning",
        },
        redirect: '/cp/info',
        children: [
            {
                path: '/cp/info',
                component: () => import('@/views/changePoint/home/index.vue'),
                name: 'info',
                meta: {
                    title: '变化点管理',//菜单需要标题
                    hidden: false,
                    icon: "House"
                }
            },
            {
                path: '/cp/trace',
                component: () => import('@/views/changePoint/trace/index.vue'),
                name: 'Trace',
                meta: {
                    title: '追溯',//菜单需要标题
                    hidden: false,
                    icon: "Message"
                }
            },
            {
                path: '/cp/map',
                component: () => import('@/views/changePoint/map/index.vue'),
                name: 'Map',
                meta: {
                    title: '点位',//菜单需要标题
                    hidden: false,
                    icon: "Tools"
                }
            },
        ]

    },
    {
        path: '/data',
        component: () => import('@/layout/index.vue'),
        name: 'dataAnalyse',
        meta: {
            title: '数据分析',//菜单需要标题
            hidden: false,
            icon: "Monitor",
        },
        redirect: '/data/defectsAna',
        children: [
            {
                path: '/data/defectsAna',
                component: () => import('@/views/bigData/defectsAna/index.vue'),
                name: 'defectsAna',
                meta: {
                    title: '缺陷数据分析',//菜单需要标题
                    hidden: false,
                    icon: "Monitor"
                }
            },
            {
                path: '/data/eines',
                component: () => import('@/views/product/eines/index.vue'),
                name: 'eines',
                meta: {
                    title: 'Eines',//菜单需要标题
                    hidden: false,
                    icon: "Stopwatch"
                }
            },
        ]

    },
    {
        path: '/bodytrack',
        component: () => import('@/layout/index.vue'),
        name: 'bodytrack',
        meta: {
            title: '项目车跟踪',//菜单需要标题
            hidden: false,
            icon: "Location",
        },
        redirect: '/bodytrack/home',
        children: [
            {
                path: '/bodytrack/home',
                component: () => import('@/views/bodytrack/home/index.vue'),
                name: 'bodytrackhome',
                meta: {
                    title: 'Home',//菜单需要标题
                    hidden: false,
                    icon: "Guide"
                }
            },
            {
                path: '/bodytrack/top',
                component: () => import('@/views/bodytrack/top/index.vue'),
                name: 'bodytracktop',
                meta: {
                    title: 'Top',//菜单需要标题
                    hidden: false,
                    icon: "Guide"
                }
            },

        ]
    },
    {
        path: '/skid',
        component: () => import('@/layout/index.vue'),
        name: 'skid',
        meta: {
            title: '雪橇管理',//菜单需要标题
            hidden: false,
            icon: "Van",
        },
        redirect: '/skid/home',
        children: [
            {
                path: '/skid/home',
                component: () => import('@/views/skid/home/index.vue'),
                name: 'skidhome',
                meta: {
                    title: '雪橇一览表',//菜单需要标题
                    hidden: false,
                    icon: "List"
                }
            },
            {
                path: '/skid/history-clean',
                component: () => import('@/views/skid/history-clean/index.vue'),
                name: 'skidhistoryclean',
                meta: {
                    title: '清洁度历史',//菜单需要标题
                    hidden: false,
                    icon: "Brush"
                }
            },
            {
                path: '/skid/history-status',
                component: () => import('@/views/skid/history-status/index.vue'),
                name: 'skidhistorystatus',
                meta: {
                    title: '上下线历史',//菜单需要标题
                    hidden: false,
                    icon: "Switch"
                }
            },
            {
                path: '/skid/dashboard',
                component: () => import('@/views/skid/dashboard/index.vue'),
                name: 'skiddashboard',
                meta: {
                    title: '监控看板',//菜单需要标题
                    hidden: false,
                    icon: "Monitor"
                }
            },
        ]
    },
    {
        path: '/e5skid',
        component: () => import('@/layout/index.vue'),
        name: 'E5skid',
        meta: {
            title: 'E5SKID管理',//菜单需要标题
            hidden: false,
            icon: "Van",
        },
        redirect: '/e5skid/home',
        children: [
            {
                path: '/e5skid/home',
                component: () => import('@/views/e5skid/home/index.vue'),
                name: 'E5skidHome',
                meta: {
                    title: 'E5SKID主页',//菜单需要标题
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
        ]
    },
    {
        path: '/linedashboard',
        component: () => import('@/layout/index.vue'),
        name: 'LineDashboard',
        meta: {
            title: '实时看板',
            hidden: false,
            icon: "Monitor",
        },
        redirect: '/linedashboard/topbuffer1',
        children: [
            {
                path: '/linedashboard/topbuffer1',
                component: () => import('@/views/LineDashboard/top_buffer_1/home/index.vue'),
                name: 'top_buffer_1',
                meta: {
                    title: '1线储存线主页',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topbuffer2',
                component: () => import('@/views/LineDashboard/top_buffer_2/home/index.vue'),
                name: 'top_buffer_2',
                meta: {
                    title: '2线面漆储存线',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topbuffer3',
                component: () => import('@/views/LineDashboard/top_buffer_3/home/index.vue'),
                name: 'top_buffer_3',
                meta: {
                    title: '3线储存线主页',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topmainoven1',
                component: () => import('@/views/LineDashboard/top_main_oven_1/home/index.vue'),
                name: 'top_main_oven_1',
                meta: {
                    title: '1线喷漆室&烘房',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topmainoven2',
                component: () => import('@/views/LineDashboard/top_main_oven_2/home/index.vue'),
                name: 'top_main_oven_2',
                meta: {
                    title: '2线喷漆室&烘房',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topmainoven3',
                component: () => import('@/views/LineDashboard/top_main_oven_3/home/index.vue'),
                name: 'top_main_oven_3',
                meta: {
                    title: '3线喷漆室&烘房',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topcolor1',
                component: () => import('@/views/LineDashboard/top_color_1/home/index.vue'),
                name: 'top_color_1',
                meta: {
                    title: '1线面漆分色线',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topcolor2',
                component: () => import('@/views/LineDashboard/top_color_2/home/index.vue'),
                name: 'top_color_2',
                meta: {
                    title: '2线面漆分色线',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/topcolor3',
                component: () => import('@/views/LineDashboard/top_color_3/home/index.vue'),
                name: 'top_color_3',
                meta: {
                    title: '3线面漆分色线',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/wax',
                component: () => import('@/views/LineDashboard/wax/home/index.vue'),
                name: 'wax',
                meta: {
                    title: '注蜡黑车顶',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
            {
                path: '/linedashboard/pvcIn_sandingOut',
                component: () => import('@/views/LineDashboard/pvcIn_sandingOut/home/index.vue'),
                name: 'pvcIn_sandingOut',
                meta: {
                    title: 'PVC入口-打磨出口',
                    hidden: false,
                    icon: "HomeFilled"
                }
            },
        ]
    },

]
//异步路由
export const asyncRoute = [
    {
        path: '/acl',
        component: () => import('@/layout/index.vue'),
        name: 'Acl',
        meta: {
            title: '权限管理',//菜单需要标题
            hidden: false,
            icon: "Lock"
        },
        redirect: '/acl/user',
        children: [
            {
                path: '/acl/user',
                component: () => import('@/views/acl/user/index.vue'),
                name: 'User',
                meta: {
                    title: '用户管理',//菜单需要标题
                    hidden: false,
                    icon: "User"
                }
            },
            {
                path: '/acl/role',
                component: () => import('@/views/acl/role/index.vue'),
                name: 'Role',
                meta: {
                    title: '角色管理',//菜单需要标题
                    hidden: false,
                    icon: "UserFilled"
                }
            },
            {
                path: '/acl/permission',
                component: () => import('@/views/acl/permission/index.vue'),
                name: 'Permission',
                meta: {
                    title: '菜单管理',//菜单需要标题
                    hidden: false,
                    icon: "Menu"
                }
            },
        ]
    },
    {
        path: '/product',
        component: () => import('@/layout/index.vue'),
        name: 'Product',
        meta: {
            title: '商品管理',//菜单需要标题
            hidden: false,
            icon: "Goods"
        },
        redirect: '/product/trademark',
        children: [
            {
                path: '/product/trademark',
                component: () => import('@/views/product/trademark/index.vue'),
                name: 'Trademark',
                meta: {
                    title: '品牌管理',//菜单需要标题
                    hidden: false,
                    icon: "UserFilled"
                }
            },
            {
                path: '/product/attr',
                component: () => import('@/views/product/attr/index.vue'),
                name: 'Attr',
                meta: {
                    title: '属性管理',//菜单需要标题
                    hidden: false,
                    icon: "UserFilled"
                }
            },
            {
                path: '/product/spu',
                component: () => import('@/views/product/eines/index.vue'),
                name: 'Spu',
                meta: {
                    title: 'Eines',//菜单需要标题
                    hidden: false,
                    icon: "User"
                }
            },
            {
                path: '/product/sku',
                component: () => import('@/views/product/sku/index.vue'),
                name: 'Sku',
                meta: {
                    title: 'SKU管理',//菜单需要标题
                    hidden: false,
                    icon: "User"
                }
            },
        ]
    },
]
//任意路由
export const anyRoute = [{
    path: '/:pathMath(.*)*',
    redirect: '/404',
    name: 'Any',
    meta: {
        title: '任意路由',//菜单需要标题
        hidden: true,
        icon: "Male"
    }
},]