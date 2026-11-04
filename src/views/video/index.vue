<template>
  <div class="video-page">
    <div ref="videoBoxRef" class="video-box">
      <!-- 多路流时显示切换按钮 -->
      <ul v-if="playList.length > 1" class="stream-tabs">
        <li
          v-for="(stream, index) in playList"
          :key="index"
          class="stream-tab"
          :class="{ active: index === activeStreamIndex }"
          @click="switchStream(index)"
        >
          {{ stream.name || `摄像头${index + 1}` }}
        </li>
      </ul>

      <!-- 摄像头视频播放器 -->
      <video ref="videoRef" class="video-player"></video>

      <div v-if="playError" class="video-error">{{ $t('Play failed') }}</div>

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
  import mpegts from 'mpegts.js'

  import shangfxIcon from '@/assets/video/shangfx_icon@2x.png'
  import xiafxIcon from '@/assets/video/xiafx_icon@2x.png'
  import zuofxIcon from '@/assets/video/zuofx_icon@2x.png'
  import youfxIcon from '@/assets/video/youfx_icon@2x.png'
  import zuosfxIcon from '@/assets/video/zuosfx_icon@2x.png'
  import yousfxIcon from '@/assets/video/yousfx_icon@2x.png'
  import zuoxfxIcon from '@/assets/video/zuoxfx_icon@2x.png'
  import youxfxIcon from '@/assets/video/youxfx_icon@2x.png'

  const videoBoxRef = ref<HTMLElement>()
  const videoRef = ref<HTMLVideoElement>()

  // 视频流列表
  const playList = ref<any[]>([])
  const activeStreamIndex = ref(0)
  const playError = ref(false)

  let player: mpegts.Player | null = null

  const getPlayList = async () => {
    const res = await api.getCameraPlayList()
    if (res.code === 200) {
      playList.value = res.data || []
      createPlayer()
    }
  }

  // 创建播放器播放当前选中的流
  const createPlayer = () => {
    const stream = playList.value[activeStreamIndex.value]
    if (!stream?.url || !videoRef.value) return

    destroyPlayer()

    if (!mpegts.getFeatureList().mseLivePlayback) {
      playError.value = true
      return
    }

    player = mpegts.createPlayer(
      {
        type: 'flv',
        isLive: true,
        url: stream.url
      },
      {
        enableWorker: false,
        enableStashBuffer: false, // 直播流关闭缓冲，降低延迟
        stashInitialSize: 128,
        lazyLoad: false,
        autoCleanupSourceBuffer: true
      }
    )
    player.attachMediaElement(videoRef.value)
    player.on(mpegts.Events.ERROR, (errType, errDetail) => {
      console.error('mpegts error', errType, errDetail)
      playError.value = true
    })
    player.load()
    player.play()
  }

  const destroyPlayer = () => {
    if (player) {
      player.pause()
      player.unload()
      player.detachMediaElement()
      player.destroy()
      player = null
    }
  }

  // 切换视频流
  const switchStream = (index: number) => {
    if (index === activeStreamIndex.value) return
    activeStreamIndex.value = index
    playError.value = false
    createPlayer()
  }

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

  // 云台控制指令：上1 左上2 右上3 下4 左下5 右下6 左7 右8 聚焦+9 聚焦-10
  const PTZ_TYPE: Record<string, number> = {
    up: 1,
    upleft: 2,
    upright: 3,
    down: 4,
    downleft: 5,
    downright: 6,
    left: 7,
    right: 8
  }

  // 云台控制：按下发送方向指令
  // TODO: 接口暂无停止指令，如需持续转动需后端补充 start/stop 协议
  const handlePtzDown = async (dir) => {
    const stream = playList.value[activeStreamIndex.value]
    if (!stream?.mainId) return
    try {
      await api.postCameraControl({ mainId: stream.mainId, type: PTZ_TYPE[dir.key] })
    } catch (e) {
      console.error('ptz control error', e)
    }
  }

  const handlePtzUp = (dir) => {
    // 预留：停止指令
  }

  onMounted(() => {
    getPlayList()
  })

  onBeforeUnmount(() => {
    destroyPlayer()
  })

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

      .video-player {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .video-error {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: #9ea0a6;
        font-size: 16px;
      }

      .stream-tabs {
        position: absolute;
        top: 16px;
        left: 16px;
        z-index: 2;
        display: flex;
        margin: 0;
        padding: 0;

        .stream-tab {
          padding: 6px 16px;
          font-size: 14px;
          color: #dae4e5;
          background-color: rgba(255, 255, 255, 0.25);
          border-radius: 16px;
          cursor: pointer;

          & + .stream-tab {
            margin-left: 8px;
          }

          &.active {
            color: #0c0c0c;
            background-color: #00e4fb;
            font-weight: bold;
          }
        }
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
