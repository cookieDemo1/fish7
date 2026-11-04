<template>
  <div class="video-page">
    <div ref="videoBoxRef" class="video-box">
      <!-- 摄像头视频区域，暂未对接接口，后续替换为视频流播放器 -->
      <div class="video-placeholder"></div>

      <!-- 全屏按钮 -->
      <span class="fullscreen-btn" @click="onFullScreen">
        <img src="@/assets/video/shexqp_icon@2x.png" alt="" />
      </span>

      <!-- 云台方向控制 -->
      <ul class="ptz">
        <template v-for="(dir, index) in ptzDirs" :key="index">
          <li
            v-if="dir"
            class="ptz-item"
            @mousedown.prevent="handlePtzDown(dir)"
            @mouseup="handlePtzUp(dir)"
            @mouseleave="handlePtzUp(dir)"
            @touchstart.prevent="handlePtzDown(dir)"
            @touchend="handlePtzUp(dir)"
          >
            <img :src="dir.icon" alt="" />
          </li>
          <li v-else class="ptz-item empty"></li>
        </template>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
  import shangfxIcon from '@/assets/video/shangfx_icon@2x.png'
  import xiafxIcon from '@/assets/video/xiafx_icon@2x.png'
  import zuofxIcon from '@/assets/video/zuofx_icon@2x.png'
  import youfxIcon from '@/assets/video/youfx_icon@2x.png'
  import zuosfxIcon from '@/assets/video/zuosfx_icon@2x.png'
  import yousfxIcon from '@/assets/video/yousfx_icon@2x.png'
  import zuoxfxIcon from '@/assets/video/zuoxfx_icon@2x.png'
  import youxfxIcon from '@/assets/video/youxfx_icon@2x.png'

  const videoBoxRef = ref<HTMLElement>()

  // 云台方向 3x3 布局，中间为空
  const ptzDirs = [
    { key: 'upleft', icon: zuosfxIcon },
    { key: 'up', icon: shangfxIcon },
    { key: 'upright', icon: yousfxIcon },
    { key: 'left', icon: zuofxIcon },
    null,
    { key: 'right', icon: youfxIcon },
    { key: 'downleft', icon: zuoxfxIcon },
    { key: 'down', icon: xiafxIcon },
    { key: 'downright', icon: youxfxIcon }
  ]

  // 云台控制：按下开始，松开停止
  // TODO: 对接摄像头云台控制接口
  const handlePtzDown = (dir) => {
    console.log('ptz start', dir.key)
  }

  const handlePtzUp = (dir) => {
    console.log('ptz stop', dir.key)
  }

  const onFullScreen = () => {
    const element = videoBoxRef.value
    if (!element) return
    if (!document.fullscreenElement) {
      element.requestFullscreen && element.requestFullscreen()
    } else {
      document.exitFullscreen && document.exitFullscreen()
    }
  }
</script>

<style lang="less" scoped>
  .video-page {
    height: 100%;

    .video-box {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 16px;
      overflow: hidden;
      background-color: #000;

      .video-placeholder {
        width: 100%;
        height: 100%;
        background-color: #000;
      }

      .fullscreen-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        cursor: pointer;

        img {
          width: 44px;
          height: 44px;
        }
      }

      .ptz {
        position: absolute;
        right: 24px;
        bottom: 24px;
        display: grid;
        grid-template-columns: repeat(3, 56px);
        grid-template-rows: repeat(3, 56px);
        gap: 4px;
        margin: 0;
        padding: 0;

        .ptz-item {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(255, 255, 255, 0.25);
          border-radius: 4px;
          cursor: pointer;

          &:active {
            background-color: rgba(255, 255, 255, 0.45);
          }

          img {
            width: 28px;
            height: 28px;
          }

          &.empty {
            background-color: transparent;
            cursor: default;
          }
        }
      }
    }
  }
</style>
