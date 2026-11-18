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

      <!-- jessibuca 播放器挂载点（内部播放器 DOM 由本组件手动管理，避免影响 Vue 节点树） -->
      <div ref="playerRef" class="video-player"></div>

      <!-- 全屏按钮：非全屏显示放大，全屏中显示缩小 -->
      <span class="fullscreen-btn" @click="onFullScreen">
        <img :src="isFullscreen ? shrinkIcon : expandIcon" alt="" />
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
  import expandIcon from '@/assets/video/shexqp_icon@2x.png'
  import shrinkIcon from '@/assets/video/shexsj_icon@2x.png'

  import shangfxIcon from '@/assets/video/shangfx_icon@2x.png'
  import xiafxIcon from '@/assets/video/xiafx_icon@2x.png'
  import zuofxIcon from '@/assets/video/zuofx_icon@2x.png'
  import youfxIcon from '@/assets/video/youfx_icon@2x.png'
  import zuosfxIcon from '@/assets/video/zuosfx_icon@2x.png'
  import yousfxIcon from '@/assets/video/yousfx_icon@2x.png'
  import zuoxfxIcon from '@/assets/video/zuoxfx_icon@2x.png'
  import youxfxIcon from '@/assets/video/youxfx_icon@2x.png'

  const videoBoxRef = ref<HTMLElement>()
  const playerRef = ref<HTMLElement>()

  // 视频流列表
  const playList = ref<any[]>([])
  const activeStreamIndex = ref(0)

  let player: Jessibuca | null = null
  let retryCount = 0
  let retryTimer: number | null = null
  const MAX_RETRY = 3
  const RETRY_DELAY = 3000

  const getPlayList = async () => {
    const res = await api.getCameraPlayList()
    if (res.code === 200) {
      playList.value = res.data || []
    }
    play()
  }

  const getStreamUrl = () => {
    const stream = playList.value[activeStreamIndex.value]
    if (!stream?.url) return ''
    // 与小程序端保持一致：wss:// 转成 https:// 用 HTTP-FLV 播放。
    // 原因：1) 流媒体按需拉流由 http-flv 请求触发，wss 会话不触发，会出现 wss 收不到数据的情况；
    //      2) http-flv 比 websocket 更稳定
    return stream.url.replace(/^wss/, 'https')
  }

  // jessibuca 会直接操作 container 的 DOM，不能直接传 Vue 管理的节点，
  // 否则路由切换卸载时会报 parentNode null，这里手动创建独立的挂载 div
  let playerContainer: HTMLDivElement | null = null

  const initPlayer = () => {
    destroyPlayer()
    if (!playerRef.value) return

    playerContainer = document.createElement('div')
    playerContainer.style.width = '100%'
    playerContainer.style.height = '100%'
    playerRef.value.appendChild(playerContainer)

    player = new Jessibuca({
      container: playerContainer,
      videoBuffer: 0.2,
      isResize: false,
      hasAudio: false,
      text: '',
      isFlv: true,
      backgroundLoading: '#000',
      loadingText: '加载中',
      decoder: '/decoder.js',
      supportDblclickFullscreen: false,
      useMSE: true,
      useWCS: true,
      debugger: false,
      showBandwidth: false,
      isNotMute: false,
      operateBtns: {
        fullscreen: false,
        screenshot: false,
        play: false,
        audio: false
      },
      timeout: 10,
      useOffscreen: false,
      rotate: 0,
      scale: 0
    })

    player.on('error', (err) => {
      console.error('jessibuca error', err)
      // 播放出错自动重试（流可能暂时断开，等流恢复后自动接上）
      if (retryCount < MAX_RETRY) {
        retryCount++
        retryTimer = window.setTimeout(() => {
          play()
        }, RETRY_DELAY)
      }
    })
  }

  const play = () => {
    const url = getStreamUrl()
    if (!url) return
    clearRetryTimer()
    destroyPlayer()
    initPlayer()
    player?.play(url)
  }

  // 切换视频流
  const switchStream = (index: number) => {
    if (index === activeStreamIndex.value) return
    activeStreamIndex.value = index
    retryCount = 0
    play()
  }

  const clearRetryTimer = () => {
    if (retryTimer !== null) {
      clearTimeout(retryTimer)
      retryTimer = null
    }
  }

  const destroyPlayer = () => {
    if (player) {
      try {
        player.close()
        player.destroy()
      } catch (e) {
        console.error('jessibuca destroy error', e)
      }
      player = null
    }
    if (playerContainer) {
      try {
        playerContainer.remove()
      } catch (e) {
        // ignore
      }
      playerContainer = null
    }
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
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
    clearRetryTimer()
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

  // 跟踪全屏状态（含 ESC 退出），切换放大/缩小图标
  const isFullscreen = ref(false)
  const handleFullscreenChange = () => {
    isFullscreen.value = !!document.fullscreenElement
  }

  onMounted(() => {
    document.addEventListener('fullscreenchange', handleFullscreenChange)
  })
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
      }

      .stream-tabs {
        position: absolute;
        top: 16px;
        left: 16px;
        z-index: 2;
        display: flex;
        margin: 0;
        padding: 0;

        // 10 寸屏规格：高 52px，最小宽 70px、最大宽 200px，字号 18px，文字超长省略
        .stream-tab {
          height: 52px;
          min-width: 70px;
          max-width: 200px;
          padding: 0 16px;
          box-sizing: border-box;
          font-size: 18px;
          line-height: 52px;
          color: #dae4e5;
          background-color: rgba(0, 0, 0, 0.4);
          border-radius: 26px;
          cursor: pointer;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;

          & + .stream-tab {
            margin-left: 8px;
          }

          &.active {
            color: #0c0c0c;
            background-color: #45b1ff;
            font-weight: bold;
          }
        }
      }

      .fullscreen-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        z-index: 2;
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
        z-index: 2;
        display: grid;
        grid-template-columns: repeat(3, 56px);
        grid-template-rows: repeat(3, 56px);
        gap: 4px;
        margin: 0;
        padding: 0;

        .ptz-item {
          cursor: pointer;

          img {
            width: 100%;
            height: 100%;
            display: block;
          }

          &.empty {
            cursor: default;
          }
        }
      }
    }
  }
</style>
