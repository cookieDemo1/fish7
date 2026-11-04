<template>
  <header class="header-bar">
    <div class="logo">
      <!-- <img src="@/assets/top_img@2x.png" class="bg-img" alt="logo" /> -->
      <img src="@/assets/logo_img@2x.png" class="logo-img" alt="logo" />
      <span class="nav-text">{{ $t('Smart Fish Farming') }}</span>
    </div>
    <div class="header">
      <!-- 21 寸：首页/数据/视频直接显示，其余放入更多下拉 -->
      <template v-if="route.meta.menu">
        <ul class="nav">
          <li
            v-for="item in firstRoutes"
            :key="item.path"
            class="nav-item"
            :class="{ active: item.path === activeRoute }"
            @click="router.push(item.path)"
          >
            <img
              class="route-icon"
              :src="item.path === activeRoute ? (item.meta.active as string) : (item.meta.normal as string)"
            />

            <span>{{ $t(item.meta.title as string) }}</span>
          </li>

          <template v-if="secondRoutes.length > 0">
            <li class="nav-item more" :class="{ active: moreActive }" @click="handleMore">
              <img class="route-icon" :src="moreActive ? activeMoreIcon : normalMoreIcon" />
              <span>{{ $t('More') }}</span>
            </li>
          </template>
        </ul>
      </template>
      <!-- 其他页面显示返回 -->
      <template v-else>
        <div class="back" @click="handleBack()">
          <img src="@/assets/return_button@2x.png" class="back-icon" alt="" />
          <span class="back-text">{{ text }}</span>
        </div>
      </template>
      <!-- 右侧的全屏和中英文切换按钮 -->
      <div class="info">
        <ul class="nav" style="margin-right: 30px">
          <li class="nav-item" :class="{ active: actions.showCode }" @click="handleInnerCode()">
            <img class="route-icon" :src="actions.showCode ? activeMiniIcon : normalMiniIcon" />
            <span>{{ $t('Mini Program') }}</span>
          </li>
        </ul>
        <div ref="timeRef" class="time"></div>
        <span class="icon-wrap" @click="onLang">
          <img
            v-if="LANG !== 'zh'"
            :src="lang == 'zh' ? zhIcon : enIcon"
            alt=""
            class="icon lang"
          />
        </span>
        <span class="icon-wrap" @click="onFullScreen">
          <img
            :src="fullscreen ? fullscreenIcon : nomralscreenIcon"
            alt=""
            class="icon full-screen"
          />
        </span>
        <span class="icon-wrap" @click="onRefresh">
          <img src="@/assets/refe_button@2x.png" alt="" class="icon refresh" />
        </span>
      </div>
    </div>
  </header>

  <teleport to="body">
    <ul v-if="actions.showMore" class="sub-nav">
      <li
        v-for="item in secondRoutes"
        :key="item.path"
        class="sub-nav-item"
        :class="{ active: item.path === activeRoute }"
        @click="handleSceondRoute(item.path)"
      >
        <img
          class="route-icon"
          :src="item.path === activeRoute ? (item.meta.active as string) : (item.meta.normal as string)"
        />
        <span class="sub-nav-title">{{ $t(item.meta.title as string) }}</span>

        <img
          v-if="item.path === activeRoute"
          src="@/assets/xuanzh_icon@2x.png"
          class="active-icon"
          alt=""
        />
      </li>
    </ul>
  </teleport>

  <modal-code v-model="actions.showCode" @callback="actions.showCode = false"></modal-code>
</template>

<script setup lang="ts">
  import fullscreenIcon from '@/assets/exfuscreen_button@2x.png'
  import nomralscreenIcon from '@/assets/fuscreen_button@2x.png'

  import normalMiniIcon from '@/assets/button_xiaocx_nor@2x.png'
  import activeMiniIcon from '@/assets/button_xiaocx_click@2x.png'

  import normalMoreIcon from '@/assets/button_more_nor@2x.png'
  import activeMoreIcon from '@/assets/button_more_click@2x.png'

  import zhIcon from '@/assets/zh@2x.png'
  import enIcon from '@/assets/en@2x.png'
  import { asyncRoutes } from '@/config/router.config'

  const LANG = import.meta.env.VITE_APP_LANG as string

  const moreActive = ref(false)

  const { lang, setLang, isZh } = use.useLang()

  const onLang = () => {
    setLang(lang === 'zh' ? 'en' : 'zh')
  }

  const { radom, setRadom } = store.useRefreshStore()
  const routes = [...asyncRoutes[0].children].filter((item) => item.meta.menu)

  // 首页、数据、视频直接显示，其余放入更多
  const firstRoutes = routes.slice(0, 3)
  const secondRoutes = routes.slice(3)

  const { actions } = use.useActions(['code', 'more'])

  const activeRoute = ref('')
  const route = useRoute()
  const router = useRouter()
  const text = ref('')

  const fullscreen = ref(!!document.fullscreenElement)
  watch(
    route,
    () => {
      activeRoute.value = route.path
      text.value = (route.meta.text as string) || ''
      moreActive.value = secondRoutes.findIndex((item) => item.path === route.path) > -1
    },
    {
      immediate: true
    }
  )

  const handleBack = () => {
    router.go(-1)
  }

  const timeRef = ref()
  let intervalId
  onMounted(() => {
    intervalId = setInterval(() => {
      const now = new Date()
      const year = now.getFullYear()
      const month = (now.getMonth() + 1).toString().padStart(2, '0')
      const date = now.getDate().toString().padStart(2, '0')
      const hour = now.getHours().toString().padStart(2, '0')
      const minute = now.getMinutes().toString().padStart(2, '0')
      const second = now.getSeconds().toString().padStart(2, '0')
      const timeStr = `${year}-${month}-${date} ${hour}:${minute}:${second}`
      timeRef.value.innerHTML = timeStr
    }, 1000)
  })

  onBeforeUnmount(() => {
    clearInterval(intervalId)
  })

  const onFullScreen = () => {
    if (!document.fullscreenElement) {
      // 如果不在全屏状态，则进入全屏
      const element = document.documentElement // 整个页面
      if (element.requestFullscreen) {
        element.requestFullscreen()
        fullscreen.value = true
      }
    } else {
      // 如果已经在全屏状态，则退出全屏
      if (document.exitFullscreen) {
        document.exitFullscreen()
        fullscreen.value = false
      }
    }
  }

  const onRefresh = () => {
    setRadom()
  }

  const handleInnerCode = () => {
    actions.handleCode()
  }

  const handleSceondRoute = (path) => {
    router.push(path)
    actions.showMore = false
  }

  const handleMore = (e) => {
    e.stopPropagation()
    e.stopImmediatePropagation()
    actions.showMore = true
  }

  const globalClick = (event) => {
    if (actions.showMore === true) {
      actions.showMore = false
    }
  }

  // 路由弹出框点击其他的时候，关闭路由弹出框
  onMounted(() => {
    document.getElementById('app').addEventListener('click', globalClick)
  })

  onUnmounted(() => {
    document.getElementById('app').removeEventListener('click', globalClick)
  })
</script>

<style lang="less" scoped>
  .header-bar {
    height: 100px;
    padding: 0 36px;
    position: relative;

    .logo {
      width: 765px;
      height: 100%;
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      background-image: url('../assets/top_img@2x.png');
      background-size: 100% 100%;
      background-repeat: no-repeat;
      display: flex;
      align-items: center;
      justify-content: center;

      .logo-img {
        width: 46px;
        height: 48px;
      }

      .nav-text {
        font-size: 32px;
        color: #dae4e5;
        font-weight: 500;
        margin-left: 15px;
      }
    }
    .header {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .info {
        height: 100%;
        display: flex;
        align-items: center;
        .icon-wrap {
          margin-left: 24px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 100%;
        }
        .icon {
          width: 76px;
          height: 68px;
        }
        .time {
          font-size: 22px;
          color: #9ea0a6;
        }
      }

      .nav {
        position: relative;
        z-index: 999;
        display: flex;
        margin: 0;
        padding: 0;
        height: 100%;
        .nav-item {
          height: 100%;
          &.active > span {
            font-weight: bold;
            color: @primaryColor;
          }
          display: flex;
          align-items: center;
          font-size: 26px;
          .route-icon {
            width: 70px;
            height: 70px;
            margin-right: 12px;
          }
        }
        .nav-item + .nav-item {
          margin-left: 24px;
        }
      }

      .back {
        display: flex;
        align-items: center;
        .back-icon {
          width: 60px;
          height: 60px;
        }
        .back-text {
          font-size: 24px;
          margin-left: 10px;
        }
      }
    }
  }

  .sub-nav {
    position: absolute;
    top: 101px;
    left: 524px;
    width: 460px;
    max-height: 480px;
    background-color: #353e51;
    border-radius: 8px;
    overflow: auto;

    .sub-nav-item {
      height: 100px;
      padding: 24px 32px;
      position: relative;

      display: flex;
      align-items: center;
      font-size: 24px;
      .route-icon {
        width: 56px;
        height: 56px;
        margin-right: 12px;
      }

      .sub-nav-title {
        padding-right: 64px;
        word-wrap: break-word;
        word-break: break-all; /* 任意字符处换行，包括单词中间 */
        white-space: normal; /* 默认值，按单词换行 */
      }

      &.active {
        color: #00e4f8;
      }

      .active-icon {
        position: absolute;
        top: 50%;
        right: 32px;
        transform: translateY(-50%);
        width: 30px;
        height: 30px;
      }
    }
  }
</style>
