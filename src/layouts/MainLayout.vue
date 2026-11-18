<template>
  <section class="main-layout" :class="mode">
    <template v-if="mode === 'inch10'">
      <header-bar-inch10></header-bar-inch10>
    </template>
    <template v-else-if="mode === 'inch21'">
      <header-bar-inch21></header-bar-inch21>
    </template>
    <template v-else>
      <HeaderBar></HeaderBar>
    </template>

    <!-- 21寸非菜单页：topbar 下方的独立返回栏 -->
    <div v-if="mode === 'inch21' && !route.meta.menu" class="back-bar" @click="handleBack">
      <img src="@/assets/newui/svg/icon-back.svg" class="back-icon" alt="" />
      <span class="back-text">{{ backText }}</span>
    </div>

    <main class="main" :class="{ padding: isHome }">
      <router-view />
    </main>
  </section>
</template>

<script setup lang="ts">
  import HeaderBar from './HeaderBar.vue'
  import HeaderBarInch10 from './HeaderBarInch10.vue'
  import HeaderBarInch21 from './HeaderBarInch21.vue'

  const mode = import.meta.env.MODE

  const route = useRoute()
  const router = useRouter()
  const isHome = ref(false)
  const backText = ref('')
  watch(
    route,
    () => {
      isHome.value = route.path === '/home'
      backText.value = (route.meta.text as string) || (route.meta.title as string) || ''
    },
    {
      immediate: true
    }
  )

  const handleBack = () => {
    router.go(-1)
  }
</script>

<style scoped lang="less">
  .main-layout {
    z-index: 0;
    position: relative;
    // width: 1024px;
    // height: 600px;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;

    .header {
      z-index: 1000;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 60px;

      .content {
        height: 100%;
        padding: 0 20px;
      }
    }

    .header-placeholder {
      height: 60px;
    }

    .main {
      position: relative;
      flex: 1;
      overflow-x: hidden;
      overflow-y: auto;
      padding: 12px 24px;

      &.padding {
        padding: 12px 0 25px 0;
      }
    }

    // 21寸新主题：水族馆背景图 + 深色渐变遮罩
    &.inch21 {
      background:
        url('../assets/newui/image/aquarium-background.png') center / cover no-repeat,
        linear-gradient(180deg, #212c3b, #202635);

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(32, 38, 53, 0.3), rgba(24, 29, 41, 0.3));
        pointer-events: none;
        z-index: 0;
      }

      .main {
        z-index: 1;
        margin-top: 22px; // topbar 与面板之间的间距（容纳弧形标题下沿）
        padding: 0 44px 34px;
        &.padding {
          padding: 0 44px 34px;
        }
      }

      // 非菜单页返回栏：topbar 与内容之间
      .back-bar {
        z-index: 1;
        margin-top: 10px;
        padding: 0 44px;
        display: flex;
        align-items: center;
        cursor: pointer;
        flex: 0 0 auto;

        .back-icon {
          width: 48px;
          height: 48px;
          padding: 8px;
          box-sizing: border-box;
          border-radius: 50%;
          background: #2e9bff; // 蓝底圆圈
        }

        .back-text {
          font-size: 24px;
          margin-left: 6px;
          color: var(--ink);
          white-space: nowrap;
        }
      }

      // 有返回栏时内容区不再保留顶部大间距，仅留小间距
      .back-bar + .main {
        margin-top: 10px;
      }
    }
  }
</style>
