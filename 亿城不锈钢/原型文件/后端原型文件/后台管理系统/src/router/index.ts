import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/index.vue'),
      meta: { public: true }
    },
    {
      path: '/',
      name: 'layout',
      component: () => import('@/views/layout/index.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/dashboard/index.vue'),
          meta: { title: '数据概览', icon: 'DataLine' }
        },
        {
          path: 'product',
          name: 'product',
          component: () => import('@/views/product/index.vue'),
          meta: { title: '产品管理', icon: 'Goods' }
        },
        {
          path: 'product/add',
          name: 'product-add',
          component: () => import('@/views/product/edit.vue'),
          meta: { title: '添加产品', hidden: true }
        },
        {
          path: 'product/edit/:id',
          name: 'product-edit',
          component: () => import('@/views/product/edit.vue'),
          meta: { title: '编辑产品', hidden: true }
        },
        {
          path: 'category',
          name: 'category',
          component: () => import('@/views/category/index.vue'),
          meta: { title: '分类管理', icon: 'FolderOpened' }
        },
        {
          path: 'stock',
          name: 'stock',
          component: () => import('@/views/stock/index.vue'),
          meta: { title: '现货库存', icon: 'Box' }
        },
        {
          path: 'inquiry',
          name: 'inquiry',
          component: () => import('@/views/inquiry/index.vue'),
          meta: { title: '询价单管理', icon: 'ChatDotRound' }
        },
        {
          path: 'process',
          name: 'process',
          component: () => import('@/views/process/index.vue'),
          meta: { title: '加工单管理', icon: 'Tools' }
        },
        {
          path: 'banner',
          name: 'banner',
          component: () => import('@/views/banner/index.vue'),
          meta: { title: '轮播图管理', icon: 'Picture' }
        },
        {
          path: 'message',
          name: 'message',
          component: () => import('@/views/message/index.vue'),
          meta: { title: '留言管理', icon: 'Message' }
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/settings/index.vue'),
          meta: { title: '系统设置', icon: 'Setting' }
        }
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.public) {
    next()
  } else if (!userStore.token) {
    next('/login')
  } else {
    next()
  }
})

export default router
