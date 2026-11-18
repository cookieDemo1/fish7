<template>
  <header class="topbar">
    <!-- 中间弧形标题 -->
    <div class="top-arc" aria-hidden="true">
      <img class="top-arc-bg" src="@/assets/newui/image/navigation-title-background.png" alt="" />
      <div class="brand-title">智慧养鱼</div>
    </div>

    <!-- 左侧时钟 -->
    <div class="clock">
      <img src="@/assets/newui/svg/icon-clock.svg" alt="" aria-hidden="true" />
      <span class="num">{{ nowText }}</span>
    </div>

    <!-- 中部导航：左3个 + 右3个（所有页面常驻显示） -->
    <nav class="nav-mid">
      <button
        v-for="item in leftRoutes"
        :key="item.path"
        class="nav-btn"
        :class="{ active: isActive(item.path) }"
        @click="handleNavClick(item)"
      >
        <img class="nav-icon" :src="navIcons[String(item.name)]" alt="" aria-hidden="true" />
        {{ navLabels[String(item.name)] }}
        <span v-if="isActive(item.path)" class="active-edge" aria-hidden="true" />
      </button>

      <div class="nav-spacer" aria-hidden="true" />

      <button
        v-for="item in rightRoutes"
        :key="item.path"
        class="nav-btn"
        :class="{ active: isActive(item.path) }"
        @click="handleNavClick(item)"
      >
        <img class="nav-icon" :src="navIcons[String(item.name)]" alt="" aria-hidden="true" />
        {{ navLabels[String(item.name)] }}
        <span v-if="isActive(item.path)" class="active-edge" aria-hidden="true" />
      </button>

      <button class="nav-btn" :class="{ active: actions.showCode }" @click="handleInnerCode">
        <img class="nav-icon" src="@/assets/newui/svg/icon-mini-program.svg" alt="" aria-hidden="true" />
        小程序
        <span v-if="actions.showCode" class="active-edge" aria-hidden="true" />
      </button>
    </nav>

    <!-- 右侧工具按钮 -->
    <div class="nav-right">
      <button class="util-btn" :aria-label="isFullscreen ? '退出全屏' : '全屏'" @click="onFullScreen">
        <img :src="isFullscreen ? exitFullscreenIcon : fullscreenIcon" alt="" aria-hidden="true" />
      </button>
      <button class="util-btn" aria-label="刷新" @click="onRefresh">
        <img src="@/assets/newui/svg/icon-refresh.svg" alt="" aria-hidden="true" />
      </button>
    </div>
  </header>

  <modal-code v-model="actions.showCode" @callback="actions.showCode = false"></modal-code>
</template>

<script setup lang="ts">
  import fullscreenIcon from '@/assets/newui/svg/icon-fullscreen.svg'
  import exitFullscreenIcon from '@/assets/newui/svg/icon-exit-fullscreen.svg'
  import homeIcon from '@/assets/newui/svg/icon-home.svg'
  import dataIcon from '@/assets/newui/svg/icon-data.svg'
  import videoIcon from '@/assets/newui/svg/icon-video.svg'
  import autoIcon from '@/assets/newui/svg/icon-automation.svg'
  import holdIcon from '@/assets/newui/svg/icon-contact-mode.svg'
  import { asyncRoutes } from '@/config/router.config'

  const { radom, setRadom } = store.useRefreshStore()
  const routes = [...asyncRoutes[0].children].filter((item) => item.meta.menu)

  // demo 布局：左侧 首页/数据/视频，右侧 自动化/常开常闭
  const leftRoutes = routes.slice(0, 3)
  const rightRoutes = routes.slice(3)

  const navIcons: Record<string, string> = {
    home: homeIcon,
    data: dataIcon,
    video: videoIcon,
    automation: autoIcon,
    always: holdIcon
  }

  const navLabels: Record<string, string> = {
    home: '首页',
    data: '数据',
    video: '视频',
    automation: '自动化',
    always: '常开常闭'
  }

  const { actions } = use.useActions(['code'])
  const activeRoute = ref('')
  const route = useRoute()
  const router = useRouter()
  watch(
    route,
    () => {
      activeRoute.value = route.path
    },
    { immediate: true }
  )

  // 子页面也高亮所属模块 tab（如 /automation/add、/childtask/manage 高亮「自动化」）
  const isActive = (path: string) => {
    if (activeRoute.value === path) return true
    if (path === '/automation') {
      return activeRoute.value.startsWith('/automation') || activeRoute.value.startsWith('/childtask')
    }
    return activeRoute.value.startsWith(path + '/')
  }

  const handleNavClick = (item: any) => {
    router.push(item.path)
  }

  const handleInnerCode = () => {
    actions.handleCode()
  }

  // 时钟
  const now = ref(new Date())
  const nowText = computed(() => {
    const d = now.value
    const pad = (n: number) => String(n).padStart(2, '0')
    return (
      `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ` +
      `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    )
  })

  let clockTimer: any
  onMounted(() => {
    clockTimer = setInterval(() => {
      now.value = new Date()
    }, 1000)
  })

  onBeforeUnmount(() => {
    clearInterval(clockTimer)
  })

  // 全屏
  const isFullscreen = ref(false)
  const onFullScreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.call(document.documentElement)
      } else {
        document.exitFullscreen?.call(document)
      }
    } catch (e) {
      // ignore
    }
  }

  const handleFullscreenChange = () => {
    isFullscreen.value = !!document.fullscreenElement
  }

  onMounted(() => {
    document.addEventListener('fullscreenchange', handleFullscreenChange)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
  })

  const onRefresh = () => {
    setRadom()
  }
</script>

<style lang="less" scoped>
  .topbar {
    position: relative;
    height: 68px;
    flex: 0 0 68px;
    display: flex;
    align-items: center;
    gap: 16px;
    z-index: 2;
    margin-top: 18px;
    padding: 0 44px; // 与 demo 一致：TabBar 距两边 44px
  }

  .top-arc {
    position: absolute;
    left: 50%;
    top: -18px;
    width: 660px;
    height: 108px;
    transform: translateX(-50%);
    overflow: hidden;
    pointer-events: none;
  }

  .top-arc-bg {
    position: absolute;
    left: -175px;
    top: 0;
    width: 1010px;
    height: auto;
    max-width: none;
  }

  .brand-title {
    position: absolute;
    left: 234px;
    top: 27.5px;
    padding: 0 24px;
    font-size: 34px;
    font-weight: 800;
    letter-spacing: 2px;
    white-space: nowrap;
    background: linear-gradient(0deg, #80dfff, #fff 50%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 0 11px rgba(30, 144, 255, 0.35));
  }

  .clock {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 280px;
    flex: 0 0 280px;
    color: var(--ink-2);
    font-size: 19px;
    letter-spacing: 0.2px;
    white-space: nowrap;

    img {
      width: 20px;
      height: 20px;
      flex: 0 0 20px;
    }

    .num {
      font-variant-numeric: tabular-nums;
    }
  }

  .nav-mid {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .nav-spacer {
    flex: 1 1 auto;
    height: 7px;
  }

  .nav-btn,
  .util-btn {
    --button-border: var(--nav-border);
    --button-border-width: 1px;
    position: relative;
    height: 62px;
    border-radius: 18px;
    background: var(--nav-bg);
    box-shadow: var(--nav-shadow);
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    font-size: 21px;
    font-weight: 400;
    color: var(--nav-ink);
    border: none;
    cursor: pointer;
    font-family: inherit;
    transition: none;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: var(--button-border-width);
      background: var(--button-border);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
    }

    &:hover {
      background: var(--nav-active-bg);
      box-shadow: var(--nav-active-shadow);
    }

    &.active {
      --button-border: var(--nav-active-border);
      --button-border-width: 1.2px;
      background: var(--nav-active-bg);
      box-shadow: var(--nav-active-shadow);
      color: var(--title-ink);
      font-weight: 600;
    }
  }

  .nav-btn {
    padding: 0 20px; // 宽度随内容自适应，左右 padding 固定
    gap: 8px;
    white-space: nowrap;
  }

  .nav-icon {
    width: 24px;
    height: 24px;
    flex: 0 0 24px;
    object-fit: contain;
  }

  .active-edge {
    position: absolute;
    left: 0;
    top: 15px;
    width: 2px;
    height: 32px;
    border-radius: 1px;
    background: linear-gradient(90deg, rgba(191, 225, 255, 0), rgba(230, 243, 255, 0.8), rgba(191, 225, 255, 0));
    box-shadow: 0 0 8px rgba(111, 183, 255, 0.6);
  }

  .nav-right {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 16px;
    width: 230px;
    flex: 0 0 230px;
  }

  .util-btn {
    width: 80px;
    padding: 0;

    img {
      width: 28px;
      height: 28px;
      object-fit: contain;
    }
  }
</style>
