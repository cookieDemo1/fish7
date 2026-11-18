<template>
  <div
    class="device-card"
    :class="{ 'is-on': device.on, 'is-disabled': disabled, 'is-switching': switching }"
  >
    <span class="card-edge" aria-hidden="true" />
    <div v-if="device.on" class="on-bottom-glow" aria-hidden="true">
      <i class="glow-ambient" />
      <i class="glow-core" />
      <i class="glow-line" />
      <i class="glow-highlight" />
    </div>

    <div class="card-top">
      <div class="icon-box">
        <img v-if="device.on ? device.gif : device.icon" class="device-icon" :src="device.on ? device.gif : device.icon" :alt="device.name" />
        <span v-if="switching" class="switch-loading" role="status" aria-label="正在切换" />
      </div>
      <div class="top-tags">
        <span class="mode-badge" :class="modeClass"><i />{{ modeName }}</span>
        <span class="ch-no">DO{{ device.doNum }} · KA{{ device.ka }}</span>
      </div>
    </div>

    <div class="card-name">{{ device.name }}</div>
    <div class="card-sub">{{ device.sub }}</div>

    <div class="card-status">
      <div class="status-left">
        <i class="status-dot" />
        <span class="status-text">{{ device.on ? '运行中' : '已停止' }}</span>
      </div>
      <span class="status-relay">DO{{ device.doNum }} / 1# DCC</span>
    </div>

    <div class="card-bottom">
      <button
        class="switch-hit"
        :aria-label="(device.on ? '关闭' : '开启') + device.name + '，需二次确认'"
        @click="emit('toggle', device)"
      >
        <span class="toggle" />
        <span class="toggle-label">{{ device.on ? '点击关闭' : '点击开启' }}</span>
      </button>
      <span class="confirm-hint"><img :src="shieldIcon" alt="" aria-hidden="true" />需二次确认</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import shieldIcon from '@/assets/newui/svg/icon-shield.svg'

  const props = defineProps({
    device: { type: Object, required: true },
    pendingId: { type: String, default: null },
    switching: { type: Boolean, default: false }
  })

  const emit = defineEmits(['toggle'])

  const disabled = computed(() => props.device.mode === 'DISABLED')

  const modeName = computed(() => {
    if (props.device.mode === 'NO') return '常开 NO'
    if (props.device.mode === 'NC') return '常闭 NC'
    return '禁用'
  })

  const modeClass = computed(() => {
    if (props.device.mode === 'NO') return 'no'
    if (props.device.mode === 'NC') return 'nc'
    return 'disabled'
  })
</script>

<style lang="less" scoped>
  .device-card {
    position: relative;
    border-radius: 18px;
    background: var(--card-gradient);
    box-shadow: 0 10px 15px rgba(0, 0, 0, 0.12);
    padding: 22px 24px 18px;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1.2px;
      background: var(--card-border);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
    }

    &.is-on {
      background: linear-gradient(0deg, rgba(41, 151, 255, 0.25), rgba(41, 151, 255, 0)), var(--card-gradient);
    }
  }

  .card-edge {
    position: absolute;
    inset: 0;
    opacity: 0.8;
    pointer-events: none;

    &::before,
    &::after {
      content: '';
      position: absolute;
      left: 0;
      width: 1.5px;
      border-radius: 2px;
    }

    &::before {
      top: 36.55%;
      height: 50.14%;
      background: linear-gradient(180deg, rgba(79, 168, 255, 0), rgba(121, 233, 255, 0.15) 25%, rgba(79, 168, 255, 0));
      box-shadow: 0 0 10px rgba(84, 207, 255, 0.6);
    }

    &::after {
      top: 42.82%;
      height: 37.54%;
      background: linear-gradient(180deg, rgba(164, 239, 245, 0), rgba(255, 255, 255, 0.35) 25%, rgba(97, 211, 242, 0));
    }
  }

  .on-bottom-glow {
    position: absolute;
    inset: 0;
    opacity: 0.8;
    pointer-events: none;

    i {
      position: absolute;
      display: block;
    }

    .glow-ambient {
      left: -33.1px;
      top: calc(100% - 38px);
      width: calc(100% + 66.2px);
      height: 48px;
      border-radius: 50%;
      background: radial-gradient(ellipse at 50% 72%, rgba(122, 191, 255, 0.4), rgba(59, 169, 255, 0.22) 42%, rgba(46, 155, 255, 0));
      filter: blur(10px);
    }

    .glow-core {
      left: 17px;
      top: calc(100% - 13px);
      width: calc(100% - 35px);
      height: 26px;
      border-radius: 50%;
      background: radial-gradient(ellipse at 50% 70%, #409ff7, rgba(46, 154, 255, 0));
      filter: blur(6px);
    }

    .glow-line {
      left: 15px;
      bottom: 0;
      width: calc(100% - 30px);
      height: 2px;
      border-radius: 1px;
      background: linear-gradient(90deg, rgba(79, 168, 255, 0), rgba(121, 233, 255, 0.9), rgba(79, 168, 255, 0));
      box-shadow: 0 0 10px rgba(84, 207, 255, 0.6);
    }

    .glow-highlight {
      left: 50%;
      bottom: 0;
      width: 192px;
      height: 2px;
      transform: translateX(-50%);
      border-radius: 0.5px;
      background: linear-gradient(90deg, rgba(164, 239, 245, 0), #fff, rgba(97, 211, 242, 0));
    }
  }

  .card-top {
    position: relative;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .icon-box {
    position: relative;
    width: 72px;
    height: 72px;
    flex: 0 0 72px;
    border-radius: 18px;
    background: var(--off-icon-bg);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .is-on .icon-box {
    background: var(--accent);
    box-shadow: 0 0 18px rgba(30, 144, 255, 0.12);
  }

  .device-icon {
    width: 40px;
    height: 40px;
    object-fit: contain;
  }

  .is-switching .device-icon {
    visibility: hidden;
  }

  .switch-loading {
    position: absolute;
    width: 42px;
    height: 42px;
    border: 3px solid rgba(255, 255, 255, 0.25);
    border-top-color: var(--title-ink);
    border-right-color: rgba(255, 255, 255, 0.85);
    border-radius: 50%;
    animation: switch-loading 0.7s linear infinite;
  }

  @keyframes switch-loading {
    to {
      transform: rotate(360deg);
    }
  }

  .top-tags {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 7px;
  }

  .ch-no {
    font-family: var(--font-mono);
    font-size: 16px;
    font-weight: 500;
    color: var(--ink-3);
    letter-spacing: 0.6px;
    padding: 6px 12px;
    border-radius: 16px;
    background: rgba(0, 0, 0, 0.2);
    font-variant-numeric: tabular-nums;
  }

  .is-on .ch-no {
    color: var(--ink-2);
    background: rgba(0, 0, 0, 0.2);
  }

  .mode-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: 0.3px;
    white-space: nowrap;
    opacity: 0.9;

    i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
      display: block;
    }

    &.no {
      color: var(--no);
      padding-right: 6px;
    }

    &.nc {
      color: var(--nc);
    }

    &.disabled {
      color: var(--ink-2);
    }
  }

  .card-name {
    font-size: 30px;
    font-weight: 700;
    letter-spacing: 1px;
    color: var(--title-ink);
    line-height: 1.25;
    margin-top: 16px;
  }

  .card-sub {
    font-size: 17px;
    color: var(--ink-2);
    opacity: 0.9;
    margin-top: 4px;
  }

  .card-status {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: auto;
    padding-top: 14px;
    font-size: 18px;
  }

  .status-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .status-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--ink-2);
    display: block;
    flex: 0 0 auto;
  }

  .is-on .status-dot {
    background: var(--cyan);
    box-shadow: 0 0 12px rgba(46, 155, 255, 0.8), 0 0 8px rgba(46, 155, 255, 0.22);
  }

  .status-text {
    font-weight: 500;
    color: var(--ink-2);
  }

  .is-on .status-text {
    color: var(--cyan);
  }

  .status-relay {
    color: var(--ink-3);
    font-family: var(--font-mono);
    font-size: 16px;
    font-variant-numeric: tabular-nums;
  }

  .card-bottom {
    height: 90px;
    flex: 0 0 90px;
    margin-top: 14px;
    padding-top: 16px;
    border-top: 1px solid var(--line-soft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .switch-hit {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 0;
    border-radius: 40px;
    border: none;
    background: none;
    color: inherit;
    cursor: pointer;
    font-family: inherit;

    &:disabled {
      cursor: not-allowed;
    }
  }

  .toggle {
    position: relative;
    width: 108px;
    height: 54px;
    flex: 0 0 108px;
    border-radius: 27px;
    background: var(--off-toggle);
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.25);

    &::after {
      content: '';
      position: absolute;
      left: 5px;
      top: 5px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #fff;
    }
  }

  .is-on .toggle {
    background: linear-gradient(225deg, var(--card-line-on), var(--accent));
    box-shadow: 0 0 16px rgba(30, 144, 255, 0.3);

    &::after {
      transform: translateX(54px);
    }
  }

  .toggle-label {
    font-size: 18px;
    color: var(--ink-2);
    white-space: nowrap;
  }

  .confirm-hint {
    font-size: 16px;
    color: var(--ink-3);
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;

    img {
      width: 20px;
      height: 20px;
      object-fit: contain;
    }
  }

  .is-disabled .icon-box {
    background: var(--disabled-icon-bg);
    box-shadow: none;
  }

  .is-disabled .device-icon {
    opacity: 0.4;
  }

  .is-disabled .card-name {
    opacity: 0.6;
  }

  .is-disabled .card-sub {
    opacity: 0.5;
  }

  .is-disabled .toggle {
    opacity: 0.5;
  }

  .is-disabled .ch-no {
    color: var(--ink-3);
    background: rgba(0, 0, 0, 0.2);
  }
</style>
