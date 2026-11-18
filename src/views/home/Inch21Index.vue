<template>
  <main class="panel">
    <!-- 面板头部：标题 + 图例 + 计数 -->
    <div class="panel-head">
      <div class="head-left">
        <span class="head-title">开关控制</span>
      </div>
      <div class="head-right">
        <div class="legend">
          <span><i class="no" />常开</span>
          <span><i class="nc" />常闭</span>
          <span><i class="disabled" />禁用</span>
        </div>
        <div class="count-chip"><i />共 {{ deviceList.length }} 路 ∣ 运行 {{ runningCount }}</div>
      </div>
    </div>

    <!-- 设备卡片 4x2 -->
    <div class="switch-grid">
      <DeviceCard
        v-for="d in deviceList"
        :key="d.id"
        :device="d"
        :pending-id="pending ? pending.id : null"
        :switching="busy && pending ? pending.id === d.id : false"
        @toggle="askToggle"
      />
    </div>

    <!-- 面板底部：SN + 公司名 -->
    <div class="panel-foot">
      <div class="foot-tip">
        <img :src="infoIcon" alt="" aria-hidden="true" />
        <span class="gateway-sn">网关序列号：<b>{{ sn?.sn || '-' }}</b></span>
      </div>
      <div class="foot-right">惠州市宇泰能源有限公司 · 8 楼前台智慧鱼缸</div>
    </div>

    <!-- 二次确认弹窗 -->
    <transition name="fade">
      <ConfirmDialog
        v-if="pending && pendingDevice"
        :device="pendingDevice"
        :target="pending.target"
        :busy="busy"
        @confirm="confirmAction"
        @cancel="cancelConfirm"
      />
    </transition>
  </main>
</template>

<script setup lang="ts">
  import { message } from 'ant-design-vue'
  import DeviceCard from './DeviceCard.vue'
  import ConfirmDialog from './ConfirmDialog.vue'
  import infoIcon from '@/assets/newui/svg/icon-info.svg'
  import circulationPumpGif from '@/assets/newui/image/circulation-pump.gif'
  import oxygenPumpGif from '@/assets/newui/image/oxygen-pump.gif'
  import microfilterGif from '@/assets/newui/image/microfilter.gif'
  import lightGif from '@/assets/newui/image/light.gif'
  import heaterGif from '@/assets/newui/image/heater.gif'
  import waterInletGif from '@/assets/newui/image/water-inlet.gif'
  import drainValveGif from '@/assets/newui/image/drain-valve.gif'
  import circulateIcon from '@/assets/newui/svg/icon-circulation-pump.svg'
  import oxygenIcon from '@/assets/newui/svg/icon-oxygen-pump.svg'
  import filterIcon from '@/assets/newui/svg/icon-microfilter.svg'
  import lightIcon from '@/assets/newui/svg/icon-light.svg'
  import heaterIcon from '@/assets/newui/svg/icon-heater.svg'
  import inletIcon from '@/assets/newui/svg/icon-water-inlet.svg'
  import drainIcon from '@/assets/newui/svg/icon-drain-valve.svg'

  // 8 路设备静态映射（按接线图 DO1~DO8 顺序）
  // 常开/常闭/禁用（mode）由接口 on_off 字段驱动：1=禁用 2=常开(保持开启) 3=常闭(保持关闭)
  const DEVICE_META: Record<number, any> = {
    1: { id: 'circulate', icon: circulateIcon, gif: circulationPumpGif, sub: '水体循环 · 主回路', warnOn: '开启前请确认缸内水位正常、进出水管路阀门处于正确位置。', warnOff: '关闭后水体停止循环，长时间停机会影响溶氧与过滤效果，请尽快恢复。' },
    2: { id: 'oxygen', icon: oxygenIcon, gif: oxygenPumpGif, sub: '溶氧补给 · 气泵', warnOn: '开启前请确认气路通畅、气石无堵塞。', warnOff: '关闭后溶氧会持续下降，请到「数据」模块确认三合一溶氧传感器读数后再操作。' },
    3: { id: 'filter', icon: filterIcon, gif: microfilterGif, sub: '物理过滤 · 微滤机', warnOn: '开启前请确认滤网安装到位、排污管路连接正常。', warnOff: '关闭后过滤中断，水体悬浮物会上升，请尽快恢复运行。' },
    4: { id: 'light', icon: lightIcon, gif: lightGif, sub: '缸内照明 · 灯光', warnOn: '开启后请留意照明时长，避免藻类过度繁殖。', warnOff: '关闭后缸内无照明，不影响水体循环与溶氧。' },
    5: { id: 'heater', icon: heaterIcon, gif: heaterGif, sub: '恒温加热 · 加热棒', warnOn: '开启前必须确认加热体完全浸没、水位高于最低液位，防止干烧；请到「数据」模块确认当前水温。', warnOff: '关闭后水温将随室温变化，请留意鱼群耐受范围。' },
    6: { id: 'uv', icon: lightIcon, gif: lightGif, sub: '紫外杀菌 · UV 灯', warnOn: '开启前确认缸盖闭合、无人近距离观察，避免紫外线直射眼睛与皮肤。', warnOff: '关闭后杀菌中断，属常规操作，可随时恢复。' },
    7: { id: 'inlet', icon: inletIcon, gif: waterInletGif, sub: '自动补水 · 常闭型电磁阀', warnOn: '常闭型阀体：通电开阀补水，断电自动关阀。开启前请确认液位上限与溢流管路正常，防止溢出。', warnOff: '关闭后断电自动关阀，请确认投入式液位传感器读数处于安全区间。' },
    8: { id: 'drain', icon: drainIcon, gif: drainValveGif, sub: '排污换水 · 回路未启用', warnOn: '常闭型阀体：通电开阀排污，断电自动关阀。开启前请确认排水管路畅通、现场有人值守，避免水位过低。', warnOff: '关闭后断电自动关阀，请确认阀门已完全关闭、无滴漏。' }
  }

  // on_off -> 模式：1=禁用 2=常开(NO) 3=常闭(NC)
  const getMode = (onOff: any) => {
    const v = Number(onOff)
    if (v === 2) return 'NO'
    if (v === 3) return 'NC'
    return 'DISABLED'
  }

  // 接口数据
  const { getSwitch, switch: switchState } = use.useMainStateAction('switch')
  const { getSn, sn } = use.useMainStateAction('sn')
  const { postControlSwitch } = use.useMainAction('postControlSwitch')

  getSwitch()
  getSn()

  // 轮询：上一次请求结束（成功/失败/超时）后 3 秒再发下一次
  let timer: any = null
  const loopSwitch = async () => {
    try {
      await getSwitch()
    } catch (e) {
      // 请求失败/超时也继续轮询
    } finally {
      timer = setTimeout(loopSwitch, 3000)
    }
  }
  loopSwitch()

  onUnmounted(() => {
    timer && clearTimeout(timer)
  })

  const deviceList = ref<any[]>([])

  watch(
    switchState,
    (val) => {
      if (!val) return
      const list = val
        .filter((item) => item.name !== '绿灯' && item.name !== '黄灯' && item.name !== '红灯' && !String(item.do).includes('di'))
        .map((item) => {
          const doNum = utils.getDoNum(item.do)
          const meta = DEVICE_META[doNum] || {}
          return {
            ...item,
            doNum,
            ka: doNum,
            id: meta.id || `dev_${doNum}`,
            name: item.name,
            sub: meta.sub || '',
            mode: getMode(item.on_off),
            icon: meta.icon,
            gif: meta.gif,
            warnOn: meta.warnOn || '',
            warnOff: meta.warnOff || '',
            on: item.status === 1
          }
        })
      deviceList.value = list
    },
    { immediate: true }
  )

  const runningCount = computed(() => deviceList.value.filter((d) => d.on).length)

  // 二次确认
  const pending = ref<any>(null) // { id, target }
  const busy = ref(false)

  const pendingDevice = computed(() =>
    pending.value ? deviceList.value.find((d) => d.id === pending.value.id) : null
  )

  const askToggle = (d: any) => {
    if (pending.value) return
    pending.value = { id: d.id, target: !d.on }
  }

  const cancelConfirm = () => {
    if (busy.value) return
    pending.value = null
  }

  const confirmAction = () => {
    if (!pending.value || busy.value) return
    busy.value = true
    const p = pending.value
    const d = deviceList.value.find((x) => x.id === p.id)
    if (!d) {
      busy.value = false
      pending.value = null
      return
    }
    postControlSwitch({ DO: d.do, action: p.target ? 1 : 2 })
      .then((res) => {
        if (res.code !== 200) {
          message.error('操作失败')
          busy.value = false
          pending.value = null
        } else {
          setTimeout(() => {
            message.success('操作成功')
            busy.value = false
            pending.value = null
            getSwitch()
          }, 2000)
        }
      })
      .catch(() => {
        message.error('操作失败')
        busy.value = false
        pending.value = null
      })
  }
</script>

<style lang="less" scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.18s;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  .panel {
    position: relative;
    height: 100%;
    border-radius: 18px;
    background: var(--panel-bg);
    backdrop-filter: blur(30px);
    -webkit-backdrop-filter: blur(30px);
    padding: 34px 52px 24px;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(
          91.54deg,
          rgba(220, 233, 245, 0) 0%,
          rgba(220, 233, 245, 0.3) 78%,
          rgba(220, 233, 245, 0) 100%
        ),
        linear-gradient(0deg, rgba(220, 233, 245, 0) 0%, rgba(220, 233, 245, 0.5) 27.82%, rgba(220, 233, 245, 0) 47.29%),
        linear-gradient(190.68deg, rgba(220, 233, 245, 0.2), rgba(220, 233, 245, 0) 50%);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
    }
  }

  .panel-head {
    flex: 0 0 auto;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--line-soft);
  }

  .head-left {
    display: flex;
    align-items: flex-end;
    gap: 22px;
  }

  .head-title {
    font-size: 34px;
    font-weight: 700;
    letter-spacing: 1px;
    line-height: 1;
    color: var(--title-ink);
  }

  .head-right {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .legend {
    width: 232px;
    height: 44px;
    border-radius: 22px;
    background: rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    font-size: 18px;

    span {
      display: flex;
      align-items: center;
      gap: 7px;
    }

    span:nth-child(1) {
      color: var(--no);
    }
    span:nth-child(2) {
      color: var(--nc);
    }
    span:nth-child(3) {
      color: var(--ink-2);
    }

    i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: block;
      background: currentColor;
    }
  }

  .count-chip {
    height: 44px;
    padding: 0 20px;
    border-radius: 22px;
    background: rgba(0, 0, 0, 0.2);
    color: var(--cyan);
    font-size: 20px;
    font-weight: 400;
    display: flex;
    align-items: center;
    gap: 8px;

    i {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--cyan);
      display: block;
      box-shadow: 0 0 10px var(--cyan);
    }
  }

  .switch-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-auto-rows: 357px; // 卡片固定高度，两行正好放下，超出垂直滚动
    gap: 24px;
    padding: 24px 0 20px;
    overflow-y: auto;
    overflow-x: hidden;

    // 隐藏滚动条但保留滚动
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.2) transparent;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.2);
    }
  }

  .panel-foot {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 17px;
    color: var(--ink-3);
  }

  .foot-tip {
    display: flex;
    align-items: center;
    gap: 10px;

    img {
      width: 18px;
      height: 18px;
    }
  }

  .foot-right {
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.4px;
  }

  .gateway-sn {
    font-size: 18px;
    letter-spacing: 0.6px;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    b {
      font-family: 'Roboto Mono', var(--font-mono);
      font-weight: 400;
      color: var(--ink-3);
    }
  }
</style>
