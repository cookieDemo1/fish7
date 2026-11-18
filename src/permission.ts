import router from './router'
import NProgress from 'nprogress'
import '@/style/nprogress.less'
import i18n from '@/i18n'

// const loginRoutePath = '/login'

NProgress.configure({ showSpinner: false }) // 配置进度

router.beforeEach((to, from, next) => {
  NProgress.start()
  next()
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = i18n.global.t(String(to.meta.title))
  }

  NProgress.done() // 完成进度条
})
