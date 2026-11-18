<template>
  <teleport to="body">
    <div v-if="visible" class="modal-wrapper">
      <div class="modal-inner">
        <h3 class="title">{{ $t('Mini-program: Remote control code') }}</h3>

        <div class="code-wrapper">
          <img src="/xiaochengx_img.png" alt="QR Code" style="border-radius: 6px" />
        </div>

        <p class="tip">
          {{
            $t('Please scan the code with wechat to unlock remote control on your mobile phone!')
          }}
        </p>

        <img
          src="@/assets/guanbib_button@2x.png"
          alt=""
          class="close-icon"
          @click="visible = false"
        />
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
  const proprs = defineProps({
    modelValue: PropTypes.bool.def(false)
  })
  const emit = defineEmits(['update:modelValue', 'callback'])
  const visible = computed({
    get() {
      return proprs.modelValue
    },
    set(value) {
      emit('update:modelValue', value)
      if (value === false) {
        emit('callback')
      }
    }
  })
</script>

<style lang="less" scoped>
  .modal-wrapper {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    background-color: rgba(0, 0, 0, 0.4);
    z-index: 9999;

    .modal-inner {
      width: 430px;
      // height: 350px;
      position: absolute;
      background-color: #353e51;
      border-radius: 6px;
      top: 45%;
      left: 50%;
      transform: translate(-50%, -50%);

      .title {
        font-size: 18px;
        color: #fff;
        text-align: center;
        margin-top: 25px;
        font-weight: bold;
      }

      .code-wrapper {
        width: 200px;
        // height: 200px;
        margin: 35px auto;
        padding: 18px;
        // 四角扫描框：主题蓝（替代原青色 saomiao_icon 图片）
        @corner: #45b1ff;
        background:
          linear-gradient(@corner, @corner) left top / 20px 3px no-repeat,
          linear-gradient(@corner, @corner) left top / 3px 20px no-repeat,
          linear-gradient(@corner, @corner) right top / 20px 3px no-repeat,
          linear-gradient(@corner, @corner) right top / 3px 20px no-repeat,
          linear-gradient(@corner, @corner) left bottom / 20px 3px no-repeat,
          linear-gradient(@corner, @corner) left bottom / 3px 20px no-repeat,
          linear-gradient(@corner, @corner) right bottom / 20px 3px no-repeat,
          linear-gradient(@corner, @corner) right bottom / 3px 20px no-repeat;
      }

      .tip {
        font-size: 14px;
        color: #99acbf;
        text-align: center;
        margin-bottom: 30px;
        padding: 0 30px;
      }

      .close-icon {
        position: absolute;
        top: calc(100% + 20px);
        left: 50%;
        transform: translateX(-50%);
        width: 40px;
        height: 40px;
      }
    }
  }
</style>
