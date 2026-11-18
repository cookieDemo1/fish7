<template>
  <div class="mask" @click.self="emit('cancel')">
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head">
        <div class="modal-icon" :class="{ 'is-stop': !target }">
          <img :src="target ? device.gif : device.icon" alt="" />
        </div>
        <div class="modal-h-text">
          <h3>{{ target ? '开启' : '关闭' }}确认</h3>
          <p>{{ device.name }} · {{ device.sub }}</p>
        </div>
        <button class="modal-close" @click="emit('cancel')" :disabled="busy">×</button>
      </div>

      <div class="modal-body">
        <div class="q-title">
          确定要<em :class="{ stop: !target }">{{ target ? '开启' : '关闭' }}</em>「{{
            device.name
          }}」吗？
        </div>

        <div class="info-box">
          <div class="info-row">
            <span class="k">控制回路</span>
            <span class="v code">DO{{ device.doNum }} · KA{{ device.ka }}</span>
          </div>
          <div class="info-row">
            <span class="k">继电器位置</span>
            <span class="v">DO{{ device.doNum }} / 1# DCC</span>
          </div>
          <div class="info-row">
            <span class="k">回路模式</span>
            <span class="v mode-inline" :class="modeClass">
              <i class="mode-dot" />{{ modeName }}
            </span>
          </div>
          <div class="info-row">
            <span class="k">状态切换</span>
            <span class="v state-flow">
              <span class="state-pill" :class="device.on ? 'on' : 'off'">{{
                device.on ? '运行中' : '已停止'
              }}</span>
              <span class="state-arrow">→</span>
              <span class="state-pill" :class="target ? 'on' : 'off'">{{
                target ? '运行中' : '已停止'
              }}</span>
            </span>
          </div>
        </div>

        <div class="warn-box" v-if="warnText">
          <img :src="warningIcon" alt="" aria-hidden="true" />
          <span>{{ warnText }}</span>
        </div>
      </div>

      <div class="modal-foot">
        <button class="btn btn-ghost" @click="emit('cancel')" :disabled="busy">取消</button>
        <button class="btn btn-primary" :class="{ 'is-stop': !target }" @click="emit('confirm')" :disabled="busy">
          <span v-if="busy" class="button-loading" />
          {{ target ? '确认开启' : '确认关闭' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import warningIcon from '@/assets/newui/svg/icon-warning.svg'

  const props = defineProps({
    device: { type: Object, required: true },
    target: { type: Boolean, required: true },
    busy: { type: Boolean, default: false }
  })

  const emit = defineEmits(['confirm', 'cancel'])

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

  const warnText = computed(() => (props.target ? props.device.warnOn : props.device.warnOff))
</script>

<style lang="less" scoped>
  .mask {
    position: absolute;
    inset: 0;
    background: rgba(16, 21, 29, 0.78);
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 191px;
    z-index: 50;
  }

  .modal {
    width: 780px;
    background: linear-gradient(200deg, #1f2838, var(--bg));
    border-radius: 16px;
    box-shadow: 0 30px 90px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(30, 144, 255, 0.08);
    overflow: hidden;
  }

  .modal-head {
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 28px 36px 22px;
    border-bottom: 1px solid var(--panel-line);
  }

  .modal-icon {
    width: 72px;
    height: 72px;
    border-radius: 18px;
    background: var(--accent);
    box-shadow: 0 0 18px rgba(30, 144, 255, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 72px;

    &.is-stop {
      background: var(--off-icon-bg);
    }

    img {
      width: 40px;
      height: 40px;
      object-fit: contain;
    }
  }

  .modal-h-text {
    flex: 1;

    h3 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: var(--title-ink);
    }

    p {
      margin: 7px 0 0;
      font-size: 18px;
      color: var(--ink-3);
    }
  }

  .modal-close {
    margin-left: auto;
    width: 46px;
    height: 46px;
    flex: 0 0 46px;
    border-radius: 8px;
    color: var(--ink-3);
    font-size: 30px;
    line-height: 1;
    border: none;
    background: none;
    cursor: pointer;

    &:hover {
      background: rgba(255, 255, 255, 0.06);
      color: var(--ink);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }

  .modal-body {
    padding: 26px 36px 6px;
  }

  .q-title {
    font-size: 26px;
    font-weight: 700;
    line-height: 1.45;
    color: var(--title-ink);

    em {
      font-style: normal;
      color: var(--cyan);

      &.stop {
        color: var(--stop);
      }
    }
  }

  .info-box {
    margin-top: 20px;
    background: var(--control-bg);
    border: 1px solid var(--panel-line);
    border-radius: 10px;
    padding: 6px 24px;
  }

  .info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 0;
    font-size: 19px;
    border-bottom: 1px solid var(--panel-line);

    &:last-child {
      border-bottom: none;
    }

    .k {
      color: var(--ink-3);
    }

    .v {
      font-weight: 600;
      color: var(--ink);
      font-variant-numeric: tabular-nums;

      &.code {
        font-family: 'Roboto Mono', var(--font-mono);
      }
    }
  }

  .mode-inline {
    display: inline-flex;
    align-items: center;
    gap: 6px;

    .mode-dot {
      width: 10px;
      height: 10px;
      flex: 0 0 10px;
      border-radius: 50%;
      background: currentColor;
    }

    &.no {
      color: var(--no);
      opacity: 0.9;
    }

    &.nc {
      color: var(--nc);
    }

    &.disabled {
      color: var(--ink-2);
    }
  }

  .state-flow {
    display: flex;
    align-items: center;
    gap: 12px;
    font-weight: 400;
  }

  .state-pill {
    padding: 5px 14px;
    border-radius: 16px;
    font-size: 17px;

    &.off {
      background: var(--control-border);
      color: var(--ink-2);
    }

    &.on {
      background: var(--cyan-soft);
      color: var(--cyan);
    }
  }

  .state-arrow {
    color: var(--ink-3);
    font-size: 20px;
  }

  .warn-box {
    margin-top: 18px;
    display: flex;
    align-items: center;
    gap: 12px;
    background: rgba(255, 183, 77, 0.1);
    border-radius: 10px;
    padding: 15px 20px;
    color: var(--stop);
    font-size: 18px;
    line-height: 1.6;

    img {
      width: 22px;
      height: 22px;
      flex: 0 0 22px;
    }
  }

  .modal-foot {
    padding: 24px 36px 30px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 16px;
  }

  .btn {
    height: 64px;
    min-width: 158px;
    padding: 0 30px;
    border-radius: 8px;
    font-size: 21px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    border: none;
    cursor: pointer;
    font-family: inherit;

    &[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .btn-ghost {
    background: var(--control-bg);
    border: 1px solid var(--control-border);
    color: var(--ink-2);

    &:hover {
      background: #303a4e;
    }
  }

  .btn-primary {
    background: linear-gradient(225deg, var(--card-line-on), var(--accent));
    color: #fff;
    min-width: 210px;

    &:hover {
      filter: brightness(1.1);
    }

    &.is-stop {
      background: linear-gradient(225deg, #ff8162, #e85436);
    }
  }

  .button-loading {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: switch-loading 0.7s linear infinite;
  }

  @keyframes switch-loading {
    to {
      transform: rotate(360deg);
    }
  }
</style>
