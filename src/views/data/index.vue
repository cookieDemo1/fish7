<template>
  <div class="data">
    <div v-if="meter">
      <Meter :data="meter"></Meter>
    </div>
    <div class="char" style="margin-top: 16px">
      <LineChar />
    </div>
  </div>
</template>

<script setup lang="ts">
  import Meter from './Meter.vue'
  import LineChar from './LineChar.vue'

  const { char, getChar, loading } = use.useMainStateAction('char')
  const { sensorType, getSensorType } = use.useMainStateAction('sensorType')

  // 轮询传感器类型 + 电表数据：上一次请求结束后 10 秒再发下一次（与图表接口一致）
  let sensorTimer: any = null
  const loopSensorType = async () => {
    try {
      await getSensorType()
    } catch (e) {
      // 请求失败/超时也继续轮询
    } finally {
      sensorTimer = setTimeout(loopSensorType, 10000)
    }
  }
  loopSensorType()
  onUnmounted(() => {
    sensorTimer && clearTimeout(sensorTimer)
  })

  // 电表数据：新接口 sensor_data.ele
  const meter = ref(null)
  watch(
    sensorType,
    (val) => {
      const { sensor_data = {} } = val || {}
      const { ele } = sensor_data
      if (ele) {
        meter.value = ele
      }
    },
    {
      immediate: true
    }
  )
</script>

<style lang="less" scoped>
  .data {
    height: 100%;
    display: flex;
    flex-direction: column;

    .char {
      flex: 1;
    }
  }
</style>
